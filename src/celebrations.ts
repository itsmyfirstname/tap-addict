import { CHAINS, DESTINATIONS, getItemDef, getMilestoneById, type ChainId, type GameState } from './engine';

export type CelebrationSize = 'small' | 'medium' | 'grand';

export interface Celebration {
  size: CelebrationSize;
  title: string;
  detail: string;
  /** Item pictured on the banner. */
  icon: { chain: ChainId; level: number };
}

const ORDER_MILESTONES = [10, 25, 50];

function isOrderMilestone(count: number): boolean {
  return ORDER_MILESTONES.includes(count) || (count > 0 && count % 100 === 0);
}

const CITY_ICONS: Record<string, Celebration['icon']> = {
  paris: { chain: 'bakery', level: 10 },
  tokyo: { chain: 'tokyo', level: 9 },
  oaxaca: { chain: 'oaxaca', level: 8 },
};

function forMilestone(id: string): Celebration | null {
  const found = getMilestoneById(id);
  if (!found) return null;
  const { destination, milestone, index } = found;

  if (index === destination.milestones.length - 1) {
    const next = DESTINATIONS[DESTINATIONS.indexOf(destination) + 1];
    return next
      ? { size: 'grand', title: `Welcome to ${next.name}!`, detail: `${destination.name} is complete`, icon: CITY_ICONS[next.id] }
      : { size: 'grand', title: 'World Fiesta!', detail: 'You finished every stop on the map', icon: CITY_ICONS[destination.id] };
  }
  return {
    size: 'medium',
    title: milestone.name,
    detail: `${destination.name}: ${index + 1} of ${destination.milestones.length} projects done`,
    icon: milestone.reward.spawnItems?.[0] ?? CITY_ICONS[destination.id],
  };
}

/** Everything worth celebrating between two consecutive game states, biggest first. */
export function findCelebrations(prev: GameState, next: GameState): Celebration[] {
  const found: Celebration[] = [];

  for (const id of next.completedMilestones) {
    if (prev.completedMilestones.includes(id)) continue;
    const celebration = forMilestone(id);
    if (celebration) found.push(celebration);
  }

  if (next.discovered !== prev.discovered) {
    for (const key of next.discovered) {
      if (prev.discovered.includes(key)) continue;
      const [chain, level] = key.split(':') as [ChainId, string];
      const meta = CHAINS[chain];
      if ((meta.category === 'food' || meta.category === 'herb') && Number(level) === meta.maxLevel) {
        found.push({
          size: 'medium',
          title: `${getItemDef(chain, meta.maxLevel).name}!`,
          detail: `You mastered ${meta.name}`,
          icon: { chain, level: meta.maxLevel },
        });
      }
    }
  }

  if (next.playerLevel > prev.playerLevel) {
    found.push({
      size: 'small',
      title: `Level ${next.playerLevel}!`,
      detail: 'Bonus gems and energy added',
      icon: { chain: 'xp', level: 4 },
    });
  }

  const orders = next.stats.ordersCompleted;
  if (orders > prev.stats.ordersCompleted && isOrderMilestone(orders)) {
    found.push({ size: 'small', title: `${orders} orders served!`, detail: 'The travelers love your cooking', icon: { chain: 'coin', level: 5 } });
  }

  const rank: Record<CelebrationSize, number> = { grand: 0, medium: 1, small: 2 };
  return found.sort((a, b) => rank[a.size] - rank[b.size]);
}
