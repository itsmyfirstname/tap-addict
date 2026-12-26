// Serves the game, the PIN gate and each player's save. No npm dependencies.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { chownSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, relative } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const HERE = dirname(fileURLToPath(import.meta.url));
const COOKIE = 'tap_session';
const ONE_YEAR = 31536000;
const MAX_SAVE_BYTES = 256 * 1024;
const BACKUP_EVERY_MS = 3600_000;
const BACKUPS_KEPT = 50;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
};

/** Players with a usable PIN. Without a proper secret there are none, so the site stays locked. */
export function readPlayers(env) {
  if ((env.SESSION_SECRET ?? '').length < 32) return [];
  const players = [];
  for (const [id, name] of [['p1', 'PIN_CODE'], ['p2', 'PIN_CODE_2']]) {
    const pin = env[name] ?? '';
    if (!pin) continue;
    if (!/^\d{4,12}$/.test(pin)) console.error(`${name} must be 4 to 12 digits; that player can't sign in.`);
    else if (players.some((p) => p.pin === pin)) console.error(`${name} is the same as another PIN; that player can't sign in.`);
    else players.push({ id, pin });
  }
  return players;
}

function openDatabase(path) {
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS saves (
      player TEXT PRIMARY KEY, rev INTEGER NOT NULL, save_id TEXT NOT NULL, state TEXT NOT NULL, updated_at INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS backups (
      id INTEGER PRIMARY KEY, player TEXT NOT NULL, rev INTEGER NOT NULL, state TEXT NOT NULL, created_at INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS backups_by_player ON backups (player, id);
  `);
  const select = db.prepare('SELECT rev, save_id, state FROM saves WHERE player = ?');
  const upsert = db.prepare(`
    INSERT INTO saves (player, rev, save_id, state, updated_at) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT (player) DO UPDATE SET rev = excluded.rev, save_id = excluded.save_id, state = excluded.state, updated_at = excluded.updated_at
  `);
  const lastBackup = db.prepare('SELECT max(created_at) AS at FROM backups WHERE player = ?');
  const addBackup = db.prepare('INSERT INTO backups (player, rev, state, created_at) VALUES (?, ?, ?, ?)');
  const prune = db.prepare(`
    DELETE FROM backups WHERE player = ?1 AND id NOT IN (SELECT id FROM backups WHERE player = ?1 ORDER BY id DESC LIMIT ${BACKUPS_KEPT})
  `);

  const read = (player) => {
    const row = select.get(player);
    return row ? { rev: row.rev, saveId: row.save_id, state: JSON.parse(row.state) } : { rev: 0, saveId: null, state: null };
  };

  return {
    read,
    /** Returns the new revision, or null if someone saved since `baseRev`. */
    write(player, { baseRev, saveId, state }, now = Date.now()) {
      const current = read(player);
      if (current.rev !== baseRev) return null;
      const merges = (s) => s?.stats?.totalMerges ?? 0;
      db.exec('BEGIN IMMEDIATE');
      try {
        // Keep an hourly copy, and always one before progress goes backwards (a restart or an older save).
        if (current.state && (now - (lastBackup.get(player).at ?? 0) >= BACKUP_EVERY_MS || merges(state) < merges(current.state))) {
          addBackup.run(player, current.rev, JSON.stringify(current.state), now);
          prune.run(player);
        }
        upsert.run(player, baseRev + 1, saveId, JSON.stringify(state), now);
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
      return baseRev + 1;
    },
    close: () => db.close(),
  };
}

function loadStatic(dir) {
  const files = new Map();
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const path = join(entry.parentPath, entry.name);
    const body = readFileSync(path);
    const type = TYPES[extname(path)] ?? 'application/octet-stream';
    files.set(`/${relative(dir, path)}`, { body, type, gzip: /text|json|svg/.test(type) ? gzipSync(body) : null });
  }
  return files;
}

async function readBody(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function parseSave(raw) {
  try {
    const { baseRev, saveId, state } = JSON.parse(raw);
    const ok =
      Number.isInteger(baseRev) && baseRev >= 0 &&
      typeof saveId === 'string' && saveId.length > 0 && saveId.length <= 64 &&
      state !== null && typeof state === 'object' && Number.isInteger(state.version) && Array.isArray(state.board);
    return ok ? { baseRev, saveId, state } : null;
  } catch {
    return null;
  }
}

export function createApp({ env, dbPath, staticDir }) {
  const players = readPlayers(env);
  const db = openDatabase(dbPath);
  const files = loadStatic(staticDir);
  const loginPage = readFileSync(join(HERE, '_login.html'));

  const hmac = (text) => createHmac('sha256', env.SESSION_SECRET ?? '').update(text).digest();
  // Comparing digests keeps timing independent of how much of the value matched.
  const matches = (a, b) => timingSafeEqual(hmac(`compare:${a}`), hmac(`compare:${b}`));
  // Includes the PIN, so changing one signs that player out everywhere.
  const token = ({ id, pin }) => hmac(`session:v2:${id}:${pin}`).toString('hex');
  const sessionPlayer = (req) => {
    const cookie = new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{64})(?:;|$)`).exec(req.headers.cookie ?? '')?.[1];
    return cookie ? players.find((p) => matches(cookie, token(p))) : undefined;
  };

  // One shared budget for all PIN attempts, so guessing from many addresses doesn't help:
  // 6 tries at once, then one more every 6 seconds. Signed-in players never hit it.
  let tries = 6;
  let refilledAt = Date.now();
  const takeTry = () => {
    const now = Date.now();
    tries = Math.min(6, tries + (now - refilledAt) / 6000);
    refilledAt = now;
    if (tries < 1) return false;
    tries -= 1;
    return true;
  };

  async function handle(req, res) {
    const path = new URL(req.url, 'http://localhost').pathname;
    const reading = req.method === 'GET' || req.method === 'HEAD';
    const send = (status, headers, body) => {
      res.writeHead(status, { 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Cache-Control': 'no-store', ...headers });
      res.end(req.method === 'HEAD' ? undefined : body);
    };
    const json = (status, value) => send(status, { 'Content-Type': 'application/json' }, JSON.stringify(value));
    const redirect = (to, headers = {}) => send(303, { Location: to, ...headers });
    const cookie = (value, age) => ({ 'Set-Cookie': `${COOKIE}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax` });

    if (path === '/healthz') return send(200, { 'Content-Type': 'text/plain' }, 'ok\n');

    if (path === '/login') {
      if (req.method !== 'POST') return redirect('/');
      if (!takeTry()) return redirect('/?login=wait');
      if (players.length === 0) return redirect('/?login=unavailable');
      const pin = new URLSearchParams((await readBody(req, 1024)) ?? '').get('pin') ?? '';
      const player = players.filter((p) => matches(pin, p.pin))[0];
      return player ? redirect('/', cookie(token(player), ONE_YEAR)) : redirect('/?login=wrong');
    }

    if (path === '/logout') return req.method === 'POST' ? redirect('/', cookie('', 0)) : redirect('/');

    const player = sessionPlayer(req);

    if (path === '/api/save') {
      if (!player) return json(401, { error: 'signed out' });
      if (reading) return json(200, { player: player.id, ...db.read(player.id) });
      if (req.method !== 'PUT') return json(405, { error: 'method not allowed' });
      const raw = await readBody(req, MAX_SAVE_BYTES);
      if (raw === null) return json(413, { error: 'save too large' });
      const save = parseSave(raw);
      if (!save) return json(400, { error: 'not a save' });
      const rev = db.write(player.id, save);
      return rev === null ? json(409, { player: player.id, ...db.read(player.id) }) : json(200, { rev });
    }

    // Everything else, scripts included, needs a session.
    if (!player) return send(401, { 'Content-Type': TYPES['.html'] }, loginPage);
    if (!reading) return send(405, {}, '');

    // Vite fingerprints /assets, so browsers can keep it; "private" keeps it out of shared caches.
    // index.html must revalidate so players pick up new deploys.
    const isAsset = path.startsWith('/assets/');
    const file = files.get(path) ?? (isAsset ? undefined : files.get('/index.html'));
    if (!file) return send(404, { 'Content-Type': 'text/plain' }, 'Not found\n');
    const zipped = file.gzip && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
    send(
      200,
      {
        'Content-Type': file.type,
        'Cache-Control': isAsset ? `private, max-age=${ONE_YEAR}, immutable` : 'private, no-cache',
        Vary: 'Accept-Encoding',
        ...(zipped && { 'Content-Encoding': 'gzip' }),
      },
      zipped ? file.gzip : file.body,
    );
  }

  const server = createServer((req, res) => {
    handle(req, res).catch((error) => {
      console.error(error);
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
  });
  server.on('close', () => db.close());
  return server;
}

/** Fly mounts the volume as root. Hand it to the unprivileged user, then become that user. */
function dropRoot(dataDir) {
  if (process.getuid?.() !== 0) return;
  const NODE_USER = 1000;
  chownSync(dataDir, NODE_USER, NODE_USER);
  for (const name of readdirSync(dataDir)) if (name.startsWith('tap-addict.db')) chownSync(join(dataDir, name), NODE_USER, NODE_USER);
  process.setgroups([]);
  process.setgid(NODE_USER);
  process.setuid(NODE_USER);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dataDir = process.env.DATA_DIR ?? '/data';
  mkdirSync(dataDir, { recursive: true });
  dropRoot(dataDir);
  const server = createApp({
    env: process.env,
    dbPath: join(dataDir, 'tap-addict.db'),
    staticDir: process.env.STATIC_DIR ?? join(HERE, '../dist'),
  });
  server.listen(Number(process.env.PORT ?? 8080), () => console.log('Tap Addict is listening'));
  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.on(signal, () => {
      server.close(() => process.exit(0));
      server.closeIdleConnections();
      setTimeout(() => process.exit(0), 3000).unref();
    });
  }
}
