import { useCallback, useEffect, useRef, useState } from 'react';
import type { GameState } from '../engine';
import { fetchSave, SignedOutError, uploadSave, writeLocalMeta, writeLocalState, type ServerSave, type SyncMeta } from './save';

export type SyncStatus = 'saved' | 'saving' | 'offline' | 'signed-out';

const UPLOAD_EVERY_MS = 5_000;

interface Options {
  player: string;
  state: GameState;
  initialMeta: SyncMeta;
  /** Another device saved newer progress; show it. */
  onRemoteState(state: GameState): void;
}

/** Keeps the browser copy and the server copy of one player's game in step. */
export function useCloudSave({ player, state, initialMeta, onRemoteState }: Options) {
  const meta = useRef<SyncMeta>(initialMeta);
  const latest = useRef(state);
  latest.current = state;
  const actions = useRef(0);
  const busy = useRef(false);
  const conflictRef = useRef<ServerSave | null>(null);
  const [conflict, setConflictState] = useState<ServerSave | null>(null);
  const [status, setStatus] = useState<SyncStatus>(initialMeta.dirty ? 'saving' : 'saved');
  const remote = useRef(onRemoteState);
  remote.current = onRemoteState;

  const setMeta = useCallback(
    (next: Partial<SyncMeta>) => {
      meta.current = { ...meta.current, ...next };
      writeLocalMeta(player, meta.current);
    },
    [player],
  );
  const setConflict = useCallback((save: ServerSave | null) => {
    conflictRef.current = save;
    setConflictState(save);
  }, []);

  /** Handles a server save newer than ours. */
  const receive = useCallback(
    (save: ServerSave) => {
      if (!save.state || (save.saveId !== null && meta.current.pending.includes(save.saveId))) {
        setMeta({ rev: save.rev, pending: [], dirty: true });
      } else if (meta.current.dirty) {
        setConflict(save);
      } else {
        setMeta({ rev: save.rev, pending: [] });
        remote.current(save.state);
      }
    },
    [setConflict, setMeta],
  );

  const run = useCallback(async (work: () => Promise<void>) => {
    if (busy.current || conflictRef.current) return;
    busy.current = true;
    try {
      await work();
    } catch (error) {
      setStatus(error instanceof SignedOutError ? 'signed-out' : 'offline');
    } finally {
      busy.current = false;
    }
  }, []);

  const upload = useCallback(
    () =>
      run(async () => {
        if (!meta.current.dirty) return;
        const saveId = crypto.randomUUID();
        const sentAt = actions.current;
        setMeta({ pending: [...meta.current.pending, saveId].slice(-20) });
        const result = await uploadSave(meta.current.rev, saveId, latest.current);
        if (typeof result !== 'number') return receive(result);
        const dirty = actions.current !== sentAt;
        setMeta({ rev: result, pending: [], dirty });
        setStatus(dirty ? 'saving' : 'saved');
      }),
    [receive, run, setMeta],
  );

  const check = useCallback(
    () =>
      run(async () => {
        const save = await fetchSave();
        if (save.player !== player) return location.reload();
        if (save.rev !== meta.current.rev) receive(save);
        setStatus(meta.current.dirty ? 'saving' : 'saved');
      }),
    [player, receive, run],
  );

  useEffect(() => writeLocalState(player, state), [player, state]);

  useEffect(() => {
    writeLocalMeta(player, meta.current);
    void upload();
    const timer = window.setInterval(() => void upload(), UPLOAD_EVERY_MS);
    const flush = () => {
      writeLocalState(player, latest.current);
      void upload();
    };
    const onVisibility = () => (document.visibilityState === 'visible' ? void check() : flush());
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flush);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flush);
    };
  }, [check, player, upload]);

  /** Call for everything the player does, but not for clock ticks. */
  const markChanged = useCallback(() => {
    actions.current += 1;
    if (!meta.current.dirty) {
      setMeta({ dirty: true });
      setStatus('saving');
    }
  }, [setMeta]);

  const resolveConflict = useCallback(
    (keep: 'here' | 'online') => {
      const save = conflictRef.current;
      if (!save?.state) return;
      setConflict(null);
      setMeta({ rev: save.rev, pending: [], dirty: keep === 'here' });
      if (keep === 'online') {
        remote.current(save.state);
        setStatus('saved');
      } else void upload();
    },
    [setConflict, setMeta, upload],
  );

  return { status, conflict, markChanged, resolveConflict, upload };
}
