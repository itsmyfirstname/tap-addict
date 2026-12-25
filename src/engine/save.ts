import { CHAINS } from './chains';
import { DESTINATIONS } from './destinations';
import { createInitialState, gameReducer, STATE_VERSION } from './reducer';
import {
  BOARD_SIZE,
  type BoardItem,
  type ChainId,
  type DestinationId,
  type GameState,
  type Order,
} from './types';

export const SAVE_STORAGE_KEY = 'tap-addict-save-v1';

const VALID_DESTINATIONS = new Set<string>(DESTINATIONS.map((d) => d.id));

function isFiniteNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function isValidChainId(v: unknown): v is ChainId {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(CHAINS, v);
}

function isValidBoardItem(v: unknown): v is BoardItem {
  if (!v || typeof v !== 'object') return false;
  const item = v as Record<string, unknown>;
  if (typeof item.id !== 'string' || item.id.length === 0) return false;
  if (!isValidChainId(item.chain)) return false;
  const maxLvl = CHAINS[item.chain].maxLevel;
  if (!isFiniteNum(item.level) || !Number.isInteger(item.level) || item.level < 1 || item.level > maxLvl) {
    return false;
  }
  if (typeof item.locked !== 'boolean') return false;
  if (item.bubble !== undefined) {
    if (!item.bubble || typeof item.bubble !== 'object') return false;
    const b = item.bubble as Record<string, unknown>;
    if (!isFiniteNum(b.expiresAt) || !isFiniteNum(b.gemCost) || !isFiniteNum(b.coinFallback)) {
      return false;
    }
  }
  if (item.charges !== undefined && !isFiniteNum(item.charges)) return false;
  if (item.nextRechargeAt !== undefined && !isFiniteNum(item.nextRechargeAt)) return false;
  if (item.nextAutoSpawnAt !== undefined && !isFiniteNum(item.nextAutoSpawnAt)) return false;
  return true;
}

function isValidOrder(v: unknown): v is Order {
  if (!v || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  if (typeof o.id !== 'string' || typeof o.customerName !== 'string' || typeof o.customerTitle !== 'string') {
    return false;
  }
  if (!isFiniteNum(o.avatarSeed)) return false;
  if (!Array.isArray(o.requirements) || o.requirements.length === 0) return false;
  for (const req of o.requirements) {
    if (!req || typeof req !== 'object') return false;
    const r = req as Record<string, unknown>;
    if (!isValidChainId(r.chain)) return false;
    const maxLvl = CHAINS[r.chain].maxLevel;
    if (!isFiniteNum(r.level) || !Number.isInteger(r.level) || r.level < 1 || r.level > maxLvl) {
      return false;
    }
    if (!isFiniteNum(r.count) || !Number.isInteger(r.count) || r.count < 1) return false;
  }
  if (!o.reward || typeof o.reward !== 'object') return false;
  const rew = o.reward as Record<string, unknown>;
  if (!isFiniteNum(rew.coins) || !isFiniteNum(rew.xp)) return false;
  if (rew.energy !== undefined && !isFiniteNum(rew.energy)) return false;
  if (rew.bonusItem !== undefined) {
    if (!rew.bonusItem || typeof rew.bonusItem !== 'object') return false;
    const bi = rew.bonusItem as Record<string, unknown>;
    if (!isValidChainId(bi.chain)) return false;
    if (!isFiniteNum(bi.level) || !Number.isInteger(bi.level) || bi.level < 1 || bi.level > CHAINS[bi.chain].maxLevel) {
      return false;
    }
  }
  return true;
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === 'string');
}

export function serializeState(state: GameState): string {
  const clean: GameState = { ...state, events: [] };
  return JSON.stringify(clean);
}

