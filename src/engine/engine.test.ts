import { describe, expect, it } from 'vitest';
import {
  BOARD_SIZE,
  ENERGY_REGEN_MS,
  canFulfillOrder,
  createInitialState,
  deserializeState,
  findMergeHint,
  gameReducer,
  getItemDef,
  serializeState,
} from './index';

describe('Tap Addict Game Engine', () => {
  it('initializes a 7x9 board with starter pantry, mergeable flour, and cobwebs', () => {
    const now = 1_000_000;
    const state = createInitialState(now);
    expect(state.board).toHaveLength(BOARD_SIZE);
    expect(state.energy).toBe(100);
    expect(state.orders).toHaveLength(3);

    const lockedCount = state.board.filter((i) => i?.locked).length;
    expect(lockedCount).toBeGreaterThanOrEqual(15);

    const hint = findMergeHint(state.board);
    expect(hint).not.toBeNull();
  });

  it('tapping an active generator spawns an item, consumes 1 energy and 1 charge', () => {
    const now = 1_000_000;
    const state = createInitialState(now);
    const pantryIdx = state.board.findIndex((i) => i?.chain === 'pantry' && i.level === 3);
    expect(pantryIdx).toBeGreaterThanOrEqual(0);

    const beforeCount = state.board.filter(Boolean).length;
    const next = gameReducer(state, { type: 'TAP_TILE', index: pantryIdx, now: now + 100 });
    const afterCount = next.board.filter(Boolean).length;

    expect(afterCount).toBe(beforeCount + 1);
    expect(next.energy).toBe(99);
    expect(next.board[pantryIdx]?.charges).toBe(
      (getItemDef('pantry', 3).generator?.maxCharges ?? 0) - 1,
    );
  });

  it('merges two matching items into the next level and unlocks cobwebbed matches', () => {
    const now = 1_000_000;
    const state = createInitialState(now);
    const flourIndices = state.board
      .map((item, idx) => (item && !item.locked && item.chain === 'bakery' && item.level === 1 ? idx : -1))
      .filter((idx) => idx !== -1);
    expect(flourIndices.length).toBe(2);

    const merged = gameReducer(state, {
      type: 'MOVE_OR_MERGE',
      fromIndex: flourIndices[0],
      toIndex: flourIndices[1],
      now: now + 200,
    });
    expect(merged.board[flourIndices[0]]).toBeNull();
    expect(merged.board[flourIndices[1]]?.chain).toBe('bakery');
    expect(merged.board[flourIndices[1]]?.level).toBe(2);
    expect(merged.stats.totalMerges).toBe(1);

    // Now merge that Lv 2 bakery onto a cobwebbed Lv 2 bakery!
    const lockedLv2 = merged.board.findIndex(
      (i) => i && i.locked && i.chain === 'bakery' && i.level === 2,
    );
    expect(lockedLv2).toBeGreaterThanOrEqual(0);

    const unlocked = gameReducer(merged, {
      type: 'MOVE_OR_MERGE',
      fromIndex: flourIndices[1],
      toIndex: lockedLv2,
      now: now + 300,
    });
    expect(unlocked.board[lockedLv2]?.locked).toBe(false);
    expect(unlocked.board[lockedLv2]?.level).toBe(3);
  });

  it('swaps two non-matching unlocked items cleanly', () => {
    const now = 1_000_000;
    const state = createInitialState(now);
    const flourIdx = state.board.findIndex((i) => i && !i.locked && i.chain === 'bakery' && i.level === 1);
    const coinIdx = state.board.findIndex((i) => i && !i.locked && i.chain === 'coin');

    const swapped = gameReducer(state, {
      type: 'MOVE_OR_MERGE',
      fromIndex: flourIdx,
      toIndex: coinIdx,
      now: now + 100,
    });
    expect(swapped.board[coinIdx]?.chain).toBe('bakery');
    expect(swapped.board[flourIdx]?.chain).toBe('coin');
  });

  it('supports selling an item and 1-step undo', () => {
    const now = 1_000_000;
    let state = createInitialState(now);
    const flourIdx = state.board.findIndex((i) => i && !i.locked && i.chain === 'bakery' && i.level === 1);
    state = gameReducer(state, { type: 'SELECT_TILE', index: flourIdx });
    const coinsBefore = state.coins;

    const sold = gameReducer(state, { type: 'SELL_SELECTED', now: now + 100 });
    expect(sold.board[flourIdx]).toBeNull();
    expect(sold.coins).toBe(coinsBefore + 1);
    expect(sold.lastSold).not.toBeNull();

    const restored = gameReducer(sold, { type: 'UNDO_SELL' });
    expect(restored.board[flourIdx]?.chain).toBe('bakery');
    expect(restored.coins).toBe(coinsBefore);
    expect(restored.lastSold).toBeNull();
  });

  it('fulfills orders, grants coins/XP, and replaces the fulfilled order', () => {
    const now = 1_000_000;
    let state = createInitialState(now);
    const order = state.orders[0]; // requires bakery Lv 3
    expect(canFulfillOrder(state.board, order)).toBe(false);

    // Place a bakery Lv 3 on an empty tile
    const emptyIdx = state.board.findIndex((i) => i === null);
    const board = state.board.slice();
    board[emptyIdx] = { id: 'test-croissant', chain: 'bakery', level: 3, locked: false };
    state = { ...state, board };
    expect(canFulfillOrder(state.board, order)).toBe(true);

    const coinsBefore = state.coins;
    const after = gameReducer(state, {
      type: 'FULFILL_ORDER',
      orderId: order.id,
      now: now + 500,
    });
    expect(after.board[emptyIdx]).toBeNull();
    expect(after.coins).toBe(coinsBefore + order.reward.coins);
    expect(after.stats.ordersCompleted).toBe(1);
    expect(after.orders[0].id).not.toBe(order.id);
    // Starter order 1 awards a bonusItem (pantry Lv 1)
    expect(
      [...after.board.filter(Boolean), ...after.storage].some(
        (i) => i && !i.locked && i.chain === 'pantry' && i.level === 1,
      ),
    ).toBe(true);
  });

  it('guards against selling the last active generator of any chain', () => {
    const now = 1_000_000;
    let state = createInitialState(now);
    const emptyIdx = state.board.findIndex((i) => i === null);
    const board = state.board.slice();
    board[emptyIdx] = { id: 'ramen-only', chain: 'ramen', level: 3, locked: false, charges: 10 };
    state = { ...state, board, selectedTile: emptyIdx };

    const after = gameReducer(state, { type: 'SELL_SELECTED', now: now + 100 });
    expect(after.board[emptyIdx]?.chain).toBe('ramen');
    expect(after.events.some((e) => e.type === 'error')).toBe(true);
  });

  it('rejects malformed saves in deserializeState', () => {
    const now = 1_000_000;
    const valid = JSON.parse(serializeState(createInitialState(now)));

    expect(deserializeState(JSON.stringify({ ...valid, storage: null }), now)).toBeNull();
    expect(deserializeState(JSON.stringify({ ...valid, orders: 'bad' }), now)).toBeNull();
    expect(
      deserializeState(
        JSON.stringify({
          ...valid,
          storage: [{ id: 'x', chain: 'nonexistent', level: 1, locked: false }],
        }),
        now,
      ),
    ).toBeNull();
    expect(
      deserializeState(
        JSON.stringify({
          ...valid,
          storage: [{ id: 'x', chain: 'bakery', level: 99, locked: false }],
        }),
        now,
      ),
    ).toBeNull();
    expect(deserializeState(JSON.stringify({ ...valid, coins: -5 }), now)).toBeNull();
    expect(deserializeState(JSON.stringify({ ...valid, lastSold: 5 }), now)).toBeNull();
    expect(
      deserializeState(
        JSON.stringify({
          ...valid,
          lastSold: {
            tileIndex: 0,
            coinsEarned: 5,
            item: { id: 'bad', chain: 'nope', level: 1, locked: false },
          },
        }),
        now,
      ),
    ).toBeNull();
  });

  it('regenerates energy, recharges generators, and triggers auto-spawners on offline TICK', () => {
    const now = 1_000_000;
    let state = createInitialState(now);
    // Spend 10 energy
    state = { ...state, energy: 90, lastEnergyTickAt: now };
    // Put a Lv 2 windowbox auto-spawner in center
    const emptyIdx = state.board.findIndex((i) => i === null);
    const board = state.board.slice();
    board[emptyIdx] = {
      id: 'wb-1',
      chain: 'windowbox',
      level: 2,
      locked: false,
      nextAutoSpawnAt: now + 18_000,
    };
    state = { ...state, board };

    // Fast-forward 3 minutes via serialize + deserialize offline catch-up
    const raw = serializeState(state);
    const hydrated = deserializeState(raw, now + ENERGY_REGEN_MS * 6);
    expect(hydrated).not.toBeNull();
    expect(hydrated!.energy).toBe(96);
    const herbs = hydrated!.board.filter((i) => i?.chain === 'herb');
    expect(herbs.length).toBeGreaterThan(0);
  });

  it('completes destination milestones and unlocks Tokyo after Paris-4', () => {
    const now = 1_000_000;
    let state = createInitialState(now);
    state = { ...state, coins: 1000 };

    state = gameReducer(state, { type: 'COMPLETE_MILESTONE', milestoneId: 'paris-1', now });
    state = gameReducer(state, { type: 'COMPLETE_MILESTONE', milestoneId: 'paris-2', now });
    state = gameReducer(state, { type: 'COMPLETE_MILESTONE', milestoneId: 'paris-3', now });
    state = gameReducer(state, { type: 'COMPLETE_MILESTONE', milestoneId: 'paris-4', now });

    expect(state.completedMilestones).toContain('paris-4');
    expect(state.activeDestinationId).toBe('tokyo');
    expect(
      [...state.board.filter(Boolean), ...state.storage].some((i) => i?.chain === 'ramen'),
    ).toBe(true);
  });
});
