import type { ChainId, ChainMeta, ItemDefinition } from './types';

function makeItems(
  chain: ChainId,
  entries: Array<{
    name: string;
    description: string;
    sellValue: number;
    collectValue?: number;
    generator?: ItemDefinition['generator'];
  }>,
): ItemDefinition[] {
  return entries.map((e, idx) => ({
    chain,
    level: idx + 1,
    ...e,
  }));
}

export const CHAINS: Record<ChainId, ChainMeta> = {
  bakery: {
    id: 'bakery',
    name: 'Parisian Bakery',
    category: 'food',
    maxLevel: 10,
    accentColor: '#d97706',
    items: makeItems('bakery', [
      { name: 'Flour Sack', description: 'Stone-milled French pastry flour.', sellValue: 1 },
      { name: 'Butter Dough', description: 'Laminated dough chilled for flaky layers.', sellValue: 2 },
      { name: 'Croissant', description: 'Golden, crisp, and warm from the oven.', sellValue: 4 },
      { name: 'Baguette', description: 'Crusty Parisian classic with soft crumb.', sellValue: 8 },
      { name: 'Berry Tartlet', description: 'Vanilla custard topped with glazed berries.', sellValue: 16 },
      { name: 'Chocolate Éclair', description: 'Choux pastry piped with dark ganache.', sellValue: 32 },
      { name: 'Mille-Feuille', description: 'Thousand-layer puff pastry and cream.', sellValue: 64 },
      { name: 'Opera Cake', description: 'Coffee-soaked almond sponge with gold leaf.', sellValue: 128 },
      { name: 'Croquembouche', description: 'Towering profiteroles spun in caramel.', sellValue: 256 },
      { name: 'Patisserie Tower', description: 'Masterpiece centerpiece of Paris.', sellValue: 512 },
    ]),
  },

  coffee: {
    id: 'coffee',
    name: 'Café & Tea',
    category: 'food',
    maxLevel: 8,
    accentColor: '#78350f',
    items: makeItems('coffee', [
      { name: 'Coffee Bean', description: 'Freshly roasted single-origin beans.', sellValue: 2 },
      { name: 'Espresso', description: 'Rich shot crowned with velvety crema.', sellValue: 4 },
      { name: 'Cappuccino', description: 'Steamed milk foam dusted with cocoa.', sellValue: 8 },
      { name: 'Matcha Latte', description: 'Whisked ceremonial green tea and milk.', sellValue: 16 },
      { name: 'Iced Affogato', description: 'Vanilla gelato drowned in hot espresso.', sellValue: 32 },
      { name: 'Cold Brew Carafe', description: 'Slow-steeped 18-hour smooth brew.', sellValue: 64 },
      { name: 'Barista Flight', description: 'Curated tasting trio of house roasts.', sellValue: 128 },
      { name: 'Royal Tea Set', description: 'Porcelain service fit for a grand café.', sellValue: 256 },
    ]),
  },

  tokyo: {
    id: 'tokyo',
    name: 'Tokyo Street Food',
    category: 'food',
    maxLevel: 9,
    accentColor: '#dc2626',
    items: makeItems('tokyo', [
      { name: 'Rice Ball', description: 'Steamed short-grain sushi rice.', sellValue: 2 },
      { name: 'Onigiri', description: 'Crisp nori wrapped around seasoned rice.', sellValue: 4 },
      { name: 'Salmon Nigiri', description: 'Hand-pressed nigiri with fresh salmon.', sellValue: 8 },
      { name: 'Maki Roll', description: 'Neatly sliced cucumber and tuna rolls.', sellValue: 16 },
      { name: 'Bento Box', description: 'Lacquered lunchbox packed with classics.', sellValue: 32 },
      { name: 'Tonkotsu Ramen', description: 'Rich pork broth with chashu and soft egg.', sellValue: 64 },
      { name: 'Tempura Platter', description: 'Feather-light battered shrimp and veggies.', sellValue: 128 },
      { name: 'Omakase Boat', description: 'Chef’s prized seasonal sashimi selection.', sellValue: 256 },
      { name: 'Imperial Kaiseki', description: 'Multi-course Tokyo culinary pinnacle.', sellValue: 512 },
    ]),
  },

  oaxaca: {
    id: 'oaxaca',
    name: 'Oaxaca Market',
    category: 'food',
    maxLevel: 8,
    accentColor: '#c2410c',
    items: makeItems('oaxaca', [
      { name: 'Heirloom Corn', description: 'Sun-dried kernels from Oaxaca valleys.', sellValue: 2 },
      { name: 'Fresh Masa', description: 'Nixtamalized corn dough, soft and fragrant.', sellValue: 4 },
      { name: 'Street Taco', description: 'Warm tortilla topped with salsa verde.', sellValue: 8 },
      { name: 'Quesadilla', description: 'Melted Oaxaca cheese folded on the comal.', sellValue: 16 },
      { name: 'Banana-Leaf Tamale', description: 'Steamed masa filled with spiced pork.', sellValue: 32 },
      { name: 'Mole Negro', description: 'Velvety roasted chili and cacao sauce.', sellValue: 64 },
      { name: 'Churro Platter', description: 'Cinnamon-sugar crisps with thick hot cocoa.', sellValue: 128 },
      { name: 'Fiesta Feast', description: 'Vibrant market banquet table.', sellValue: 256 },
    ]),
  },

  herb: {
    id: 'herb',
    name: 'Garden Herbs',
    category: 'herb',
    maxLevel: 6,
    accentColor: '#15803d',
    items: makeItems('herb', [
      { name: 'Mint Sprig', description: 'Cool aromatic leaf grown for free.', sellValue: 1 },
      { name: 'Fresh Basil', description: 'Sweet green leaves bursting with scent.', sellValue: 2 },
      { name: 'Bouquet Garni', description: 'Tied bundle of thyme, bay, and parsley.', sellValue: 5 },
      { name: 'Infused Olive Oil', description: 'Cold-pressed oil steeped with garden herbs.', sellValue: 12 },
      { name: 'Truffle Jar', description: 'Preserved black truffle shavings.', sellValue: 28 },
      { name: 'Michelin Seasoning', description: 'Prized chef’s spice box — trades for Energy!', sellValue: 60 },
    ]),
  },

  coin: {
    id: 'coin',
    name: 'Coins',
    category: 'currency',
    maxLevel: 5,
    accentColor: '#eab308',
    items: makeItems('coin', [
      { name: 'Copper Coin', description: 'Tap to collect 1 Coin, or merge for more.', sellValue: 1, collectValue: 1 },
      { name: 'Silver Coins', description: 'Tap to collect 3 Coins, or merge higher.', sellValue: 3, collectValue: 3 },
      { name: 'Gold Stack', description: 'Tap to collect 8 Coins, or merge higher.', sellValue: 8, collectValue: 8 },
      { name: 'Coin Pouch', description: 'Tap to collect 20 Coins, or merge higher.', sellValue: 20, collectValue: 20 },
      { name: 'Treasure Chest', description: 'Max tier! Tap to collect 55 Coins.', sellValue: 55, collectValue: 55 },
    ]),
  },

  energy: {
    id: 'energy',
    name: 'Energy Bolts',
    category: 'currency',
    maxLevel: 5,
    accentColor: '#0284c7',
    items: makeItems('energy', [
      { name: 'Spark', description: 'Tap for +2 Energy, or merge for bigger bolts.', sellValue: 1, collectValue: 2 },
      { name: 'Mini Bolt', description: 'Tap for +6 Energy, or merge higher.', sellValue: 2, collectValue: 6 },
      { name: 'Energy Bolt', description: 'Tap for +16 Energy, or merge higher.', sellValue: 4, collectValue: 16 },
      { name: 'Lightning Core', description: 'Tap for +40 Energy, or merge higher.', sellValue: 8, collectValue: 40 },
      { name: 'Full Charge', description: 'Max tier! Tap for +100 Energy.', sellValue: 15, collectValue: 100 },
    ]),
  },

  xp: {
    id: 'xp',
    name: 'Chef Stars',
    category: 'currency',
    maxLevel: 4,
    accentColor: '#7c3aed',
    items: makeItems('xp', [
      { name: 'Tiny Star', description: 'Tap for +2 XP, or merge for bigger stars.', sellValue: 1, collectValue: 2 },
      { name: 'Bright Star', description: 'Tap for +6 XP, or merge higher.', sellValue: 2, collectValue: 6 },
      { name: 'Chef Ribbon', description: 'Tap for +18 XP, or merge higher.', sellValue: 4, collectValue: 18 },
      { name: 'Golden Crown', description: 'Max tier! Tap for +50 XP.', sellValue: 10, collectValue: 50 },
    ]),
  },

  pantry: {
    id: 'pantry',
    name: 'Pantry Basket',
    category: 'generator',
    maxLevel: 6,
    accentColor: '#b45309',
    items: makeItems('pantry', [
      { name: 'Wicker Scraps', description: 'Merge to assemble a Pantry Basket.', sellValue: 5 },
      { name: 'Small Crate', description: 'Merge to build an active Pantry Basket.', sellValue: 10 },
      {
        name: 'Pantry Basket',
        description: 'Tap to drop Bakery ingredients (1 Energy).',
        sellValue: 25,
        generator: {
          active: true,
          maxCharges: 14,
          rechargeMs: 12_000,
          energyCost: 1,
          drops: [
            { chain: 'bakery', level: 1, weight: 85 },
            { chain: 'bakery', level: 2, weight: 15 },
          ],
        },
      },
      {
        name: 'Baker’s Hamper',
        description: 'Drops higher-tier Bakery & occasional Coffee Beans.',
        sellValue: 50,
        generator: {
          active: true,
          maxCharges: 18,
          rechargeMs: 10_000,
          energyCost: 1,
          drops: [
            { chain: 'bakery', level: 1, weight: 58 },
            { chain: 'bakery', level: 2, weight: 28 },
            { chain: 'bakery', level: 3, weight: 6 },
            { chain: 'coffee', level: 1, weight: 8 },
          ],
        },
      },
      {
        name: 'Patisserie Cart',
        description: 'Fast recharge, drops Croissants & Coffee Beans.',
        sellValue: 100,
        generator: {
          active: true,
          maxCharges: 22,
          rechargeMs: 8_500,
          energyCost: 1,
          drops: [
            { chain: 'bakery', level: 1, weight: 40 },
            { chain: 'bakery', level: 2, weight: 35 },
            { chain: 'bakery', level: 3, weight: 15 },
            { chain: 'coffee', level: 1, weight: 10 },
          ],
        },
      },
      {
        name: 'Grand Boulangerie',
        description: 'Max-tier generator! Drops up to Baguettes & Espresso.',
        sellValue: 200,
        generator: {
          active: true,
          maxCharges: 28,
          rechargeMs: 7_000,
          energyCost: 1,
          drops: [
            { chain: 'bakery', level: 2, weight: 45 },
            { chain: 'bakery', level: 3, weight: 32 },
            { chain: 'bakery', level: 4, weight: 11 },
            { chain: 'coffee', level: 1, weight: 7 },
            { chain: 'coffee', level: 2, weight: 5 },
          ],
        },
      },
    ]),
  },

  espresso: {
    id: 'espresso',
    name: 'Espresso Machine',
    category: 'generator',
    maxLevel: 5,
    accentColor: '#92400e',
    items: makeItems('espresso', [
      { name: 'Portafilter', description: 'Merge parts to build an Espresso Machine.', sellValue: 8 },
      { name: 'Moka Pot', description: 'Almost ready — merge to activate!', sellValue: 16 },
      {
        name: 'Espresso Machine',
        description: 'Tap to brew Café & Tea items (1 Energy).',
        sellValue: 35,
        generator: {
          active: true,
          maxCharges: 12,
          rechargeMs: 12_000,
          energyCost: 1,
          drops: [
            { chain: 'coffee', level: 1, weight: 80 },
            { chain: 'coffee', level: 2, weight: 20 },
          ],
        },
      },
      {
        name: 'Barista Station',
        description: 'Higher capacity and Cappuccino drops.',
        sellValue: 75,
        generator: {
          active: true,
          maxCharges: 16,
          rechargeMs: 9_500,
          energyCost: 1,
          drops: [
            { chain: 'coffee', level: 1, weight: 52 },
            { chain: 'coffee', level: 2, weight: 36 },
            { chain: 'coffee', level: 3, weight: 12 },
          ],
        },
      },
      {
        name: 'Grand Roastery',
        description: 'Max-tier coffee producer with rapid recharge.',
        sellValue: 150,
        generator: {
          active: true,
          maxCharges: 22,
          rechargeMs: 7_500,
          energyCost: 1,
          drops: [
            { chain: 'coffee', level: 2, weight: 50 },
            { chain: 'coffee', level: 3, weight: 35 },
            { chain: 'coffee', level: 4, weight: 15 },
          ],
        },
      },
    ]),
  },

  ramen: {
    id: 'ramen',
    name: 'Ramen Stall',
    category: 'generator',
    maxLevel: 5,
    accentColor: '#b91c1c',
    items: makeItems('ramen', [
      { name: 'Noren Curtain', description: 'Merge to build a Tokyo Ramen Stall.', sellValue: 10 },
      { name: 'Broth Pot', description: 'Merge to open your Ramen Stall!', sellValue: 20 },
      {
        name: 'Ramen Stall',
        description: 'Tap to serve Tokyo Street Food (1 Energy).',
        sellValue: 45,
        generator: {
          active: true,
          maxCharges: 14,
          rechargeMs: 11_000,
          energyCost: 1,
          drops: [
            { chain: 'tokyo', level: 1, weight: 78 },
            { chain: 'tokyo', level: 2, weight: 22 },
          ],
        },
      },
      {
        name: 'Izakaya Counter',
        description: 'Drops Onigiri and Salmon Nigiri.',
        sellValue: 90,
        generator: {
          active: true,
          maxCharges: 18,
          rechargeMs: 9_000,
          energyCost: 1,
          drops: [
            { chain: 'tokyo', level: 1, weight: 48 },
            { chain: 'tokyo', level: 2, weight: 38 },
            { chain: 'tokyo', level: 3, weight: 14 },
          ],
        },
      },
      {
        name: 'Shinjuku Kitchen',
        description: 'Max-tier Tokyo producer with Maki Roll drops.',
        sellValue: 180,
        generator: {
          active: true,
          maxCharges: 24,
          rechargeMs: 7_500,
          energyCost: 1,
          drops: [
            { chain: 'tokyo', level: 2, weight: 48 },
            { chain: 'tokyo', level: 3, weight: 37 },
            { chain: 'tokyo', level: 4, weight: 15 },
          ],
        },
      },
    ]),
  },

  masa: {
    id: 'masa',
    name: 'Masa Press',
    category: 'generator',
    maxLevel: 5,
    accentColor: '#9a3412',
    items: makeItems('masa', [
      { name: 'Clay Comal', description: 'Merge to build an Oaxaca Masa Press.', sellValue: 12 },
      { name: 'Stone Metate', description: 'Merge to activate the Masa Press!', sellValue: 24 },
      {
        name: 'Masa Press',
        description: 'Tap to drop Oaxaca Market ingredients (1 Energy).',
        sellValue: 50,
        generator: {
          active: true,
          maxCharges: 14,
          rechargeMs: 11_000,
          energyCost: 1,
          drops: [
            { chain: 'oaxaca', level: 1, weight: 78 },
            { chain: 'oaxaca', level: 2, weight: 22 },
          ],
        },
      },
      {
        name: 'Mercado Stand',
        description: 'Drops Fresh Masa and Street Tacos.',
        sellValue: 100,
        generator: {
          active: true,
          maxCharges: 18,
          rechargeMs: 9_000,
          energyCost: 1,
          drops: [
            { chain: 'oaxaca', level: 1, weight: 46 },
            { chain: 'oaxaca', level: 2, weight: 40 },
            { chain: 'oaxaca', level: 3, weight: 14 },
          ],
        },
      },
      {
        name: 'Grand Cocina',
        description: 'Max-tier Oaxaca producer.',
        sellValue: 200,
        generator: {
          active: true,
          maxCharges: 24,
          rechargeMs: 7_500,
          energyCost: 1,
          drops: [
            { chain: 'oaxaca', level: 2, weight: 46 },
            { chain: 'oaxaca', level: 3, weight: 38 },
            { chain: 'oaxaca', level: 4, weight: 16 },
          ],
        },
      },
    ]),
  },

  windowbox: {
    id: 'windowbox',
    name: 'Herb Windowbox',
    category: 'autospawner',
    maxLevel: 4,
    accentColor: '#16a34a',
    items: makeItems('windowbox', [
      { name: 'Seedling Pot', description: 'Merge to grow an auto-spawning Herb Windowbox.', sellValue: 6 },
      {
        name: 'Herb Windowbox',
        description: 'Auto-spawns free Mint Sprigs into adjacent open tiles (0 Energy).',
        sellValue: 20,
        generator: {
          active: true,
          maxCharges: 0,
          rechargeMs: 0,
          energyCost: 0,
          autoSpawnMs: 18_000,
          drops: [{ chain: 'herb', level: 1, weight: 100 }],
        },
      },
      {
        name: 'Sunlit Planter',
        description: 'Faster free drops of Mint & Fresh Basil (0 Energy).',
        sellValue: 45,
        generator: {
          active: true,
          maxCharges: 0,
          rechargeMs: 0,
          energyCost: 0,
          autoSpawnMs: 13_000,
          drops: [
            { chain: 'herb', level: 1, weight: 70 },
            { chain: 'herb', level: 2, weight: 30 },
          ],
        },
      },
      {
        name: 'Chef’s Greenhouse',
        description: 'Max-tier auto-spawner! Rapidly drops Basil & Bouquet Garni.',
        sellValue: 95,
        generator: {
          active: true,
          maxCharges: 0,
          rechargeMs: 0,
          energyCost: 0,
          autoSpawnMs: 9_000,
          drops: [
            { chain: 'herb', level: 1, weight: 35 },
            { chain: 'herb', level: 2, weight: 45 },
            { chain: 'herb', level: 3, weight: 20 },
          ],
        },
      },
    ]),
  },
};