export function deserializeState(raw: string, now: number = Date.now()): GameState | null {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.version !== STATE_VERSION) return null;

    if (!Array.isArray(parsed.board) || parsed.board.length !== BOARD_SIZE) return null;
    for (const cell of parsed.board) {
      if (cell !== null && !isValidBoardItem(cell)) return null;
    }

    if (!Array.isArray(parsed.storage) || !parsed.storage.every(isValidBoardItem)) return null;
    if (!Array.isArray(parsed.orders) || !parsed.orders.every(isValidOrder)) return null;
    if (!isStringArray(parsed.completedMilestones)) return null;
    if (!isStringArray(parsed.discovered)) return null;
    if (!isStringArray(parsed.claimedDiscoveries)) return null;

    if (
      !isFiniteNum(parsed.storageCapacity) ||
      parsed.storageCapacity < 1 ||
      !isFiniteNum(parsed.energy) ||
      parsed.energy < 0 ||
      !isFiniteNum(parsed.maxEnergy) ||
      parsed.maxEnergy < 1 ||
      !isFiniteNum(parsed.lastEnergyTickAt) ||
      !isFiniteNum(parsed.coins) ||
      parsed.coins < 0 ||
      !isFiniteNum(parsed.gems) ||
      parsed.gems < 0 ||
      !isFiniteNum(parsed.xp) ||
      parsed.xp < 0 ||
      !isFiniteNum(parsed.playerLevel) ||
      parsed.playerLevel < 1 ||
      !isFiniteNum(parsed.lastTickAt) ||
      !isFiniteNum(parsed.nextId) ||
      parsed.nextId < 1
    ) {
      return null;
    }

    if (
      parsed.selectedTile !== null &&
      (!isFiniteNum(parsed.selectedTile) ||
        !Number.isInteger(parsed.selectedTile) ||
        parsed.selectedTile < 0 ||
        parsed.selectedTile >= BOARD_SIZE)
    ) {
      return null;
    }

    if (
      typeof parsed.activeDestinationId !== 'string' ||
      !VALID_DESTINATIONS.has(parsed.activeDestinationId)
    ) {
      return null;
    }

    const stats = parsed.stats as Record<string, unknown> | undefined;
    if (
      !stats ||
      typeof stats !== 'object' ||
      !isFiniteNum(stats.totalMerges) ||
      !isFiniteNum(stats.ordersCompleted) ||
      !isFiniteNum(stats.tapsCount)
    ) {
      return null;
    }

    // Validate lastSold if present (null or well-formed LastSoldItem)
    let validatedLastSold: GameState['lastSold'] = null;
    if (parsed.lastSold !== null && parsed.lastSold !== undefined) {
      if (typeof parsed.lastSold !== 'object') return null;
      const ls = parsed.lastSold as Record<string, unknown>;
      if (
        !isFiniteNum(ls.tileIndex) ||
        !Number.isInteger(ls.tileIndex) ||
        ls.tileIndex < 0 ||
        ls.tileIndex >= BOARD_SIZE ||
        !isFiniteNum(ls.coinsEarned) ||
        ls.coinsEarned < 0 ||
        !isValidBoardItem(ls.item)
      ) {
        return null;
      }
      validatedLastSold = {
        tileIndex: ls.tileIndex,
        item: ls.item,
        coinsEarned: ls.coinsEarned,
      };
    }

    const hydrated: GameState = {
      version: STATE_VERSION,
      board: parsed.board as (BoardItem | null)[],
      storage: parsed.storage as BoardItem[],
      storageCapacity: parsed.storageCapacity as number,
      selectedTile: parsed.selectedTile as number | null,
      energy: parsed.energy as number,
      maxEnergy: parsed.maxEnergy as number,
      lastEnergyTickAt: parsed.lastEnergyTickAt as number,
      coins: parsed.coins as number,
      gems: parsed.gems as number,
      xp: parsed.xp as number,
      playerLevel: parsed.playerLevel as number,
      orders: parsed.orders as Order[],
      activeDestinationId: parsed.activeDestinationId as DestinationId,
      completedMilestones: parsed.completedMilestones as string[],
      discovered: parsed.discovered as string[],
      claimedDiscoveries: parsed.claimedDiscoveries as string[],
      lastSold: validatedLastSold,
      lastTickAt: parsed.lastTickAt as number,
      stats: {
        totalMerges: stats.totalMerges as number,
        ordersCompleted: stats.ordersCompleted as number,
        tapsCount: stats.tapsCount as number,
      },
      events: [],
      nextId: parsed.nextId as number,
    };

    // Apply offline catch-up immediately on load
    return gameReducer(hydrated, { type: 'TICK', now });
  } catch {
    return null;
  }
}

export function loadFromStorage(now: number = Date.now()): GameState {
  if (typeof window === 'undefined') return createInitialState(now);
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createInitialState(now);
    return deserializeState(raw, now) ?? createInitialState(now);
  } catch {
    return createInitialState(now);
  }
}

export function saveToStorage(state: GameState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, serializeState(state));
  } catch {
    // Ignore storage quota errors
  }
}
