export type ChainId =
  | 'bakery'
  | 'coffee'
  | 'tokyo'
  | 'oaxaca'
  | 'herb'
  | 'coin'
  | 'energy'
  | 'xp'
  | 'pantry'
  | 'espresso'
  | 'ramen'
  | 'masa'
  | 'windowbox';

export type ChainCategory =
  | 'food'
  | 'herb'
  | 'currency'
  | 'generator'
  | 'autospawner';

export type DestinationId = 'paris' | 'tokyo' | 'oaxaca';

export interface DropEntry {
  chain: ChainId;
  level: number;
  weight: number;
}

export interface GeneratorConfig {
  /** Minimum item level at which this producer can actively spawn items */
  active: boolean;
  maxCharges: number;
  rechargeMs: number;
  energyCost: number;
  /** If set, item automatically spawns into adjacent empty tiles without energy */
  autoSpawnMs?: number;
  drops: DropEntry[];
}

export interface ItemDefinition {
  chain: ChainId;
  level: number;
  name: string;
  description: string;
  sellValue: number;
  /** Value granted when tapping a collectable currency item (coin, energy, xp) */
  collectValue?: number;
  generator?: GeneratorConfig;
}

export interface ChainMeta {
  id: ChainId;
  name: string;
  category: ChainCategory;
  maxLevel: number;
  accentColor: string;
  items: ItemDefinition[];
}

export interface BubbleState {
  expiresAt: number;
  gemCost: number;
  coinFallback: number;
}

export interface BoardItem {
  id: string;
  chain: ChainId;
  level: number;
  /** Cobwebbed/crated tile: cannot be moved/tapped until merged with an identical unlocked item */
  locked: boolean;
  /** Optional bonus bubble spawned from high-tier merges */
  bubble?: BubbleState;
  /** Remaining tap charges for active energy generators */
  charges?: number;
  /** Timestamp when next charge finishes regenerating */
  nextRechargeAt?: number;
  /** Timestamp when next free adjacent spawn triggers for auto-spawners */
  nextAutoSpawnAt?: number;
  /** Visual animation timestamps (ms) */
  spawnedAt?: number;
  mergedAt?: number;
}

export interface OrderRequirement {
  chain: ChainId;
  level: number;
  count: number;
}

export interface OrderReward {
  coins: number;
  xp: number;
  energy?: number;
  bonusItem?: { chain: ChainId; level: number };
}

export interface Order {
  id: string;
  customerName: string;
  customerTitle: string;
  avatarSeed: number;
  requirements: OrderRequirement[];
  reward: OrderReward;
  isSpecialEnergyOrder?: boolean;
}

export interface MilestoneReward {
  gems?: number;
  energy?: number;
  spawnItems?: { chain: ChainId; level: number }[];
}

export interface Milestone {
  id: string;
  name: string;
  description: string;
  costCoins: number;
  reward: MilestoneReward;
}

export interface Destination {
  id: DestinationId;
  name: string;
  subtitle: string;
  country: string;
  themeAccent: string;
  milestones: Milestone[];
}

export interface LastSoldItem {
  tileIndex: number;
  item: BoardItem;
  coinsEarned: number;
}

export type GameEventType =
  | 'pop'
  | 'merge'
  | 'coin'
  | 'energy'
  | 'xp'
  | 'order'
  | 'unlock'
  | 'bubble_spawn'
  | 'level_up'
  | 'discovery'
  | 'error';

export interface GameEvent {
  id: string;
  type: GameEventType;
  tileIndex?: number;
  level?: number;
  text?: string;
}

export interface GameStats {
  totalMerges: number;
  ordersCompleted: number;
  tapsCount: number;
}

export interface GameState {
  version: number;
  board: (BoardItem | null)[];
  storage: BoardItem[];
  storageCapacity: number;
  selectedTile: number | null;
  energy: number;
  maxEnergy: number;
  lastEnergyTickAt: number;
  coins: number;
  gems: number;
  xp: number;
  playerLevel: number;
  orders: Order[];
  activeDestinationId: DestinationId;
  completedMilestones: string[];
  /** Item keys formatted as `${chain}:${level}` */
  discovered: string[];
  claimedDiscoveries: string[];
  lastSold: LastSoldItem | null;
  lastTickAt: number;
  stats: GameStats;
  /** Transient events produced by the latest action (for SFX & floating popups) */
  events: GameEvent[];
  nextId: number;
}

export type GameAction =
  | { type: 'SELECT_TILE'; index: number | null }
  | { type: 'TAP_TILE'; index: number; now: number }
  | { type: 'MOVE_OR_MERGE'; fromIndex: number; toIndex: number; now: number }
  | { type: 'SELL_SELECTED'; now: number }
  | { type: 'UNDO_SELL' }
  | { type: 'POP_BUBBLE'; index: number; now: number }
  | { type: 'STORE_ITEM'; tileIndex: number }
  | { type: 'RETRIEVE_ITEM'; storageIndex: number; now: number }
  | { type: 'BUY_STORAGE_SLOT' }
  | { type: 'FULFILL_ORDER'; orderId: string; now: number }
  | { type: 'COMPLETE_MILESTONE'; milestoneId: string; now: number }
  | { type: 'SET_DESTINATION'; destinationId: DestinationId }
  | { type: 'CLAIM_DISCOVERY'; key: string }
  | { type: 'BUY_ENERGY_REFILL'; now: number }
  | { type: 'TICK'; now: number }
  | { type: 'CLEAR_EVENTS' }
  | { type: 'LOAD_STATE'; state: GameState }
  | { type: 'RESET_GAME'; now: number };

export const BOARD_COLS = 7;
export const BOARD_ROWS = 9;
export const BOARD_SIZE = BOARD_COLS * BOARD_ROWS; // 63
export const ENERGY_REGEN_MS = 30_000; // Brisk web pacing: +1 energy every 30s
export const DEFAULT_MAX_ENERGY = 100;
export const ENERGY_REFILL_GEM_COST = 10;
export const ENERGY_REFILL_AMOUNT = 100;
export const BUBBLE_DURATION_MS = 60_000;
