import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { db, load, save, UPLOAD_DIR } from './db.js';
import {
  createSession, destroySession, destroyUserSessions, hashPassword, publicUser,
  requireAuth, requireRole, sessionMiddleware, verifyPassword,
} from './auth.js';
import { ACCESS, LANGS, PAGES, ROLES, STATUSES, mergeWithDefaults, pageFields } from '../shared/schema.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT) || 3000;
const SECURE_COOKIES = process.env.NODE_ENV === 'production';

load();
seedAdmin();

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));
app.use(sessionMiddleware);

const ROLE_IDS = ROLES.map((r) => r.id);
const STATUS_IDS = STATUSES.map((s) => s.id);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_TEXT = 5000;

// ------------------------------------------------------------------ Auth
const loginAttempts = new Map(); // ip -> { count, until }

app.post('/api/auth/login', (req, res) => {
  const ip = req.ip;
  const a = loginAttempts.get(ip);
  if (a && a.count >= 5 && a.until > Date.now()) {
    return res.status(429).json({ error: 'Demasiados intentos. Espera un minuto y vuelve a intentarlo.' });
  }
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const user = db().users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.password)) {
    const n = a && a.until > Date.now() ? a.count + 1 : 1;
    loginAttempts.set(ip, { count: n, until: Date.now() + 60_000 });
    return res.status(401).json({ error: 'El email o la contraseña no coinciden. Revísalos e inténtalo de nuevo.' });
  }
  if (user.status !== 'active') {
    return res.status(403).json({ error: 'Este usuario está desactivado. Pide a un administrador que lo active.' });
  }
  loginAttempts.delete(ip);
  createSession(res, user, SECURE_COOKIES);
  res.json({ user: publicUser(user) });
});

