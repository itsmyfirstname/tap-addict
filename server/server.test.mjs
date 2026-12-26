import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { after, test } from 'node:test';
import { createApp } from './server.mjs';

const root = mkdtempSync(join(tmpdir(), 'tap-addict-'));
after(() => rmSync(root, { recursive: true }));
mkdirSync(join(root, 'dist/assets'), { recursive: true });
writeFileSync(join(root, 'dist/index.html'), '<p>game</p>');
writeFileSync(join(root, 'dist/assets/a.js'), 'secret()');

const ENV = { PIN_CODE: '1111', PIN_CODE_2: '2222', SESSION_SECRET: 'x'.repeat(32) };
let count = 0;
async function start(t, env = ENV, dbPath = join(root, `${count++}.db`)) {
  const server = createApp({ env, dbPath, staticDir: join(root, 'dist') });
  await new Promise((done) => server.listen(0, done));
  const stop = () => new Promise((done) => { server.close(done); server.closeAllConnections(); });
  t.after(() => server.listening && stop());
  const base = `http://localhost:${server.address().port}`;
  const call = (path, options = {}) => fetch(base + path, { redirect: 'manual', ...options });
  const login = async (pin) => {
    const res = await call('/login', { method: 'POST', body: new URLSearchParams({ pin }) });
    return { to: res.headers.get('location'), cookie: res.headers.get('set-cookie')?.split(';')[0] };
  };
  const get = async (cookie) => (await call('/api/save', { headers: { cookie } })).json();
  const put = (cookie, body) => call('/api/save', { method: 'PUT', headers: { cookie }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  return { call, login, get, put, stop, dbPath };
}
const save = (totalMerges) => ({ version: 1, board: [], stats: { totalMerges } });

test('nothing but the PIN page is served without a session', async (t) => {
  const { call, put } = await start(t);
  for (const path of ['/', '/assets/a.js', '/index.html', '/%2e%2e/server.mjs']) {
    const res = await call(path);
    assert.equal(res.status, 401);
    assert.doesNotMatch(await res.text(), /secret\(\)|<p>game/);
  }
  assert.equal((await call('/api/save')).status, 401);
  assert.equal((await put(`tap_session=${'a'.repeat(64)}`, { baseRev: 0, saveId: 'a', state: save(1) })).status, 401);
  assert.equal((await call('/healthz')).status, 200);
});

test('each PIN opens its own save', async (t) => {
  const { call, login, get, put } = await start(t);
  const one = (await login('1111')).cookie;
  const two = (await login('2222')).cookie;
  assert.equal(await (await call('/', { headers: { cookie: one } })).text(), '<p>game</p>');
  assert.equal((await put(one, { baseRev: 0, saveId: 'a', state: save(5) })).status, 200);
  assert.deepEqual(await get(two), { player: 'p2', rev: 0, saveId: null, state: null });
  assert.equal((await put(two, { baseRev: 0, saveId: 'b', state: save(9) })).status, 200);
  assert.equal((await get(one)).state.stats.totalMerges, 5);
  assert.equal((await get(two)).state.stats.totalMerges, 9);
});

test('a stale save is refused and returns the newer one', async (t) => {
  const { login, get, put } = await start(t);
  const { cookie } = await login('1111');
  await put(cookie, { baseRev: 0, saveId: 'a', state: save(5) });
  const res = await put(cookie, { baseRev: 0, saveId: 'b', state: save(1) });
  assert.equal(res.status, 409);
  assert.deepEqual(await res.json(), { player: 'p1', rev: 1, saveId: 'a', state: save(5) });
  assert.equal((await get(cookie)).rev, 1);
});

test('saves survive a restart, and lost progress is backed up', async (t) => {
  const first = await start(t);
  const { cookie } = await first.login('1111');
  await first.put(cookie, { baseRev: 0, saveId: 'a', state: save(5) });
  await first.put(cookie, { baseRev: 1, saveId: 'b', state: save(6) });
  await first.put(cookie, { baseRev: 2, saveId: 'c', state: save(0) });
  await first.stop();
  const second = await start(t, ENV, first.dbPath);
  assert.equal((await second.get(cookie)).rev, 3);
  await second.stop();
  const db = new DatabaseSync(first.dbPath);
  const states = db.prepare('SELECT state FROM backups ORDER BY id').all().map((row) => JSON.parse(row.state).stats.totalMerges);
  db.close();
  assert.deepEqual(states, [5, 6]);
});

test('malformed and oversized saves are refused', async (t) => {
  const { login, get, put } = await start(t);
  const { cookie } = await login('1111');
  for (const body of ['nope', 'null', '{}', { baseRev: 0, saveId: 'a', state: null }, { baseRev: -1, saveId: 'a', state: save(1) }]) {
    assert.equal((await put(cookie, body)).status, 400);
  }
  assert.equal((await put(cookie, 'x'.repeat(300_000))).status, 413);
  assert.equal((await get(cookie)).rev, 0);
});

test('PIN guesses run out while signed-in players carry on', async (t) => {
  const { call, login } = await start(t);
  const { cookie } = await login('1111');
  const results = [];
  for (let i = 0; i < 6; i++) results.push((await login('9999')).to);
  assert.deepEqual(results, [...Array(5).fill('/?login=wrong'), '/?login=wait']);
  assert.equal((await call('/', { headers: { cookie } })).status, 200);
});

test('bad setup stays locked', async (t) => {
  for (const env of [{}, { PIN_CODE: '1111', SESSION_SECRET: 'short' }, { PIN_CODE: 'abcd', SESSION_SECRET: ENV.SESSION_SECRET }]) {
    const { login } = await start(t, env);
    assert.equal((await login('1111')).to, '/?login=unavailable');
  }
  const same = await start(t, { ...ENV, PIN_CODE_2: '1111' });
  const { cookie } = await same.login('1111');
  assert.equal((await same.get(cookie)).player, 'p1');
});
