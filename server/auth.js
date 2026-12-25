// PIN gate, run inside nginx by njs. PIN_CODE and SESSION_SECRET come from the environment (Fly secrets).
import crypto from 'crypto';

const COOKIE = 'tap_session';
const ONE_YEAR = 31536000;

function hmac(text) {
  return crypto.createHmac('sha256', process.env.SESSION_SECRET).update(text).digest('hex');
}

// Without a proper PIN and secret the site stays locked instead of falling open.
function configured() {
  return /^\d{4,12}$/.test(process.env.PIN_CODE || '') && (process.env.SESSION_SECRET || '').length >= 32;
}

// Includes the PIN, so changing it signs everyone out.
function sessionToken() {
  return hmac(`session:${process.env.PIN_CODE}`);
}

// Comparing digests keeps timing independent of how much of the value matched.
function matches(a, b) {
  return hmac(`compare:${a}`) === hmac(`compare:${b}`);
}

function check(r) {
  const cookie = r.variables[`cookie_${COOKIE}`] || '';
  r.return(configured() && matches(cookie, sessionToken()) ? 204 : 401);
}

function login(r) {
  if (r.method !== 'POST') {
    r.return(303, '/');
    return;
  }
  if (!configured()) {
    r.return(303, '/?login=unavailable');
    return;
  }
  const match = /(?:^|&)pin=(\d{1,12})(?:&|$)/.exec(r.requestText || '');
  if (!match || !matches(match[1], process.env.PIN_CODE)) {
    r.return(303, '/?login=wrong');
    return;
  }
  r.headersOut['Set-Cookie'] = [
    `${COOKIE}=${sessionToken()}; Path=/; Max-Age=${ONE_YEAR}; HttpOnly; Secure; SameSite=Lax`,
  ];
  r.return(303, '/');
}

export default { check, login };