app.post('/api/auth/logout', (req, res) => {
  destroySession(req, res);
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

// ------------------------------------------------------------------ Usuarios
const usersAccess = requireRole(ACCESS.users);

app.get('/api/users', usersAccess, (req, res) => {
  const { id, email, status, role } = req.query;
  let list = db().users;
  if (id) list = list.filter((u) => String(u.id) === String(id).trim());
  if (email) list = list.filter((u) => u.email.includes(String(email).trim().toLowerCase()));
  if (status) list = list.filter((u) => u.status === status);
  if (role) list = list.filter((u) => u.role === role);
  res.json({ users: list.map(publicUser) });
});

app.get('/api/users/:id', usersAccess, (req, res) => {
  const user = findUser(req.params.id);
  if (!user) return res.status(404).json({ error: 'No encontramos ese usuario. Puede que se haya borrado.' });
  res.json({ user: publicUser(user) });
});

app.post('/api/users', usersAccess, (req, res) => {
  const data = validateUser(req.body, null, req.user);
  if (data.error) return res.status(400).json(data);
  const user = {
    id: db().nextUserId++,
    email: data.email,
    password: hashPassword(data.password),
    role: data.role,
    status: data.status,
    createdAt: new Date().toISOString(),
  };
  db().users.push(user);
  save();
  res.status(201).json({ user: publicUser(user) });
});

app.put('/api/users/:id', usersAccess, (req, res) => {
  const user = findUser(req.params.id);
  if (!user) return res.status(404).json({ error: 'No encontramos ese usuario. Puede que se haya borrado.' });
  const data = validateUser(req.body, user, req.user);
  if (data.error) return res.status(400).json(data);
  user.email = data.email;
  user.role = data.role;
  user.status = data.status;
  if (data.password) user.password = hashPassword(data.password);
  if (user.status !== 'active' || data.password) destroyUserSessions(user.id);
  save();
  res.json({ user: publicUser(user) });
});

app.delete('/api/users/:id', usersAccess, (req, res) => {
  const user = findUser(req.params.id);
  if (!user) return res.status(404).json({ error: 'No encontramos ese usuario. Puede que ya se haya borrado.' });
  if (user.id === req.user.id) return res.status(400).json({ error: 'No puedes borrar tu propio usuario.' });
  if (user.status !== 'inactive') return res.status(400).json({ error: 'Desactiva el usuario antes de borrarlo.' });
  if (user.role === 'superadmin' && req.user.role !== 'superadmin') {
    return res.status(403).json({ error: 'Solo un Superadmin puede borrar a otro Superadmin.' });
  }
  db().users = db().users.filter((u) => u.id !== user.id);
  destroyUserSessions(user.id);
  save();
  res.json({ ok: true });
});

function findUser(id) {
  return db().users.find((u) => String(u.id) === String(id));
}

function validateUser(body = {}, existing, actor) {
  const fields = {};
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const role = String(body.role || '');
  const status = String(body.status || '');

  if (!EMAIL_RE.test(email)) fields.email = 'Escribe un email válido, por ejemplo nombre@recordrentacar.com.';
  else if (db().users.some((u) => u.email === email && u.id !== existing?.id)) fields.email = 'Ya existe un usuario con este email.';
  if (!existing && password.length < 8) fields.password = 'La contraseña necesita al menos 8 caracteres.';
  if (existing && password && password.length < 8) fields.password = 'La contraseña necesita al menos 8 caracteres, o déjala vacía para no cambiarla.';
  if (!ROLE_IDS.includes(role)) fields.role = 'Elige un permiso de la lista.';
  if (!STATUS_IDS.includes(status)) fields.status = 'Elige un estado de la lista.';

  const touchesSuperadmin = role === 'superadmin' || existing?.role === 'superadmin';
  if (touchesSuperadmin && actor.role !== 'superadmin') fields.role = 'Solo un Superadmin puede gestionar usuarios Superadmin.';
  if (existing && existing.id === actor.id) {
    if (status !== 'active') fields.status = 'No puedes desactivar tu propio usuario.';
    if (role !== existing.role) fields.role = 'No puedes cambiar tus propios permisos.';
  }

  if (Object.keys(fields).length) return { error: 'Revisa los campos marcados.', fields };
  return { email, password, role, status };
}

// ------------------------------------------------------------------ Configuración
const customizeAccess = requireRole(ACCESS.customize);

function pageValues(pageId) {
  return mergeWithDefaults(pageId, db().config[pageId]);
}

app.get('/api/config', customizeAccess, (_req, res) => {
  const pages = {};
  for (const id of Object.keys(PAGES)) pages[id] = pageValues(id);
  res.json({ pages });
});

app.get('/api/config/:pageId', customizeAccess, (req, res) => {
  if (!PAGES[req.params.pageId]) return res.status(404).json({ error: 'Esa página de configuración no existe.' });
  res.json({ values: pageValues(req.params.pageId) });
});

app.put('/api/config/:pageId', customizeAccess, (req, res) => {
  const pageId = req.params.pageId;
  if (!PAGES[pageId]) return res.status(404).json({ error: 'Esa página de configuración no existe.' });
  const input = req.body?.values || {};
  const clean = {};
  for (const f of pageFields(pageId)) {
    const v = input[f.key];
    if (v === undefined) continue;
    if (f.i18n) {
      clean[f.key] = {};
      for (const l of LANGS) clean[f.key][l] = String(v?.[l] ?? '').slice(0, MAX_TEXT);
    } else if (f.type === 'toggle') {
      clean[f.key] = Boolean(v);
    } else {
      const s = String(v || '');
      if (s && !/^\/uploads\/[a-f0-9]{32}\.(png|jpe?g|svg)$/.test(s)) {
        return res.status(400).json({ error: `El archivo de “${f.label}” no es válido. Súbelo de nuevo.` });
      }
      clean[f.key] = s;
    }
  }
  db().config[pageId] = { ...(db().config[pageId] || {}), ...clean };
  db().config[`${pageId}:meta`] = { updatedAt: new Date().toISOString(), updatedBy: req.user.email };
  save();
  res.json({ values: pageValues(pageId) });
});

// Subida de imágenes (.jpg/.png) e iconos (.svg) como data URL.
const UPLOAD_TYPES = {
  image: { 'image/png': 'png', 'image/jpeg': 'jpg' },
  svg: { 'image/svg+xml': 'svg' },
};

app.post('/api/uploads', customizeAccess, (req, res) => {
  const kind = req.body?.kind === 'svg' ? 'svg' : 'image';
  const m = /^data:([\w/+.-]+);base64,(.+)$/s.exec(String(req.body?.dataUrl || ''));
  const ext = m && UPLOAD_TYPES[kind][m[1]];
  if (!ext) {
    return res.status(400).json({ error: kind === 'svg' ? 'Sube un icono en formato .svg.' : 'Sube una imagen en formato .jpg o .png.' });
  }
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 5 * 1024 * 1024) return res.status(400).json({ error: 'El archivo pesa más de 5 MB. Redúcelo y súbelo de nuevo.' });
  if (kind === 'svg' && !/<svg[\s>]/i.test(buf.toString('utf8'))) {
    return res.status(400).json({ error: 'El archivo no parece un SVG válido.' });
  }
  const name = `${crypto.randomBytes(16).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  res.status(201).json({ url: `/uploads/${name}` });
});

// ------------------------------------------------------------------ API pública (para el microsite)
// Devuelve todos los textos resueltos en un idioma: GET /api/public/config?lang=en
app.get('/api/public/config', (req, res) => {
  const lang = LANGS.includes(req.query.lang) ? req.query.lang : 'es';
  res.setHeader('Access-Control-Allow-Origin', '*');
  const pages = {};
  for (const id of Object.keys(PAGES)) {
    const values = pageValues(id);
    const fields = pageFields(id);
    pages[id] = {};
    for (const f of fields) pages[id][f.key] = f.i18n ? values[f.key][lang] : values[f.key];
  }
  res.json({ lang, pages });
});

app.get('/api/meta', requireAuth, (_req, res) => res.json({ roles: ROLES, statuses: STATUSES, access: ACCESS }));

app.use('/api', (_req, res) => res.status(404).json({ error: 'Ruta de API no encontrada.' }));

// ------------------------------------------------------------------ Estáticos
app.use('/uploads', express.static(UPLOAD_DIR, {
  setHeaders: (res) => {
    // Los SVG subidos no pueden ejecutar scripts aunque se abran directamente.
    res.setHeader('Content-Security-Policy', "default-src 'none'; img-src data:; style-src 'unsafe-inline'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
  },
}));
app.use('/shared', express.static(path.join(ROOT, 'shared')));
app.use(express.static(path.join(ROOT, 'public')));
app.get(/^\/(?!api|uploads|shared).*/, (_req, res) => res.sendFile(path.join(ROOT, 'public', 'index.html')));

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'El archivo es demasiado grande. Máximo 5 MB.' });
  res.status(500).json({ error: 'Algo ha fallado en el servidor. Inténtalo de nuevo en unos segundos.' });
});

app.listen(PORT, () => console.log(`BackOffice Microsite escuchando en http://localhost:${PORT}`));

// Crea el primer Superadmin si la base de datos está vacía.
function seedAdmin() {
  if (db().users.length) return;
  const email = (process.env.ADMIN_EMAIL || 'admin@recordrentacar.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'admin1234';
  db().users.push({
    id: db().nextUserId++,
    email,
    password: hashPassword(password),
    role: 'superadmin',
    status: 'active',
    createdAt: new Date().toISOString(),
  });
  save();
  console.log(`Usuario inicial creado: ${email}${process.env.ADMIN_PASSWORD ? '' : ' / admin1234 (cámbiala tras el primer acceso)'}`);
}
