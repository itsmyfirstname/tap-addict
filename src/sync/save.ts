import { deserializeState, loadFromStorage, SAVE_STORAGE_KEY, serializeState, type GameState } from '../engine';

/** What the server holds for the signed-in player. `rev` goes up by one with every save. */
export interface ServerSave {
  player: string;
  rev: number;
  saveId: string | null;
  state: GameState | null;
}

/** How this browser's copy relates to the server's. */
export interface SyncMeta {
  /** Server revision this copy builds on. */
  rev: number;
  /** The player has done something the server hasn't confirmed. */
  dirty: boolean;
  /** Uploads whose answer never arrived. If the server has one of these, that save is ours. */
  pending: string[];
}

export interface LocalSave {
  state: GameState;
  meta: SyncMeta;
}

export type StartPlan =
  | { kind: 'start'; state: GameState; meta: SyncMeta }
  /** Both copies have progress the other lacks. */
  | { kind: 'conflict'; here: GameState; online: GameState; rev: number }
  /** A game from before players had separate saves; only the player knows whose it is. */
  | { kind: 'claim'; here: GameState };

const stateKey = (player: string) => `${SAVE_STORAGE_KEY}:${player}`;
const metaKey = (player: string) => `tap-addict-sync:${player}`;

export function planStart(server: ServerSave, local: LocalSave | null, unclaimed: GameState | null, fresh: GameState): StartPlan {
  const online = server.state;
  if (local) {
    const { state, meta } = local;
    const ours = server.saveId !== null && meta.pending.includes(server.saveId);
    if (!online || server.rev === meta.rev || ours) {
      return { kind: 'start', state, meta: { rev: server.rev, dirty: meta.dirty || !online, pending: [] } };
    }
    if (meta.dirty) return { kind: 'conflict', here: state, online, rev: server.rev };
    return { kind: 'start', state: online, meta: { rev: server.rev, dirty: false, pending: [] } };
  }
  if (unclaimed) {
    return online ? { kind: 'conflict', here: unclaimed, online, rev: server.rev } : { kind: 'claim', here: unclaimed };
  }
  return { kind: 'start', state: online ?? fresh, meta: { rev: server.rev, dirty: false, pending: [] } };
}

export function readLocal(player: string): LocalSave | null {
  try {
    const raw = localStorage.getItem(stateKey(player));
    const state = raw && deserializeState(raw);
    if (!state) return null;
    const meta = JSON.parse(localStorage.getItem(metaKey(player)) ?? 'null') as SyncMeta | null;
    return { state, meta: meta ?? { rev: 0, dirty: true, pending: [] } };
  } catch {
    return null;
  }
}

export function writeLocalState(player: string, state: GameState): void {
  try {
    localStorage.setItem(stateKey(player), serializeState(state));
  } catch {
    // Storage full or blocked; the server copy still works.
  }
}

export function writeLocalMeta(player: string, meta: SyncMeta): void {
  try {
    localStorage.setItem(metaKey(player), JSON.stringify(meta));
  } catch {
    // As above.
  }
}

/** The shared save from before separate players, if anyone actually played it. */
export function readUnclaimed(): GameState | null {
  if (localStorage.getItem(SAVE_STORAGE_KEY) === null) return null;
  const state = loadFromStorage();
  return state.stats.tapsCount + state.stats.totalMerges > 0 ? state : null;
}

export function removeUnclaimed(): void {
  localStorage.removeItem(SAVE_STORAGE_KEY);
}

export class SignedOutError extends Error {}

function parseServerSave(body: { player: string; rev: number; saveId: string | null; state: unknown }): ServerSave {
  const state = body.state === null ? null : deserializeState(JSON.stringify(body.state));
  // Starting over here would overwrite a save this version can't read.
  if (body.state !== null && !state) throw new Error('The online save could not be read');
  return { ...body, state };
}

export async function fetchSave(): Promise<ServerSave> {
  const res = await fetch('/api/save', { signal: AbortSignal.timeout(15_000) });
  if (res.status === 401) throw new SignedOutError();
  if (!res.ok) throw new Error(`Save request failed (${res.status})`);
  return parseServerSave(await res.json());
}

/** Resolves to the new revision, or to the server's save if it has moved on. */
export async function uploadSave(baseRev: number, saveId: string, state: GameState): Promise<number | ServerSave> {
  const res = await fetch('/api/save', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: `{"baseRev":${baseRev},"saveId":"${saveId}","state":${serializeState(state)}}`,
    // Lets the last save finish while the phone is putting the page away.
    keepalive: true,
    signal: AbortSignal.timeout(15_000),
  });
  if (res.status === 401) throw new SignedOutError();
  if (res.status === 409) return parseServerSave(await res.json());
  if (!res.ok) throw new Error(`Save failed (${res.status})`);
  return ((await res.json()) as { rev: number }).rev;
}
