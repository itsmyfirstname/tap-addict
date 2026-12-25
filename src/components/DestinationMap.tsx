import { Check, Lock, Plane } from 'lucide-react';
import { ItemIcon } from '../assets/icons';
import { DESTINATIONS, getItemDef, isDestinationUnlocked, type Destination, type DestinationId, type GameState, type MilestoneReward } from '../engine';
import { Sheet } from './Sheet';
import { Amount, Button } from './ui';

interface DestinationMapProps {
  open: boolean;
  state: GameState;
  onClose(): void;
  onCompleteMilestone(id: string): void;
  onSelectDestination(id: DestinationId): void;
}

export function DestinationMap({ open, state, onClose, onCompleteMilestone, onSelectDestination }: DestinationMapProps) {
  if (!open) return null;
  return (
    <Sheet title="Travel map" subtitle={`You have ${state.coins.toLocaleString()} coins to renovate with.`} onClose={onClose}>
      <ol className="flex flex-col gap-4">
        {DESTINATIONS.map((destination) => (
          <li key={destination.id}>
            <Stop destination={destination} state={state} onCompleteMilestone={onCompleteMilestone} onSelectDestination={onSelectDestination} />
          </li>
        ))}
      </ol>
    </Sheet>
  );
}

type StopProps = Pick<DestinationMapProps, 'state' | 'onCompleteMilestone' | 'onSelectDestination'> & { destination: Destination };

function Stop({ destination, state, onCompleteMilestone, onSelectDestination }: StopProps) {
  const unlocked = isDestinationUnlocked(destination.id, state.completedMilestones);
  const isDone = (id: string) => state.completedMilestones.includes(id);
  const doneCount = destination.milestones.filter((m) => isDone(m.id)).length;
  const nextIndex = destination.milestones.findIndex((m) => !isDone(m.id));
  const here = state.activeDestinationId === destination.id;

  return (
    <section className="overflow-hidden rounded-2xl border-2 border-[#d9b98a] bg-white">
      <header className="flex items-center gap-2 px-3 py-2 text-white" style={{ background: unlocked ? '#5b3420' : '#7d7069' }}>
        <span className="h-9 w-1.5 shrink-0 rounded-full" style={{ background: destination.themeAccent }} />
        <div className="min-w-0 flex-1">
          <h3 className="font-extrabold">{destination.name}</h3>
          <p className="text-xs">{unlocked ? `${doneCount} of ${destination.milestones.length} complete` : destination.country}</p>
        </div>
        {!unlocked ? (
          <Lock size={18} aria-label="Locked" />
        ) : here ? (
          <span className="text-sm font-bold">You are here</span>
        ) : (
          <Button onClick={() => onSelectDestination(destination.id)}>
            <Plane size={16} aria-hidden /> Visit
          </Button>
        )}
      </header>
      {!unlocked ? (
        <p className="px-3 py-3 text-sm text-[#7a5a44]">Finish every project at the previous stop to travel here.</p>
      ) : (
        <ol className="divide-y divide-[#ecd6b0]">
          {destination.milestones.map((milestone, i) => {
            const done = isDone(milestone.id);
            return (
              <li key={milestone.id} className={`flex items-center gap-2 px-3 py-2.5 ${!done && i !== nextIndex ? 'opacity-60' : ''}`}>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-extrabold">{milestone.name}</h4>
                  <p className="text-xs text-[#7a5a44]">{milestone.description}</p>
                  {!done && <Rewards reward={milestone.reward} />}
                </div>
                {done ? (
                  <Check size={22} strokeWidth={3} className="text-[#2f7d3b]" aria-label="Complete" />
                ) : i === nextIndex ? (
                  <Button tone="primary" disabled={state.coins < milestone.costCoins} onClick={() => onCompleteMilestone(milestone.id)}>
                    <Amount kind="coin" value={milestone.costCoins} />
                  </Button>
                ) : (
                  <Lock size={18} aria-label="Complete the previous project first" />
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function Rewards({ reward }: { reward: MilestoneReward }) {
  return (
    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
      <span className="text-[#7a5a44]">You get</span>
      {reward.gems !== undefined && <Amount kind="gem" value={reward.gems} />}
      {reward.energy !== undefined && <Amount kind="energy" value={reward.energy} />}
      {reward.spawnItems?.map((spawn) => (
        <span key={`${spawn.chain}:${spawn.level}`} className="inline-flex items-center gap-0.5 font-bold">
          <ItemIcon chain={spawn.chain} level={spawn.level} className="size-6" />
          {getItemDef(spawn.chain, spawn.level).name}
        </span>
      ))}
    </div>
  );
}