export const CHAIN_LIST: ChainMeta[] = Object.values(CHAINS);

export function itemKey(chain: ChainId, level: number): string {
  return `${chain}:${level}`;
}

export function getItemDef(chain: ChainId, level: number): ItemDefinition {
  const meta = CHAINS[chain];
  const clamped = Math.max(1, Math.min(level, meta.maxLevel));
  return meta.items[clamped - 1];
}

export function getMaxLevel(chain: ChainId): number {
  return CHAINS[chain].maxLevel;
}

export function isActiveGenerator(chain: ChainId, level: number): boolean {
  const def = getItemDef(chain, level);
  return Boolean(def.generator?.active && def.generator.energyCost > 0);
}

export function isAutoSpawner(chain: ChainId, level: number): boolean {
  const def = getItemDef(chain, level);
  return Boolean(def.generator?.active && def.generator.autoSpawnMs);
}

export function isCollectable(chain: ChainId, level: number): boolean {
  const def = getItemDef(chain, level);
  return typeof def.collectValue === 'number';
}

export function getXpForNextLevel(playerLevel: number): number {
  return 25 + (playerLevel - 1) * 20;
}

export const STORAGE_SLOT_COSTS = [40, 80, 140, 220, 320, 450, 600, 800];

export function getNextStorageSlotCost(currentCapacity: number): number | null {
  const purchased = currentCapacity - 4;
  if (purchased < 0 || purchased >= STORAGE_SLOT_COSTS.length) return null;
  return STORAGE_SLOT_COSTS[purchased];
}
