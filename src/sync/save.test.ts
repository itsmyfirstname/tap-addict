import { describe, expect, it } from 'vitest';
import { createInitialState, type GameState } from '../engine';
import { planStart, type ServerSave, type SyncMeta } from './save';

const game = (coins: number): GameState => ({ ...createInitialState(1000), coins });
const fresh = game(0);
const server = (rev: number, state: GameState | null, saveId: string | null = 'theirs'): ServerSave => ({ player: 'p1', rev, saveId, state });
const local = (coins: number, meta: Partial<SyncMeta> = {}) => ({ state: game(coins), meta: { rev: 3, dirty: false, pending: [], ...meta } });

describe('planStart', () => {
  it('starts fresh when there is nothing anywhere', () => {
    expect(planStart(server(0, null, null), null, null, fresh)).toMatchObject({ kind: 'start', state: fresh, meta: { rev: 0, dirty: false } });
  });
  it('loads the online save on a new device', () => {
    expect(planStart(server(4, game(9)), null, null, fresh)).toMatchObject({ kind: 'start', state: { coins: 9 }, meta: { rev: 4 } });
  });
  it('keeps unsent progress when nobody else has saved', () => {
    expect(planStart(server(3, game(9)), local(12, { dirty: true }), null, fresh)).toMatchObject({ kind: 'start', state: { coins: 12 }, meta: { rev: 3, dirty: true } });
  });
  it('takes the newer online save when this device has nothing new', () => {
    expect(planStart(server(5, game(9)), local(1), null, fresh)).toMatchObject({ kind: 'start', state: { coins: 9 }, meta: { rev: 5, dirty: false } });
  });
  it('asks when both have new progress', () => {
    expect(planStart(server(5, game(9)), local(12, { dirty: true }), null, fresh)).toMatchObject({ kind: 'conflict', here: { coins: 12 }, online: { coins: 9 }, rev: 5 });
  });
  it('recognises its own upload whose answer was lost', () => {
    expect(planStart(server(4, game(9), 'mine'), local(12, { dirty: true, pending: ['mine'] }), null, fresh)).toMatchObject({ kind: 'start', state: { coins: 12 }, meta: { rev: 4, dirty: true } });
  });
  it('re-uploads if the server has lost the save', () => {
    expect(planStart(server(0, null, null), local(12), null, fresh)).toMatchObject({ kind: 'start', state: { coins: 12 }, meta: { rev: 0, dirty: true } });
  });
  it('asks whose an old shared save is, and never discards an online one for it', () => {
    expect(planStart(server(0, null, null), null, game(7), fresh)).toMatchObject({ kind: 'claim', here: { coins: 7 } });
    expect(planStart(server(2, game(9)), null, game(7), fresh)).toMatchObject({ kind: 'conflict', here: { coins: 7 }, online: { coins: 9 } });
  });
});
