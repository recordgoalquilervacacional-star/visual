import crypto from 'node:crypto';
import { db } from './db.js';

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 h
const COOKIE = 'bo_session';
const sessions = new Map(); // token -> { userId, expires }

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password, stored) {
  const [scheme, salt, hash] = String(stored || '').split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return expected.length === candidate.length && crypto.timingSafeEqual(candidate, expected);
}

export function publicUser(u) {
  return { id: u.id, email: u.email, role: u.role, status: u.status, createdAt: u.createdAt };
}

function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

export function createSession(res, user, secure) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { userId: user.id, expires: Date.now() + SESSION_TTL_MS });
  res.setHeader('Set-Cookie',
    `${COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_MS / 1000}${secure ? '; Secure' : ''}`);
}

export function destroySession(req, res) {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (token) sessions.delete(token);
  res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
}

export function destroyUserSessions(userId) {
  for (const [token, s] of sessions) if (s.userId === userId) sessions.delete(token);
}

// Adjunta req.user si hay sesión válida y el usuario sigue activo.
export function sessionMiddleware(req, _res, next) {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  const s = token && sessions.get(token);
  if (s) {
    const user = db().users.find((u) => u.id === s.userId);
    if (s.expires > Date.now() && user && user.status === 'active') {
      req.user = user;
      s.expires = Date.now() + SESSION_TTL_MS;
    } else {
      sessions.delete(token);
    }
  }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Tu sesión ha caducado. Inicia sesión de nuevo.' });
  next();
}

export function requireRole(roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Tu sesión ha caducado. Inicia sesión de nuevo.' });
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Tu perfil no tiene acceso a esta sección.' });
    next();
  };
}
