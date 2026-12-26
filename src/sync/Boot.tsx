import { useCallback, useEffect, useState } from 'react';
import { App } from '../App';
import { Button } from '../components/ui';
import { createInitialState, type GameState } from '../engine';
import { SaveChoice } from './SaveChoice';
import { fetchSave, planStart, readLocal, readUnclaimed, removeUnclaimed, SignedOutError, type ServerSave, type StartPlan, type SyncMeta } from './save';

/** `vite dev` has no save server, so play from the browser copy alone. */
async function loadServerSave(): Promise<ServerSave> {
  try {
    return await fetchSave();
  } catch (error) {
    if (import.meta.env.DEV) return { player: 'dev', rev: 0, saveId: null, state: null };
    throw error;
  }
}

/** Works out which game to open before the board appears. */
export function Boot() {
  const [player, setPlayer] = useState('');
  const [plan, setPlan] = useState<StartPlan | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const server = await loadServerSave();
      setPlayer(server.player);
      setPlan(planStart(server, readLocal(server.player), readUnclaimed(), createInitialState(Date.now())));
    } catch (error) {
      if (error instanceof SignedOutError) location.reload();
      else setFailed(true);
    }
  }, []);
  useEffect(() => void load(), [load]);

  const start = (state: GameState, meta: Partial<SyncMeta>) =>
    setPlan({ kind: 'start', state, meta: { rev: 0, dirty: false, pending: [], ...meta } });

  if (plan?.kind === 'start') return <App player={player} initialState={plan.state} initialMeta={plan.meta} />;

  if (plan?.kind === 'claim') {
    return (
      <SaveChoice
        title="Is this your game?"
        text="You now have your own save. This device already has a game on it."
        options={[
          {
            heading: 'Game on this device',
            label: "Yes, it's mine",
            state: plan.here,
            onChoose: () => {
              removeUnclaimed();
              start(plan.here, { dirty: true });
            },
          },
          // The old game stays on the device for whoever it belongs to.
          { heading: "It's someone else's", label: 'Start my own game', onChoose: () => start(createInitialState(Date.now()), {}) },
        ]}
      />
    );
  }

  if (plan?.kind === 'conflict') {
    return (
      <SaveChoice
        title="Which game do you want?"
        text="This device and your online save are different. The one you don't pick is replaced."
        options={[
          { heading: 'Online save', label: 'Use the online save', state: plan.online, onChoose: () => start(plan.online, { rev: plan.rev }) },
          {
            heading: 'This device',
            label: "Use this device's game",
            state: plan.here,
            onChoose: () => {
              // Without a save of this player's own, that was the old shared game, and it's now claimed.
              if (!readLocal(player)) removeUnclaimed();
              start(plan.here, { rev: plan.rev, dirty: true });
            },
          },
        ]}
      />
    );
  }

  return (
    <div className="grid h-dvh place-items-center bg-[#2a1540] p-6 text-center font-bold text-[#ffe9c7]" role="status">
      {failed ? (
        <div>
          <p className="mb-4">Can't load your game. Check your connection.</p>
          <Button tone="accent" onClick={() => void load()}>
            Try again
          </Button>
        </div>
      ) : (
        'Opening the kitchen…'
      )}
    </div>
  );
}
