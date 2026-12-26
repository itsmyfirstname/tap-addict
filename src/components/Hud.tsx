import { Backpack, BookOpen, Gem, MapPin, Save, Volume2, VolumeX } from 'lucide-react';
import type { ReactNode } from 'react';
import { ItemIcon } from '../assets/icons';
import {
  CHAIN_LIST,
  DESTINATIONS,
  ENERGY_REFILL_AMOUNT,
  ENERGY_REFILL_GEM_COST,
  ENERGY_REGEN_MS,
  getXpForNextLevel,
  isDestinationUnlocked,
  type GameState,
} from '../engine';
import { formatDuration } from './ui';

interface HudProps {
  state: GameState;
  onOpenMap(): void;
  onOpenRecipes(): void;
  onOpenStorage(): void;
  onOpenSave(): void;
  onBuyEnergy(): void;
  muted: boolean;
  onToggleMute(): void;
}

function NavButton({ label, color, badge, onClick, children }: { label: string; color: string; badge?: boolean; onClick(): void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={badge ? `${label} (something to collect)` : label}
      title={label}
      style={{ backgroundColor: color }}
      className="relative grid size-10 place-items-center rounded-xl text-white shadow-[inset_0_2px_0_rgb(255_255_255/0.3),0_3px_0_rgb(0_0_0/0.35)] active:translate-y-0.5 active:shadow-none"
    >
      {children}
      {badge && <span className="absolute -top-1 -right-1 size-3.5 rounded-full border-2 border-[#2c1911] bg-[#ff5a4d]" />}
    </button>
  );
}

function canAffordMilestone(state: GameState): boolean {
  return DESTINATIONS.some((d) => {
    if (!isDestinationUnlocked(d.id, state.completedMilestones)) return false;
    const next = d.milestones.find((m) => !state.completedMilestones.includes(m.id));
    return next !== undefined && state.coins >= next.costCoins;
  });
}

export function Hud({ state, onOpenMap, onOpenRecipes, onOpenStorage, onOpenSave, onBuyEnergy, muted, onToggleMute }: HudProps) {
  const xpNeeded = getXpForNextLevel(state.playerLevel);
  const xpPercent = Math.min(100, (state.xp / xpNeeded) * 100);
  const energyFull = state.energy >= state.maxEnergy;
  const nextEnergy = formatDuration(
    // lastTickAt can trail lastEnergyTickAt by up to one tick.
    Math.min(ENERGY_REGEN_MS, state.lastEnergyTickAt + ENERGY_REGEN_MS - state.lastTickAt),
  );
  const canRefill = state.gems >= ENERGY_REFILL_GEM_COST;
  const pill = 'flex h-9 items-center gap-1 rounded-full bg-black/45 px-2 text-sm font-extrabold tabular-nums';

  return (
    <header className="flex shrink-0 flex-col gap-2 px-2 pt-[max(0.5rem,env(safe-area-inset-top))] text-[#fff3d6]">
      <div className="flex items-center gap-1.5">
        <div
          className="grid size-10 shrink-0 place-items-center rounded-full p-[3px]"
          style={{ background: `conic-gradient(#ffc93c ${xpPercent}%, #1c0e08 0)` }}
          role="img"
          aria-label={`Level ${state.playerLevel}, ${state.xp} of ${xpNeeded} XP`}
          title={`${state.xp} / ${xpNeeded} XP`}
        >
          <span className="grid size-full place-items-center rounded-full bg-[#7a3fc0] font-extrabold">{state.playerLevel}</span>
        </div>

        <button
          type="button"
          onClick={onBuyEnergy}
          disabled={!canRefill}
          aria-label={`Energy ${state.energy} of ${state.maxEnergy}. Buy ${ENERGY_REFILL_AMOUNT} for ${ENERGY_REFILL_GEM_COST} gems`}
          className={`${pill} min-w-0 flex-1 active:scale-[0.98]`}
        >
          <ItemIcon chain="energy" level={1} className="size-6 shrink-0" />
          <span>{state.energy}</span>
          {!energyFull && <span className="text-xs font-semibold text-[#ffe9c7]">{nextEnergy}</span>}
          <span
            className={`ml-auto flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs ${
              canRefill ? 'bg-[#2f7d3b] text-white' : 'bg-[#4a3228] text-[#ffe9c7]'
            }`}
          >
            +{ENERGY_REFILL_AMOUNT}
            <Gem size={12} aria-hidden />
            {ENERGY_REFILL_GEM_COST}
          </span>
        </button>

        <div className={pill} role="img" aria-label={`${state.coins} coins`}>
          <ItemIcon chain="coin" level={3} className="size-6" />
          {state.coins.toLocaleString()}
        </div>
        <div className={pill} role="img" aria-label={`${state.gems} gems`}>
          <Gem size={17} className="fill-[#a06be0] text-[#e6d2ff]" aria-hidden />
          {state.gems}
        </div>
      </div>

      <nav className="flex items-center gap-1.5" aria-label="Game menu">
        <NavButton label="Travel map" color="#2478cc" onClick={onOpenMap} badge={canAffordMilestone(state)}>
          <MapPin size={20} aria-hidden />
        </NavButton>
        <NavButton
          label="Recipe book" color="#cf6510"
          onClick={onOpenRecipes}
          badge={state.discovered.some((key) => !state.claimedDiscoveries.includes(key))}
        >
          <BookOpen size={20} aria-hidden />
        </NavButton>
        <NavButton label="Backpack" color="#26874b" onClick={onOpenStorage}>
          <Backpack size={20} aria-hidden />
        </NavButton>
        <p className="min-w-0 flex-1 truncate text-center text-sm font-bold text-[#ffe3b0]">
          {DESTINATIONS.find((d) => d.id === state.activeDestinationId)?.name}
          <span className="block text-xs font-semibold text-[#ffe9c7]">
            {state.discovered.length}/{CHAIN_LIST.reduce((n, c) => n + c.maxLevel, 0)} discovered
          </span>
        </p>
        <NavButton label={muted ? 'Turn sound on' : 'Turn sound off'} color="#7355d8" onClick={onToggleMute}>
          {muted ? <VolumeX size={20} aria-hidden /> : <Volume2 size={20} aria-hidden />}
        </NavButton>
        <NavButton label="Save and settings" color="#0c8a92" onClick={onOpenSave}>
          <Save size={20} aria-hidden />
        </NavButton>
      </nav>
    </header>
  );
}
