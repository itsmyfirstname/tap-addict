import { getItemDef, getMaxLevel } from './chains';
import type { BoardItem, ChainId, Order, OrderRequirement } from './types';

const CUSTOMERS = [
  { name: 'Amélie', title: 'Food Vlogger' },
  { name: 'Kenji', title: 'Ramen Critic' },
  { name: 'Sofia', title: 'Pastry Hunter' },
  { name: 'Mateo', title: 'Market Chef' },
  { name: 'Chloé', title: 'Café Regular' },
  { name: 'Hana', title: 'Tea Sommelier' },
  { name: 'Lucas', title: 'Travel Photographer' },
  { name: 'Elena', title: 'Spice Collector' },
];

export function getUnlockedFoodChains(
  board: (BoardItem | null)[],
  storage: BoardItem[],
): ChainId[] {
  const all = [...board.filter((x): x is BoardItem => x !== null), ...storage];
  const chains = new Set<ChainId>(['bakery']);

  for (const item of all) {
    if (item.locked || item.bubble) continue;
    if (item.chain === 'pantry' && item.level >= 4) chains.add('coffee');
    if (item.chain === 'espresso' && item.level >= 3) chains.add('coffee');
    if (item.chain === 'ramen' && item.level >= 3) chains.add('tokyo');
    if (item.chain === 'masa' && item.level >= 3) chains.add('oaxaca');
  }
  return Array.from(chains);
}

export function hasActiveHerbSpawner(
  board: (BoardItem | null)[],
  storage: BoardItem[],
): boolean {
  const all = [...board.filter((x): x is BoardItem => x !== null), ...storage];
  return all.some((i) => !i.locked && !i.bubble && i.chain === 'windowbox' && i.level >= 2);
}

export function generateOrder(
  seed: number,
  playerLevel: number,
  unlockedChains: ChainId[],
  allowHerbEnergyOrder: boolean,
  existingOrders: Order[],
): Order {
  const customer = CUSTOMERS[seed % CUSTOMERS.length];
  const hasEnergyOrder = existingOrders.some((o) => o.isSpecialEnergyOrder);

  // Special Auto-Spawner Herb Order that pays out Energy Bolts (Tasty Travels strategy!)
  if (allowHerbEnergyOrder && !hasEnergyOrder && seed % 3 === 0) {
    const herbLevel = Math.min(6, Math.max(4, 3 + Math.floor(playerLevel / 2)));
    const energyReward = herbLevel >= 6 ? 50 : herbLevel === 5 ? 30 : 18;
    return {
      id: `order-${seed}`,
      customerName: customer.name,
      customerTitle: 'Energy Trader',
      avatarSeed: seed,
      requirements: [{ chain: 'herb', level: herbLevel, count: 1 }],
      reward: {
        coins: herbLevel * 6,
        xp: herbLevel * 5,
        energy: energyReward,
      },
      isSpecialEnergyOrder: true,
    };
  }

  // Pick 1 or 2 requirements from unlocked food chains
  const primaryChain = unlockedChains[seed % unlockedChains.length] ?? 'bakery';
  const maxPrimary = getMaxLevel(primaryChain);
  const tierCap = Math.min(maxPrimary, Math.max(3, 2 + Math.floor(playerLevel * 0.85)));
  const minTier = Math.max(2, tierCap - 2);
  const level1 = minTier + (seed % (tierCap - minTier + 1));

  const requirements: OrderRequirement[] = [
    { chain: primaryChain, level: level1, count: 1 },
  ];

  const wantSecond = playerLevel >= 2 && seed % 2 === 1;
  if (wantSecond) {
    const secondChain = unlockedChains[(seed + 1) % unlockedChains.length] ?? 'bakery';
    const maxSecond = getMaxLevel(secondChain);
    const secondCap = Math.min(maxSecond, Math.max(2, tierCap - 1));
    const level2 = Math.max(2, secondCap - (seed % 2));
    if (secondChain === primaryChain && level2 === level1) {
      requirements[0].count = 2;
    } else {
      requirements.push({ chain: secondChain, level: level2, count: 1 });
    }
  }

  let totalValue = 0;
  for (const req of requirements) {
    const def = getItemDef(req.chain, req.level);
    totalValue += def.sellValue * req.count;
  }

  const coins = Math.max(8, Math.round(totalValue * 2.1));
  const xp = Math.max(5, Math.round(totalValue * 0.85));

  // Occasionally attach a bonus energy bolt or generator part on orders
  const reward: Order['reward'] = { coins, xp };
  if (totalValue >= 32 && seed % 3 === 1) {
    reward.energy = 15;
  } else if (seed % 4 === 0) {
    // Award a mergeable Energy Bolt (Lv 2) so players can build up energy chains & clear energy cobwebs
    reward.bonusItem = { chain: 'energy', level: 2 };
  } else if (seed % 4 === 2) {
    // Award a Lv 1 generator part matching one of the unlocked chains
    const genMap: Partial<Record<ChainId, ChainId>> = {
      bakery: 'pantry',
      coffee: 'espresso',
      tokyo: 'ramen',
      oaxaca: 'masa',
    };
    const genChain = genMap[primaryChain] ?? 'pantry';
    reward.bonusItem = { chain: genChain, level: 1 };
  }

  return {
    id: `order-${seed}`,
    customerName: customer.name,
    customerTitle: customer.title,
    avatarSeed: seed,
    requirements,
    reward,
  };
}

export function createStarterOrders(): Order[] {
  return [
    {
      id: 'order-start-1',
      customerName: 'Amélie',
      customerTitle: 'Food Vlogger',
      avatarSeed: 1,
      requirements: [{ chain: 'bakery', level: 3, count: 1 }],
      reward: { coins: 12, xp: 8, bonusItem: { chain: 'pantry', level: 1 } },
    },
    {
      id: 'order-start-2',
      customerName: 'Chloé',
      customerTitle: 'Café Regular',
      avatarSeed: 4,
      requirements: [{ chain: 'bakery', level: 4, count: 1 }],
      reward: { coins: 22, xp: 14, energy: 10, bonusItem: { chain: 'energy', level: 2 } },
    },
    {
      id: 'order-start-3',
      customerName: 'Lucas',
      customerTitle: 'Travel Photographer',
      avatarSeed: 6,
      requirements: [
        { chain: 'bakery', level: 3, count: 1 },
        { chain: 'bakery', level: 5, count: 1 },
      ],
      reward: { coins: 48, xp: 24, bonusItem: { chain: 'coin', level: 3 } },
    },
  ];
}
