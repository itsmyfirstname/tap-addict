import React, { useEffect, useReducer, useRef, useState } from 'react';
import { sfx } from './audio';
import { Board } from './components/Board';
import { Celebration } from './components/Celebration';
import { DestinationMap } from './components/DestinationMap';
import { Hud } from './components/Hud';
import { ItemInspector } from './components/ItemInspector';
import { OrderBar } from './components/OrderBar';
import { RecipeBook } from './components/RecipeBook';
import { SaveModal } from './components/SaveModal';
import { StorageDrawer } from './components/StorageDrawer';
import {
  gameReducer,
  type DestinationId,
  type GameAction,
  type GameEvent,
  type GameState,
} from './engine';
import { SaveChoice } from './sync/SaveChoice';
import type { SyncMeta } from './sync/save';
import { useCloudSave } from './sync/useCloudSave';
import { CITY_THEME } from './theme';

type ActiveModal = 'map' | 'recipes' | 'storage' | 'save' | null;

interface AppProps {
  player: string;
  initialState: GameState;
  initialMeta: SyncMeta;
}

export const App: React.FC<AppProps> = ({ player, initialState, initialMeta }) => {
  const [state, rawDispatch] = useReducer(gameReducer, initialState);
  const [now, setNow] = useState<number>(() => Date.now());
  const [modal, setModal] = useState<ActiveModal>(null);
  const [muted, setMuted] = useState<boolean>(() => sfx.isMuted());
  const [floatingEvents, setFloatingEvents] = useState<GameEvent[]>([]);
  const [saveEpoch, setSaveEpoch] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const { status, conflict, markChanged, resolveConflict, upload } = useCloudSave({
    player,
    state,
    initialMeta,
    onRemoteState: (remote) => {
      rawDispatch({ type: 'LOAD_STATE', state: remote });
      setSaveEpoch((n) => n + 1);
    },
  });
  // Player actions go through here so they get saved online; clock ticks use rawDispatch.
  const dispatch = (action: GameAction) => {
    markChanged();
    rawDispatch(action);
  };

  // 1-second heartbeat for energy countdown, generator recharge, auto-spawners, and bubble expiry
  useEffect(() => {
    const id = window.setInterval(() => {
      const ts = Date.now();
      setNow(ts);
      rawDispatch({ type: 'TICK', now: ts });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Catch up on tab return
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState !== 'visible') return;
      const ts = Date.now();
      setNow(ts);
      rawDispatch({ type: 'TICK', now: ts });
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Process transient engine events -> Web Audio SFX + floating labels + toasts
  useEffect(() => {
    if (state.events.length === 0) return;

    const tileEvs: GameEvent[] = [];
    let latestToast: string | null = null;

    for (const ev of state.events) {
      switch (ev.type) {
        case 'pop':
          sfx.pop();
          break;
        case 'merge':
          sfx.merge(ev.level ?? 2);
          break;
        case 'coin':
        case 'energy':
        case 'xp':
          sfx.coin();
          break;
        case 'order':
          sfx.order();
          break;
        case 'unlock':
        case 'discovery':
        case 'bubble_spawn':
          sfx.unlock();
          break;
        case 'error':
          sfx.error();
          break;
      }

      if (ev.tileIndex !== undefined && ev.text) {
        tileEvs.push(ev);
      } else if (ev.text) {
        latestToast = ev.text;
      }
    }

    if (tileEvs.length > 0) {
      setFloatingEvents((prev) => [...prev, ...tileEvs]);
      const ids = new Set(tileEvs.map((e) => e.id));
      window.setTimeout(() => {
        setFloatingEvents((prev) => prev.filter((e) => !ids.has(e.id)));
      }, 1000);
    }

    if (latestToast) {
      setToast(latestToast);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 2200);
    }

    rawDispatch({ type: 'CLEAR_EVENTS' });
  }, [state.events]);

  const theme = CITY_THEME[state.activeDestinationId];

  const handleToggleMute = () => {
    const next = !muted;
    sfx.setMuted(next);
    setMuted(next);
  };

  return (
    <div className="h-dvh w-full flex justify-center overflow-hidden" style={{ background: theme.page }}>
      <div className="relative flex flex-col w-full max-w-[460px] h-full shadow-2xl overflow-hidden" style={{ background: theme.background }}>
        <Hud
          state={state}
          onOpenMap={() => setModal('map')}
          onOpenRecipes={() => setModal('recipes')}
          onOpenStorage={() => setModal('storage')}
          onOpenSave={() => setModal('save')}
          onBuyEnergy={() => dispatch({ type: 'BUY_ENERGY_REFILL', now: Date.now() })}
          muted={muted}
          onToggleMute={handleToggleMute}
        />

        <OrderBar
          state={state}
          onFulfill={(orderId) => dispatch({ type: 'FULFILL_ORDER', orderId, now: Date.now() })}
        />

        <Board
          state={state}
          now={now}
          onTapTile={(index) => dispatch({ type: 'TAP_TILE', index, now: Date.now() })}
          onMoveOrMerge={(fromIndex, toIndex) =>
            dispatch({ type: 'MOVE_OR_MERGE', fromIndex, toIndex, now: Date.now() })
          }
          floatingEvents={floatingEvents}
        />

        <ItemInspector
          state={state}
          now={now}
          onSell={() => dispatch({ type: 'SELL_SELECTED', now: Date.now() })}
          onUndoSell={() => dispatch({ type: 'UNDO_SELL' })}
          onStore={(tileIndex) => dispatch({ type: 'STORE_ITEM', tileIndex })}
          onPopBubble={(tileIndex) => dispatch({ type: 'POP_BUBBLE', index: tileIndex, now: Date.now() })}
        />

        {/* Global Toast */}
        {toast && (
          <div className="pointer-events-none absolute top-28 left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-full bg-[#2a1409]/95 text-amber-200 text-xs font-extrabold border border-amber-400/60 shadow-lg whitespace-nowrap animate-pop-in">
            {toast}
          </div>
        )}

        <Celebration key={saveEpoch} state={state} />

        {/* Modals */}
        <DestinationMap
          open={modal === 'map'}
          state={state}
          onClose={() => setModal(null)}
          onCompleteMilestone={(milestoneId) =>
            dispatch({ type: 'COMPLETE_MILESTONE', milestoneId, now: Date.now() })
          }
          onSelectDestination={(destinationId: DestinationId) =>
            dispatch({ type: 'SET_DESTINATION', destinationId })
          }
        />

        <RecipeBook
          open={modal === 'recipes'}
          state={state}
          onClose={() => setModal(null)}
          onClaimDiscovery={(key) => dispatch({ type: 'CLAIM_DISCOVERY', key })}
        />

        <StorageDrawer
          open={modal === 'storage'}
          state={state}
          onClose={() => setModal(null)}
          onRetrieve={(storageIndex) =>
            dispatch({ type: 'RETRIEVE_ITEM', storageIndex, now: Date.now() })
          }
          onBuySlot={() => dispatch({ type: 'BUY_STORAGE_SLOT' })}
        />

        <SaveModal
          open={modal === 'save'}
          state={state}
          player={player}
          status={status}
          onSwitchPlayer={async () => {
            await upload();
            const form = document.createElement('form');
            form.method = 'post';
            form.action = '/logout';
            document.body.append(form);
            form.submit();
          }}
          onClose={() => setModal(null)}
          onImport={(imported: GameState) => {
            dispatch({ type: 'LOAD_STATE', state: imported });
            setSaveEpoch((n) => n + 1);
          }}
          onReset={() => {
            dispatch({ type: 'RESET_GAME', now: Date.now() });
            setSaveEpoch((n) => n + 1);
          }}
        />

        {conflict?.state && (
          <SaveChoice
            title="Which game do you want?"
            text="You also played on another device. The one you don't pick is replaced."
            options={[
              { heading: 'Online save', label: 'Use the online save', state: conflict.state, onChoose: () => resolveConflict('online') },
              { heading: 'This device', label: "Use this device's game", state, onChoose: () => resolveConflict('here') },
            ]}
          />
        )}

        {/* Phone landscape guard (very short viewport heights) */}
        <div className="hidden [@media(orientation:landscape)_and_(max-height:500px)]:flex fixed inset-0 z-50 bg-[#23120b] text-amber-100 flex-col items-center justify-center p-6 text-center gap-3">
          <div className="text-3xl" aria-hidden="true">📱</div>
          <h2 className="text-lg font-extrabold text-amber-200">Rotate to Portrait</h2>
          <p className="text-xs text-amber-100/80 max-w-xs">
            Tap Addict is designed for portrait play. Turn your phone upright to open the kitchen board.
          </p>
        </div>
      </div>
    </div>
  );
};
