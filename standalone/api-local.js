// Sustituto de public/js/api.js para la versión de un solo archivo HTML:
// misma interfaz, pero los datos viven en el localStorage del navegador (sin servidor).
import { ACCESS, LANGS, PAGES, ROLES, STATUSES, mergeWithDefaults, pageFields } from '../shared/schema.js';

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error || 'Algo ha fallado. Inténtalo de nuevo.');
    this.status = status;
    this.fields = body?.fields || {};
  }
}
export function setUnauthorizedHandler() {}

const KEY = 'bo-microsite-db';
const SESSION = 'bo-microsite-session';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function read() {
  let db = null;
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch { /* sin almacenamiento */ }
  if (!db) {
    db = {
      users: [{ id: 1, email: 'admin@recordrentacar.com', password: 'admin1234', role: 'superadmin', status: 'active', createdAt: new Date().toISOString() }],
      nextUserId: 2,
      config: {},
    };
    write(db);
  }
  return db;
}
function write(db) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {
    throw new ApiError(500, { error: 'El navegador no ha podido guardar los datos (¿espacio lleno o modo privado?).' });
  }
}
const pub = (u) => ({ id: u.id, email: u.email, role: u.role, status: u.status, createdAt: u.createdAt });
const fail = (status, body) => Promise.reject(new ApiError(status, body));
const ok = (v) => Promise.resolve(structuredClone(v));

function sessionUser(db) {
  let id = null;
  try { id = Number(sessionStorage.getItem(SESSION) || localStorage.getItem(SESSION)); } catch { /* */ }
  const u = db.users.find((x) => x.id === id);
  return u && u.status === 'active' ? u : null;
}
function actor(area) {
  const db = read();
  const u = sessionUser(db);
  if (!u) throw new ApiError(401, { error: 'Tu sesión ha caducado. Inicia sesión de nuevo.' });
  if (area && !ACCESS[area].includes(u.role)) throw new ApiError(403, { error: 'Tu perfil no tiene acceso a esta sección.' });
  return { db, me: u };
}
const guard = (fn) => { try { return fn(); } catch (e) { return Promise.reject(e); } };

function validate(db, body, existing, me) {
  const fields = {};
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const { role, status } = body;
  if (!EMAIL_RE.test(email)) fields.email = 'Escribe un email válido, por ejemplo nombre@recordrentacar.com.';
  else if (db.users.some((u) => u.email === email && u.id !== existing?.id)) fields.email = 'Ya existe un usuario con este email.';
  if (!existing && password.length < 8) fields.password = 'La contraseña necesita al menos 8 caracteres.';
  if (existing && password && password.length < 8) fields.password = 'La contraseña necesita al menos 8 caracteres, o déjala vacía para no cambiarla.';
  if (!ROLES.some((r) => r.id === role)) fields.role = 'Elige un permiso de la lista.';
  if (!STATUSES.some((s) => s.id === status)) fields.status = 'Elige un estado de la lista.';
  if ((role === 'superadmin' || existing?.role === 'superadmin') && me.role !== 'superadmin') fields.role = 'Solo un Superadmin puede gestionar usuarios Superadmin.';
  if (existing && existing.id === me.id) {
    if (status !== 'active') fields.status = 'No puedes desactivar tu propio usuario.';
    if (role !== existing.role) fields.role = 'No puedes cambiar tus propios permisos.';
  }
  if (Object.keys(fields).length) throw new ApiError(400, { error: 'Revisa los campos marcados.', fields });
  return { email, password, role, status };
}

const allConfig = (db) => Object.fromEntries(Object.keys(PAGES).map((id) => [id, mergeWithDefaults(id, db.config[id])]));

