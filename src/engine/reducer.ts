import {
  CHAINS,
  getItemDef,
  getMaxLevel,
  getNextStorageSlotCost,
  getXpForNextLevel,
  isActiveGenerator,
  isAutoSpawner,
  isCollectable,
  itemKey,
} from './chains';
import { getMilestoneById, isDestinationUnlocked } from './destinations';
import {
  createStarterOrders,
  generateOrder,
  getUnlockedFoodChains,
  hasActiveHerbSpawner,
} from './orders';
import {
  BOARD_COLS,
  BOARD_ROWS,
  BOARD_SIZE,
  BUBBLE_DURATION_MS,
  DEFAULT_MAX_ENERGY,
  ENERGY_REFILL_AMOUNT,
  ENERGY_REFILL_GEM_COST,
  ENERGY_REGEN_MS,
  type BoardItem,
  type ChainId,
  type DropEntry,
  type GameAction,
  type GameEvent,
  type GameState,
  type Order,
} from './types';

export const STATE_VERSION = 1;

function indexToRC(index: number): [number, number] {
  return [Math.floor(index / BOARD_COLS), index % BOARD_COLS];
}

function rcToIndex(r: number, c: number): number {
  return r * BOARD_COLS + c;
}

export function findNearestEmptyTile(
  board: (BoardItem | null)[],
  originIndex: number,
): number | null {
  const [or, oc] = indexToRC(originIndex);
  let bestIdx: number | null = null;
  let bestDist = Infinity;

  for (let i = 0; i < board.length; i++) {
    if (board[i] !== null) continue;
    const [r, c] = indexToRC(i);
    const dist = Math.hypot(r - or, c - oc);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function findAdjacentEmptyTile(
  board: (BoardItem | null)[],
  originIndex: number,
): number | null {
  const [or, oc] = indexToRC(originIndex);
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];
  for (const [dr, dc] of dirs) {
    const nr = or + dr;
    const nc = oc + dc;
    if (nr >= 0 && nr < BOARD_ROWS && nc >= 0 && nc < BOARD_COLS) {
      const idx = rcToIndex(nr, nc);
      if (board[idx] === null) return idx;
    }
  }
  return null;
}

function pickWeightedDrop(drops: DropEntry[], roll: number): DropEntry {
  const total = drops.reduce((sum, d) => sum + d.weight, 0);
  let threshold = (roll % 1000) / 1000 * total;
  for (const d of drops) {
    threshold -= d.weight;
    if (threshold <= 0) return d;
  }
  return drops[drops.length - 1];
}

function makeBoardItem(
  nextId: number,
  chain: ChainId,
  level: number,
  now: number,
  opts?: { locked?: boolean; spawnedAt?: number; mergedAt?: number; bubble?: BoardItem['bubble'] },
): BoardItem {
  const def = getItemDef(chain, level);
  const item: BoardItem = {
    id: `item-${nextId}`,
    chain,
    level,
    locked: opts?.locked ?? false,
    spawnedAt: opts?.spawnedAt,
    mergedAt: opts?.mergedAt,
    bubble: opts?.bubble,
  };
  if (def.generator?.active && !item.locked && !item.bubble) {
    if (def.generator.energyCost > 0) {
      item.charges = def.generator.maxCharges;
    }
    if (def.generator.autoSpawnMs) {
      item.nextAutoSpawnAt = now + def.generator.autoSpawnMs;
    }
  }
  return item;
}

function recordDiscovery(
  discovered: string[],
  chain: ChainId,
  level: number,
  events: GameEvent[],
  nextIdRef: { val: number },
  tileIndex?: number,
): string[] {
  const key = itemKey(chain, level);
  if (discovered.includes(key)) return discovered;
  events.push({
    id: `ev-${nextIdRef.val++}`,
    type: 'discovery',
    tileIndex,
    text: `New: ${getItemDef(chain, level).name}!`,
  });
  return [...discovered, key];
}

function applyXpGain(
  xp: number,
  playerLevel: number,
  gems: number,
  energy: number,
  maxEnergy: number,
  gain: number,
  events: GameEvent[],
  nextIdRef: { val: number },
): { xp: number; playerLevel: number; gems: number; energy: number } {
  let curXp = xp + gain;
  let curLevel = playerLevel;
  let curGems = gems;
  let curEnergy = energy;

  while (curXp >= getXpForNextLevel(curLevel)) {
    curXp -= getXpForNextLevel(curLevel);
    curLevel += 1;
    curGems += 8;
    curEnergy = Math.min(maxEnergy + 50, curEnergy + 25);
    events.push({
      id: `ev-${nextIdRef.val++}`,
      type: 'level_up',
      level: curLevel,
      text: `Level ${curLevel}! +8 Gems +25 Energy`,
    });
  }
  return { xp: curXp, playerLevel: curLevel, gems: curGems, energy: curEnergy };
}

export function createInitialState(now: number = Date.now()): GameState {
  const board: (BoardItem | null)[] = Array.from({ length: BOARD_SIZE }, () => null);
  let nextId = 1;
  const discovered = new Set<string>();

  const place = (
    r: number,
    c: number,
    chain: ChainId,
    level: number,
    locked = false,
  ) => {
    const idx = rcToIndex(r, c);
    board[idx] = makeBoardItem(nextId++, chain, level, now, { locked });
    if (!locked) {
      discovered.add(itemKey(chain, level));
    }
  };

  // Active starter layout in center (rows 2..6, cols 1..5)
  place(4, 3, 'pantry', 3, false); // Active Pantry Basket!
  place(4, 2, 'bakery', 1, false); // Two Flour Sacks ready to merge right away
  place(4, 4, 'bakery', 1, false);
  place(3, 3, 'bakery', 2, false);
  place(5, 3, 'pantry', 2, false); // Almost-ready second Pantry crate
  place(5, 2, 'coin', 2, false);

  // Cobwebbed outer tiles with preview items (merge matching item onto them to unlock!)
  const cobwebs: Array<[number, number, ChainId, number]> = [
    [0, 0, 'bakery', 4],
    [0, 1, 'bakery', 2],
    [0, 2, 'coin', 2],
    [0, 4, 'energy', 2],
    [0, 5, 'bakery', 3],
    [0, 6, 'pantry', 2],
    [1, 0, 'bakery', 2],
    [1, 6, 'bakery', 2],
    [2, 0, 'bakery', 1],
    [2, 6, 'bakery', 1],
    [6, 0, 'bakery', 1],
    [6, 6, 'bakery', 1],
    [7, 0, 'bakery', 2],
    [7, 6, 'bakery', 3],
    [8, 0, 'pantry', 1],
    [8, 1, 'coin', 3],
    [8, 5, 'energy', 3],
    [8, 6, 'bakery', 4],
  ];

  for (const [r, c, chain, lvl] of cobwebs) {
    place(r, c, chain, lvl, true);
  }

  return {
    version: STATE_VERSION,
    board,
    storage: [],
    storageCapacity: 4,
    selectedTile: rcToIndex(4, 3),
    energy: DEFAULT_MAX_ENERGY,
    maxEnergy: DEFAULT_MAX_ENERGY,
    lastEnergyTickAt: now,
    coins: 15,
    gems: 25,
    xp: 0,
    playerLevel: 1,
    orders: createStarterOrders(),
    activeDestinationId: 'paris',
    completedMilestones: [],
    discovered: Array.from(discovered),
    claimedDiscoveries: Array.from(discovered), // starter items already counted
    lastSold: null,
    lastTickAt: now,
    stats: {
      totalMerges: 0,
      ordersCompleted: 0,
      tapsCount: 0,
    },
    events: [],
    nextId,
  };
}

export function countUnlockedItems(
  board: (BoardItem | null)[],
  chain: ChainId,
  level: number,
): number {
  let count = 0;
  for (const item of board) {
    if (item && !item.locked && !item.bubble && item.chain === chain && item.level === level) {
      count += 1;
    }
  }
  return count;
}

export function canFulfillOrder(board: (BoardItem | null)[], order: Order): boolean {
  return order.requirements.every(
    (req) => countUnlockedItems(board, req.chain, req.level) >= req.count,
  );
}

/** Finds a valid mergeable pair of tile indices for the idle Merge Hint pulse */
export function findMergeHint(board: (BoardItem | null)[]): [number, number] | null {
  // Prefer merging onto a cobwebbed tile first!
  for (let i = 0; i < board.length; i++) {
    const a = board[i];
    if (!a || a.locked || a.bubble) continue;
    if (a.level >= getMaxLevel(a.chain)) continue;
    for (let j = 0; j < board.length; j++) {
      if (i === j) continue;
      const b = board[j];
      if (!b || b.bubble) continue;
      if (b.locked && b.chain === a.chain && b.level === a.level) {
        return [i, j];
      }
    }
  }
  // Otherwise any two unlocked matching items
  const seen = new Map<string, number>();
  for (let i = 0; i < board.length; i++) {
    const item = board[i];
    if (!item || item.locked || item.bubble) continue;
    if (item.level >= getMaxLevel(item.chain)) continue;
    const key = itemKey(item.chain, item.level);
    const prev = seen.get(key);
    if (prev !== undefined) return [prev, i];
    seen.set(key, i);
  }
  return null;
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'CLEAR_EVENTS':
      return state.events.length === 0 ? state : { ...state, events: [] };

    case 'LOAD_STATE':
      return { ...action.state, events: [] };

    case 'RESET_GAME':
      return createInitialState(action.now);

    case 'SELECT_TILE':
      return { ...state, selectedTile: action.index };

    case 'SET_DESTINATION':
      if (!isDestinationUnlocked(action.destinationId, state.completedMilestones)) {
        return state;
      }
      return { ...state, activeDestinationId: action.destinationId };

    case 'TICK': {
      const now = action.now;
      if (now <= state.lastTickAt) return state;

      let energy = state.energy;
      let lastEnergyTickAt = state.lastEnergyTickAt;
      if (energy < state.maxEnergy) {
        const elapsed = now - lastEnergyTickAt;
        if (elapsed >= ENERGY_REGEN_MS) {
          const gained = Math.floor(elapsed / ENERGY_REGEN_MS);
          energy = Math.min(state.maxEnergy, energy + gained);
          lastEnergyTickAt =
            energy >= state.maxEnergy
              ? now
              : lastEnergyTickAt + gained * ENERGY_REGEN_MS;
        }
      } else {
        lastEnergyTickAt = now;
      }

      let boardChanged = false;
      const board = state.board.slice();
      const events: GameEvent[] = [];
      const nextIdRef = { val: state.nextId };
      let discovered = state.discovered;

      for (let i = 0; i < board.length; i++) {
        const item = board[i];
        if (!item) continue;

        // 1. Expire bonus bubbles into coin fallback
        if (item.bubble && now >= item.bubble.expiresAt) {
          board[i] = makeBoardItem(nextIdRef.val++, 'coin', item.bubble.coinFallback, now, {
            spawnedAt: now,
          });
          boardChanged = true;
          continue;
        }

        if (item.locked || item.bubble) continue;
        const def = getItemDef(item.chain, item.level);
        const gen = def.generator;
        if (!gen?.active) continue;

        // 2. Recharge energy generator charges (supports offline catch-up)
        if (gen.energyCost > 0) {
          const curCharges = item.charges ?? gen.maxCharges;
          if (curCharges < gen.maxCharges && item.nextRechargeAt && now >= item.nextRechargeAt) {
            const extra = 1 + Math.floor((now - item.nextRechargeAt) / gen.rechargeMs);
            const newCharges = Math.min(gen.maxCharges, curCharges + extra);
            board[i] = {
              ...item,
              charges: newCharges,
              nextRechargeAt:
                newCharges >= gen.maxCharges
                  ? undefined
                  : item.nextRechargeAt + extra * gen.rechargeMs,
            };
            boardChanged = true;
          }
        }

        // 3. Auto-spawner drops into adjacent empty tiles (0 energy!)
        if (gen.autoSpawnMs && item.nextAutoSpawnAt && now >= item.nextAutoSpawnAt) {
          const spawnsDue = Math.min(
            4,
            1 + Math.floor((now - item.nextAutoSpawnAt) / gen.autoSpawnMs),
          );
          let spawnedAny = false;
          for (let s = 0; s < spawnsDue; s++) {
            const targetIdx = findAdjacentEmptyTile(board, i);
            if (targetIdx === null) break;
            const drop = pickWeightedDrop(gen.drops, nextIdRef.val * 37 + now);
            board[targetIdx] = makeBoardItem(nextIdRef.val++, drop.chain, drop.level, now, {
              spawnedAt: now,
            });
            discovered = recordDiscovery(
              discovered,
              drop.chain,
              drop.level,
              events,
              nextIdRef,
              targetIdx,
            );
            spawnedAny = true;
          }
          board[i] = {
            ...item,
            nextAutoSpawnAt: now + gen.autoSpawnMs,
          };
          if (spawnedAny) {
            events.push({ id: `ev-${nextIdRef.val++}`, type: 'pop', tileIndex: i });
          }
          boardChanged = true;
        }
      }

      if (
        !boardChanged &&
        energy === state.energy &&
        lastEnergyTickAt === state.lastEnergyTickAt
      ) {
        return { ...state, lastTickAt: now };
      }

      return {
        ...state,
        board: boardChanged ? board : state.board,
        energy,
        lastEnergyTickAt,
        discovered,
        lastTickAt: now,
        events: events.length > 0 ? events : state.events,
        nextId: nextIdRef.val,
      };
    }

    case 'TAP_TILE': {
      const { index, now } = action;
      const item = state.board[index];
      if (!item) {
        return { ...state, selectedTile: null };
      }

      // First tap selects; tapping an already-selected collectable or active generator triggers it
      // (Also allow immediate trigger for collectables & generators when tapped!)
      if (item.locked) {
        return { ...state, selectedTile: index };
      }

      if (item.bubble) {
        return { ...state, selectedTile: index };
      }

      const nextIdRef = { val: state.nextId };
      const events: GameEvent[] = [];

      // Case 1: Collectable currency (coin, energy, xp)
      if (isCollectable(item.chain, item.level)) {
        // Require second tap if not selected and not max level, OR collect immediately if selected/max
        if (state.selectedTile !== index && item.level < getMaxLevel(item.chain)) {
          return { ...state, selectedTile: index };
        }
        const def = getItemDef(item.chain, item.level);
        const val = def.collectValue ?? 1;
        const board = state.board.slice();
        board[index] = null;

        let coins = state.coins;
        let energy = state.energy;
        let xp = state.xp;
        let playerLevel = state.playerLevel;
        let gems = state.gems;

        if (item.chain === 'coin') {
          coins += val;
          events.push({ id: `ev-${nextIdRef.val++}`, type: 'coin', tileIndex: index, text: `+${val} Coins` });
        } else if (item.chain === 'energy') {
          energy += val;
          events.push({ id: `ev-${nextIdRef.val++}`, type: 'energy', tileIndex: index, text: `+${val} Energy` });
        } else if (item.chain === 'xp') {
          events.push({ id: `ev-${nextIdRef.val++}`, type: 'xp', tileIndex: index, text: `+${val} XP` });
          const res = applyXpGain(xp, playerLevel, gems, energy, state.maxEnergy, val, events, nextIdRef);
          xp = res.xp;
          playerLevel = res.playerLevel;
          gems = res.gems;
          energy = res.energy;
        }

        return {
          ...state,
          board,
          selectedTile: null,
          coins,
          energy,
          xp,
          playerLevel,
          gems,
          events,
          nextId: nextIdRef.val,
        };
      }

      // Case 2: Active energy generator
      if (isActiveGenerator(item.chain, item.level)) {
        const def = getItemDef(item.chain, item.level);
        const gen = def.generator!;
        const curCharges = item.charges ?? gen.maxCharges;

        if (state.energy < gen.energyCost) {
          events.push({ id: `ev-${nextIdRef.val++}`, type: 'error', tileIndex: index, text: 'Out of Energy!' });
          return { ...state, selectedTile: index, events, nextId: nextIdRef.val };
        }
        if (curCharges <= 0) {
          events.push({ id: `ev-${nextIdRef.val++}`, type: 'error', tileIndex: index, text: 'Recharging…' });
          return { ...state, selectedTile: index, events, nextId: nextIdRef.val };
        }

        const targetIdx = findNearestEmptyTile(state.board, index);
        if (targetIdx === null) {
          events.push({ id: `ev-${nextIdRef.val++}`, type: 'error', tileIndex: index, text: 'Board Full!' });
          return { ...state, selectedTile: index, events, nextId: nextIdRef.val };
        }

        const board = state.board.slice();
        const drop = pickWeightedDrop(gen.drops, nextIdRef.val * 53 + state.stats.tapsCount * 17 + now);
        board[targetIdx] = makeBoardItem(nextIdRef.val++, drop.chain, drop.level, now, {
          spawnedAt: now,
        });

        const newCharges = curCharges - 1;
        board[index] = {
          ...item,
          charges: newCharges,
          nextRechargeAt: item.nextRechargeAt ?? now + gen.rechargeMs,
        };

        const wasFullEnergy = state.energy >= state.maxEnergy;
        const newEnergy = state.energy - gen.energyCost;
        const discovered = recordDiscovery(
          state.discovered,
          drop.chain,
          drop.level,
          events,
          nextIdRef,
          targetIdx,
        );

        events.push({ id: `ev-${nextIdRef.val++}`, type: 'pop', tileIndex: targetIdx });

        return {
          ...state,
          board,
          selectedTile: index,
          energy: newEnergy,
          lastEnergyTickAt: wasFullEnergy ? now : state.lastEnergyTickAt,
          discovered,
          stats: { ...state.stats, tapsCount: state.stats.tapsCount + 1 },
          events,
          nextId: nextIdRef.val,
        };
      }

      return { ...state, selectedTile: index };
    }

    case 'MOVE_OR_MERGE': {
      const { fromIndex, toIndex, now } = action;
      if (fromIndex === toIndex) return { ...state, selectedTile: toIndex };
      if (fromIndex < 0 || fromIndex >= BOARD_SIZE || toIndex < 0 || toIndex >= BOARD_SIZE) {
        return state;
      }

      const source = state.board[fromIndex];
      if (!source || source.locked || source.bubble) return state;

      const target = state.board[toIndex];
      const board = state.board.slice();
      const nextIdRef = { val: state.nextId };
      const events: GameEvent[] = [];

      // Move to empty tile
      if (!target) {
        board[toIndex] = source;
        board[fromIndex] = null;
        return {
          ...state,
          board,
          selectedTile: toIndex,
          events,
        };
      }

      // Cannot interact with bubbles via drag
      if (target.bubble) return state;

      // Merge matching items (including unlocking a cobwebbed target!)
      if (
        source.chain === target.chain &&
        source.level === target.level &&
        source.level < getMaxLevel(source.chain)
      ) {
        const newLevel = source.level + 1;
        const wasLocked = target.locked;
        const merged = makeBoardItem(nextIdRef.val++, source.chain, newLevel, now, {
          mergedAt: now,
        });

        board[fromIndex] = null;
        board[toIndex] = merged;

        let discovered = recordDiscovery(
          state.discovered,
          source.chain,
          newLevel,
          events,
          nextIdRef,
          toIndex,
        );

        events.push({
          id: `ev-${nextIdRef.val++}`,
          type: wasLocked ? 'unlock' : 'merge',
          tileIndex: toIndex,
          level: newLevel,
          text: wasLocked ? 'Unlocked!' : undefined,
        });

        // Spawn XP star on Lv 4+ merges
        if (newLevel >= 4 && CHAINS[source.chain].category !== 'currency') {
          const xpSpot = findNearestEmptyTile(board, toIndex);
          if (xpSpot !== null) {
            board[xpSpot] = makeBoardItem(nextIdRef.val++, 'xp', 1, now, { spawnedAt: now });
            discovered = recordDiscovery(discovered, 'xp', 1, events, nextIdRef, xpSpot);
          }
        }

        // Occasional Bonus Bubble on Lv 5+ food merges (1 in 4 deterministic-ish cadence)
        if (
          newLevel >= 5 &&
          CHAINS[source.chain].category === 'food' &&
          (state.stats.totalMerges + 1) % 4 === 0
        ) {
          const bubbleSpot = findNearestEmptyTile(board, toIndex);
          if (bubbleSpot !== null) {
            const gemCost = Math.min(25, newLevel * 2);
            board[bubbleSpot] = makeBoardItem(nextIdRef.val++, source.chain, newLevel, now, {
              spawnedAt: now,
              bubble: {
                expiresAt: now + BUBBLE_DURATION_MS,
                gemCost,
                coinFallback: Math.min(3, Math.max(1, newLevel - 3)),
              },
            });
            events.push({
              id: `ev-${nextIdRef.val++}`,
              type: 'bubble_spawn',
              tileIndex: bubbleSpot,
              text: 'Bonus Bubble!',
            });
          }
        }

        return {
          ...state,
          board,
          selectedTile: toIndex,
          discovered,
          stats: { ...state.stats, totalMerges: state.stats.totalMerges + 1 },
          events,
          nextId: nextIdRef.val,
        };
      }

      // Cannot swap with a locked tile
      if (target.locked) {
        events.push({ id: `ev-${nextIdRef.val++}`, type: 'error', tileIndex: toIndex, text: 'Match to unlock!' });
        return { ...state, events, nextId: nextIdRef.val };
      }

      // Swap two unlocked non-matching items
      board[toIndex] = source;
      board[fromIndex] = target;
      return {
        ...state,
        board,
        selectedTile: toIndex,
        events,
      };
    }

    case 'SELL_SELECTED': {
      if (state.selectedTile === null) return state;
      const item = state.board[state.selectedTile];
      if (!item || item.locked || item.bubble) return state;

      // Prevent selling the player's last active generator or auto-spawner of any chain
      if (isActiveGenerator(item.chain, item.level) || isAutoSpawner(item.chain, item.level)) {
        const sameChainActiveCount = [
          ...state.board.filter((x): x is BoardItem => x !== null && !x.locked && !x.bubble),
          ...state.storage,
        ].filter(
          (i) =>
            i.chain === item.chain &&
            (isActiveGenerator(i.chain, i.level) || isAutoSpawner(i.chain, i.level)),
        ).length;
        if (sameChainActiveCount <= 1) {
          return {
            ...state,
            events: [
              {
                id: `ev-${state.nextId}`,
                type: 'error',
                tileIndex: state.selectedTile,
                text: `Keep your last ${CHAINS[item.chain].name}!`,
              },
            ],
            nextId: state.nextId + 1,
          };
        }
      }

      const def = getItemDef(item.chain, item.level);
      const board = state.board.slice();
      board[state.selectedTile] = null;

      return {
        ...state,
        board,
        selectedTile: null,
        coins: state.coins + def.sellValue,
        lastSold: {
          tileIndex: state.selectedTile,
          item,
          coinsEarned: def.sellValue,
        },
        events: [
          {
            id: `ev-${state.nextId}`,
            type: 'coin',
            tileIndex: state.selectedTile,
            text: `+${def.sellValue} Coins`,
          },
        ],
        nextId: state.nextId + 1,
      };
    }

    case 'UNDO_SELL': {
      if (!state.lastSold) return state;
      const { tileIndex, item, coinsEarned } = state.lastSold;
      if (state.coins < coinsEarned) return state;

      const board = state.board.slice();
      const targetIdx = board[tileIndex] === null ? tileIndex : findNearestEmptyTile(board, tileIndex);
      if (targetIdx === null) return state;

      board[targetIdx] = item;
      return {
        ...state,
        board,
        selectedTile: targetIdx,
        coins: state.coins - coinsEarned,
        lastSold: null,
        events: [{ id: `ev-${state.nextId}`, type: 'pop', tileIndex: targetIdx, text: 'Restored!' }],
        nextId: state.nextId + 1,
      };
    }

    case 'POP_BUBBLE': {
      const { index, now } = action;
      const item = state.board[index];
      if (!item || !item.bubble) return state;
      if (state.gems < item.bubble.gemCost) {
        return {
          ...state,
          events: [{ id: `ev-${state.nextId}`, type: 'error', tileIndex: index, text: 'Need more Gems!' }],
          nextId: state.nextId + 1,
        };
      }
      const board = state.board.slice();
      board[index] = {
        ...item,
        bubble: undefined,
        mergedAt: now,
      };
      return {
        ...state,
        board,
        gems: state.gems - item.bubble.gemCost,
        events: [{ id: `ev-${state.nextId}`, type: 'unlock', tileIndex: index, text: 'Bubble Popped!' }],
        nextId: state.nextId + 1,
      };
    }

    case 'STORE_ITEM': {
      const { tileIndex } = action;
      const item = state.board[tileIndex];
      if (!item || item.locked || item.bubble) return state;
      if (state.storage.length >= state.storageCapacity) {
        return {
          ...state,
          events: [{ id: `ev-${state.nextId}`, type: 'error', tileIndex, text: 'Backpack Full!' }],
          nextId: state.nextId + 1,
        };
      }
      const board = state.board.slice();
      board[tileIndex] = null;
      return {
        ...state,
        board,
        storage: [...state.storage, item],
        selectedTile: null,
        events: [{ id: `ev-${state.nextId}`, type: 'pop', text: 'Stored in Backpack' }],
        nextId: state.nextId + 1,
      };
    }

    case 'RETRIEVE_ITEM': {
      const { storageIndex, now } = action;
      const item = state.storage[storageIndex];
      if (!item) return state;
      const targetIdx = findNearestEmptyTile(state.board, Math.floor(BOARD_SIZE / 2));
      if (targetIdx === null) {
        return {
          ...state,
          events: [{ id: `ev-${state.nextId}`, type: 'error', text: 'Board Full!' }],
          nextId: state.nextId + 1,
        };
      }
      const board = state.board.slice();
      board[targetIdx] = { ...item, spawnedAt: now };
      const storage = state.storage.filter((_, i) => i !== storageIndex);
      return {
        ...state,
        board,
        storage,
        selectedTile: targetIdx,
        events: [{ id: `ev-${state.nextId}`, type: 'pop', tileIndex: targetIdx }],
        nextId: state.nextId + 1,
      };
    }

    case 'BUY_STORAGE_SLOT': {
      const cost = getNextStorageSlotCost(state.storageCapacity);
      if (cost === null || state.coins < cost) {
        return {
          ...state,
          events: [{ id: `ev-${state.nextId}`, type: 'error', text: 'Need more Coins!' }],
          nextId: state.nextId + 1,
        };
      }
      return {
        ...state,
        coins: state.coins - cost,
        storageCapacity: state.storageCapacity + 1,
        events: [{ id: `ev-${state.nextId}`, type: 'unlock', text: 'Backpack +1 Slot!' }],
        nextId: state.nextId + 1,
      };
    }

    case 'FULFILL_ORDER': {
      const { orderId, now } = action;
      const orderIdx = state.orders.findIndex((o) => o.id === orderId);
      if (orderIdx === -1) return state;
      const order = state.orders[orderIdx];
      if (!canFulfillOrder(state.board, order)) return state;

      const board = state.board.slice();
      for (const req of order.requirements) {
        let remaining = req.count;
        for (let i = 0; i < board.length && remaining > 0; i++) {
          const item = board[i];
          if (item && !item.locked && !item.bubble && item.chain === req.chain && item.level === req.level) {
            board[i] = null;
            remaining -= 1;
          }
        }
      }

      const nextIdRef = { val: state.nextId };
      const events: GameEvent[] = [
        {
          id: `ev-${nextIdRef.val++}`,
          type: 'order',
          text: `+${order.reward.coins} Coins${order.reward.energy ? ` +${order.reward.energy} Energy` : ''}`,
        },
      ];

      const coins = state.coins + order.reward.coins;
      let energy = state.energy + (order.reward.energy ?? 0);
      const xpRes = applyXpGain(
        state.xp,
        state.playerLevel,
        state.gems,
        energy,
        state.maxEnergy,
        order.reward.xp,
        events,
        nextIdRef,
      );
      energy = xpRes.energy;

      const remainingOrders = state.orders.filter((_, i) => i !== orderIdx);
      const storage = state.storage.slice();
      let discovered = state.discovered;

      // Deliver optional bonusItem (Energy Bolts, Generator Parts, Coin stacks)
      if (order.reward.bonusItem) {
        const { chain, level } = order.reward.bonusItem;
        const bonus = makeBoardItem(nextIdRef.val++, chain, level, now, { spawnedAt: now });
        const emptyIdx = findNearestEmptyTile(board, Math.floor(BOARD_SIZE / 2));
        if (emptyIdx !== null) {
          board[emptyIdx] = bonus;
        } else {
          storage.push(bonus);
        }
        discovered = recordDiscovery(
          discovered,
          chain,
          level,
          events,
          nextIdRef,
          emptyIdx ?? undefined,
        );
      }

      const unlockedChains = getUnlockedFoodChains(board, storage);
      const hasHerb = hasActiveHerbSpawner(board, storage);
      const nextOrder = generateOrder(
        nextIdRef.val++,
        xpRes.playerLevel,
        unlockedChains,
        hasHerb,
        remainingOrders,
      );

      const orders = [...remainingOrders];
      orders.splice(orderIdx, 0, nextOrder);

      return {
        ...state,
        board,
        storage,
        selectedTile: null,
        coins,
        energy,
        xp: xpRes.xp,
        playerLevel: xpRes.playerLevel,
        gems: xpRes.gems,
        orders,
        discovered,
        lastSold: null,
        stats: {
          ...state.stats,
          ordersCompleted: state.stats.ordersCompleted + 1,
        },
        events,
        nextId: nextIdRef.val,
        lastTickAt: Math.max(state.lastTickAt, now),
      };
    }

    case 'COMPLETE_MILESTONE': {
      const { milestoneId, now } = action;
      if (state.completedMilestones.includes(milestoneId)) return state;
      const found = getMilestoneById(milestoneId);
      if (!found) return state;

      const { destination, milestone, index } = found;
      if (!isDestinationUnlocked(destination.id, state.completedMilestones)) return state;
      if (index > 0 && !state.completedMilestones.includes(destination.milestones[index - 1].id)) {
        return state;
      }
      if (state.coins < milestone.costCoins) {
        return {
          ...state,
          events: [{ id: `ev-${state.nextId}`, type: 'error', text: 'Need more Coins!' }],
          nextId: state.nextId + 1,
        };
      }

      const board = state.board.slice();
      const storage = state.storage.slice();
      const nextIdRef = { val: state.nextId };
      const events: GameEvent[] = [];
      let discovered = state.discovered;

      for (const spawn of milestone.reward.spawnItems ?? []) {
        const item = makeBoardItem(nextIdRef.val++, spawn.chain, spawn.level, now, {
          spawnedAt: now,
        });
        const emptyIdx = findNearestEmptyTile(board, Math.floor(BOARD_SIZE / 2));
        if (emptyIdx !== null) {
          board[emptyIdx] = item;
        } else {
          // Overflow safely into storage even if full so player never loses a milestone reward!
          storage.push(item);
        }
        discovered = recordDiscovery(
          discovered,
          spawn.chain,
          spawn.level,
          events,
          nextIdRef,
          emptyIdx ?? undefined,
        );
      }

      events.push({
        id: `ev-${nextIdRef.val++}`,
        type: 'unlock',
        text: `Unlocked: ${milestone.name}!`,
      });

      const completedMilestones = [...state.completedMilestones, milestoneId];
      let activeDestinationId = state.activeDestinationId;
      if (milestoneId === 'paris-4') activeDestinationId = 'tokyo';
      if (milestoneId === 'tokyo-4') activeDestinationId = 'oaxaca';

      return {
        ...state,
        board,
        storage,
        coins: state.coins - milestone.costCoins,
        gems: state.gems + (milestone.reward.gems ?? 0),
        energy: state.energy + (milestone.reward.energy ?? 0),
        completedMilestones,
        activeDestinationId,
        discovered,
        events,
        nextId: nextIdRef.val,
      };
    }

    case 'CLAIM_DISCOVERY': {
      const { key } = action;
      if (!state.discovered.includes(key) || state.claimedDiscoveries.includes(key)) {
        return state;
      }
      return {
        ...state,
        gems: state.gems + 2,
        claimedDiscoveries: [...state.claimedDiscoveries, key],
        events: [{ id: `ev-${state.nextId}`, type: 'coin', text: '+2 Gems!' }],
        nextId: state.nextId + 1,
      };
    }

    case 'BUY_ENERGY_REFILL': {
      if (state.gems < ENERGY_REFILL_GEM_COST) {
        return {
          ...state,
          events: [{ id: `ev-${state.nextId}`, type: 'error', text: 'Need 10 Gems!' }],
          nextId: state.nextId + 1,
        };
      }
      return {
        ...state,
        gems: state.gems - ENERGY_REFILL_GEM_COST,
        energy: state.energy + ENERGY_REFILL_AMOUNT,
        lastEnergyTickAt: action.now,
        events: [
          {
            id: `ev-${state.nextId}`,
            type: 'energy',
            text: `+${ENERGY_REFILL_AMOUNT} Energy!`,
          },
        ],
        nextId: state.nextId + 1,
      };
    }
  }
}

export { isActiveGenerator, isAutoSpawner, isCollectable };
