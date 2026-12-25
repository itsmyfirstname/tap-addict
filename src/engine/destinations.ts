import type { Destination, DestinationId } from './types';

export const DESTINATIONS: Destination[] = [
  {
    id: 'paris',
    name: 'Paris Bistro',
    subtitle: 'Cobblestone corner bakery & morning café',
    country: 'France',
    themeAccent: '#d97706',
    milestones: [
      {
        id: 'paris-1',
        name: 'Warm the Brick Oven',
        description: 'Fire up the patisserie deck and stock fresh pantry crates.',
        costCoins: 25,
        reward: {
          gems: 5,
          energy: 25,
          spawnItems: [{ chain: 'pantry', level: 2 }],
        },
      },
      {
        id: 'paris-2',
        name: 'Open Espresso Bar',
        description: 'Install a gleaming brass espresso machine for morning commuters.',
        costCoins: 65,
        reward: {
          gems: 8,
          spawnItems: [{ chain: 'espresso', level: 3 }],
        },
      },
      {
        id: 'paris-3',
        name: 'Plant Herb Windowbox',
        description: 'Grow free mint and basil right on the bistro sill (0 Energy auto-spawner!).',
        costCoins: 120,
        reward: {
          gems: 10,
          spawnItems: [{ chain: 'windowbox', level: 2 }],
        },
      },
      {
        id: 'paris-4',
        name: 'Book Flight to Tokyo',
        description: 'Earn your first travel stamp and unlock Tokyo Alley!',
        costCoins: 220,
        reward: {
          gems: 15,
          energy: 50,
          spawnItems: [{ chain: 'ramen', level: 3 }],
        },
      },
    ],
  },
  {
    id: 'tokyo',
    name: 'Tokyo Alley',
    subtitle: 'Lantern-lit ramen counter & omakase bar',
    country: 'Japan',
    themeAccent: '#dc2626',
    milestones: [
      {
        id: 'tokyo-1',
        name: 'Hang Red Lanterns',
        description: 'Welcome late-night diners to your alley noodle bar.',
        costCoins: 180,
        reward: {
          gems: 10,
          energy: 30,
          spawnItems: [{ chain: 'ramen', level: 2 }],
        },
      },
      {
        id: 'tokyo-2',
        name: 'Upgrade Matcha Counter',
        description: 'Add a second espresso/tea setup to keep drinks flowing.',
        costCoins: 280,
        reward: {
          gems: 12,
          spawnItems: [{ chain: 'espresso', level: 2 }],
        },
      },
      {
        id: 'tokyo-3',
        name: 'Expand Herb Planter',
        description: 'Double your free herb harvests for bonus energy orders.',
        costCoins: 400,
        reward: {
          gems: 15,
          spawnItems: [{ chain: 'windowbox', level: 2 }],
        },
      },
      {
        id: 'tokyo-4',
        name: 'Fly to Oaxaca Market',
        description: 'Pack your knives for Mexico’s culinary capital!',
        costCoins: 550,
        reward: {
          gems: 20,
          energy: 60,
          spawnItems: [{ chain: 'masa', level: 3 }],
        },
      },
    ],
  },
  {
    id: 'oaxaca',
    name: 'Oaxaca Market',
    subtitle: 'Heirloom corn, smoky mole & sweet churros',
    country: 'Mexico',
    themeAccent: '#c2410c',
    milestones: [
      {
        id: 'oaxaca-1',
        name: 'Season the Clay Comal',
        description: 'Warm handmade tortillas over crackling embers.',
        costCoins: 450,
        reward: {
          gems: 15,
          energy: 40,
          spawnItems: [{ chain: 'masa', level: 2 }],
        },
      },
      {
        id: 'oaxaca-2',
        name: 'Artisan Cacao Roaster',
        description: 'Upgrade your bakery and café pairing for market festivals.',
        costCoins: 650,
        reward: {
          gems: 18,
          spawnItems: [{ chain: 'pantry', level: 3 }],
        },
      },
      {
        id: 'oaxaca-3',
        name: 'Spice & Herb Courtyard',
        description: 'Grow abundant fragrant herbs for grand fiesta dishes.',
        costCoins: 850,
        reward: {
          gems: 22,
          spawnItems: [{ chain: 'windowbox', level: 3 }],
        },
      },
      {
        id: 'oaxaca-4',
        name: 'Host the World Fiesta',
        description: 'Celebrate your culinary journey across three continents!',
        costCoins: 1200,
        reward: {
          gems: 50,
          energy: 100,
          spawnItems: [{ chain: 'coin', level: 5 }],
        },
      },
    ],
  },
];

export function getDestination(id: DestinationId): Destination {
  return DESTINATIONS.find((d) => d.id === id) ?? DESTINATIONS[0];
}

export function isDestinationUnlocked(
  id: DestinationId,
  completedMilestones: string[],
): boolean {
  if (id === 'paris') return true;
  if (id === 'tokyo') return completedMilestones.includes('paris-4');
  if (id === 'oaxaca') return completedMilestones.includes('tokyo-4');
  return false;
}

export function getMilestoneById(milestoneId: string): {
  destination: Destination;
  milestone: Destination['milestones'][number];
  index: number;
} | null {
  for (const destination of DESTINATIONS) {
    const idx = destination.milestones.findIndex((m) => m.id === milestoneId);
    if (idx !== -1) {
      return { destination, milestone: destination.milestones[idx], index: idx };
    }
  }
  return null;
}
