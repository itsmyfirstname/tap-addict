import { describe, expect, it } from 'vitest';
import { findCelebrations } from './celebrations';
import { createInitialState, gameReducer, type GameState } from './engine';

const now = 1_000_000;
const base = createInitialState(now);
const complete = (state: GameState, milestoneId: string) => gameReducer(state, { type: 'COMPLETE_MILESTONE', milestoneId, now });

describe('findCelebrations', () => {
  it('stays quiet during ordinary play', () => {
    expect(findCelebrations(base, base)).toEqual([]);
    const tapped = gameReducer(base, { type: 'TAP_TILE', index: 31, now });
    expect(findCelebrations(base, tapped)).toEqual([]);
  });

  it('celebrates a travel project, and unlocking a city more grandly', () => {
    const rich = { ...base, coins: 5000 };
    const one = complete(rich, 'paris-1');
    expect(findCelebrations(rich, one)).toMatchObject([{ size: 'medium', title: 'Warm the Brick Oven' }]);
    const three = complete(complete(one, 'paris-2'), 'paris-3');
    expect(findCelebrations(three, complete(three, 'paris-4'))).toMatchObject([{ size: 'grand', title: 'Welcome to Tokyo Alley!' }]);
  });

  it('gives finishing the last stop its own finale', () => {
    const done = { ...base, completedMilestones: ['oaxaca-4'] };
    expect(findCelebrations(base, done)).toMatchObject([{ size: 'grand', title: 'World Fiesta!' }]);
  });

  it('celebrates the first max-level dish but not max-level currency', () => {
    const found = { ...base, discovered: [...base.discovered, 'bakery:10', 'coin:5', 'bakery:9'] };
    expect(findCelebrations(base, found)).toMatchObject([{ size: 'medium', title: 'Patisserie Tower!' }]);
  });

  it('celebrates order counts only when they are reached', () => {
    const at = (n: number) => ({ ...base, stats: { ...base.stats, ordersCompleted: n } });
    expect(findCelebrations(at(9), at(10))).toHaveLength(1);
    expect(findCelebrations(at(10), at(10))).toHaveLength(0);
    expect(findCelebrations(at(10), at(11))).toHaveLength(0);
    expect(findCelebrations(at(199), at(200))).toHaveLength(1);
  });

  it('puts the biggest celebration first', () => {
    const next = { ...base, playerLevel: 2, completedMilestones: ['paris-4'] };
    expect(findCelebrations(base, next).map((c) => c.size)).toEqual(['grand', 'small']);
  });
});