export const api = {
  me: () => guard(() => ok({ user: pub(actor().me) })),
  login: (email, password) => {
    const db = read();
    const u = db.users.find((x) => x.email === String(email).trim().toLowerCase());
    if (!u || u.password !== password) return fail(401, { error: 'El email o la contraseña no coinciden. Revísalos e inténtalo de nuevo.' });
    if (u.status !== 'active') return fail(403, { error: 'Este usuario está desactivado. Pide a un administrador que lo active.' });
    try { localStorage.setItem(SESSION, String(u.id)); } catch { /* */ }
    return ok({ user: pub(u) });
  },
  logout: () => { try { localStorage.removeItem(SESSION); } catch { /* */ } return ok({ ok: true }); },

  users: (f = {}) => guard(() => {
    let list = actor('users').db.users;
    if (f.id) list = list.filter((u) => String(u.id) === String(f.id).trim());
    if (f.email) list = list.filter((u) => u.email.includes(String(f.email).trim().toLowerCase()));
    if (f.status) list = list.filter((u) => u.status === f.status);
    if (f.role) list = list.filter((u) => u.role === f.role);
    return ok({ users: list.map(pub) });
  }),
  user: (id) => guard(() => {
    const u = actor('users').db.users.find((x) => String(x.id) === String(id));
    return u ? ok({ user: pub(u) }) : fail(404, { error: 'No encontramos ese usuario. Puede que se haya borrado.' });
  }),
  createUser: (body) => guard(() => {
    const { db, me } = actor('users');
    const d = validate(db, body, null, me);
    const u = { id: db.nextUserId++, ...d, createdAt: new Date().toISOString() };
    db.users.push(u);
    write(db);
    return ok({ user: pub(u) });
  }),
  updateUser: (id, body) => guard(() => {
    const { db, me } = actor('users');
    const u = db.users.find((x) => String(x.id) === String(id));
    if (!u) return fail(404, { error: 'No encontramos ese usuario. Puede que se haya borrado.' });
    const d = validate(db, body, u, me);
    Object.assign(u, { email: d.email, role: d.role, status: d.status });
    if (d.password) u.password = d.password;
    write(db);
    return ok({ user: pub(u) });
  }),
  deleteUser: (id) => guard(() => {
    const { db, me } = actor('users');
    const u = db.users.find((x) => String(x.id) === String(id));
    if (!u) return fail(404, { error: 'No encontramos ese usuario. Puede que ya se haya borrado.' });
    if (u.id === me.id) return fail(400, { error: 'No puedes borrar tu propio usuario.' });
    if (u.status !== 'inactive') return fail(400, { error: 'Desactiva el usuario antes de borrarlo.' });
    if (u.role === 'superadmin' && me.role !== 'superadmin') return fail(403, { error: 'Solo un Superadmin puede borrar a otro Superadmin.' });
    db.users = db.users.filter((x) => x.id !== u.id);
    write(db);
    return ok({ ok: true });
  }),

  config: () => guard(() => ok({ pages: allConfig(actor('customize').db) })),
  saveConfig: (pageId, values) => guard(() => {
    const { db } = actor('customize');
    const clean = {};
    for (const f of pageFields(pageId)) {
      const v = values[f.key];
      if (v === undefined) continue;
      clean[f.key] = f.i18n ? Object.fromEntries(LANGS.map((l) => [l, String(v?.[l] ?? '')]))
        : f.type === 'toggle' ? Boolean(v) : String(v || '');
    }
    db.config[pageId] = { ...(db.config[pageId] || {}), ...clean };
    write(db);
    return ok({ values: mergeWithDefaults(pageId, db.config[pageId]) });
  }),
  // Sin servidor, la imagen se guarda tal cual como data URL.
  upload: (dataUrl, kind) => guard(() => {
    actor('customize');
    const okType = kind === 'svg' ? /^data:image\/svg\+xml[;,]/ : /^data:image\/(png|jpeg);/;
    if (!okType.test(dataUrl)) return fail(400, { error: kind === 'svg' ? 'Sube un icono en formato .svg.' : 'Sube una imagen en formato .jpg o .png.' });
    if (dataUrl.length > 2_500_000) return fail(400, { error: 'En la versión sin servidor la imagen debe pesar menos de 1,8 MB.' });
    return ok({ url: dataUrl });
  }),
};
