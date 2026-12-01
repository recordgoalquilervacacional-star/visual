import { api, setUnauthorizedHandler } from './api.js';
import { icons } from './icons.js';
import { esc } from './ui.js';
import { ACCESS } from '/shared/schema.js';
import { renderLogin } from './views/auth.js';
import { renderUsers, renderUserForm } from './views/users.js';
import { renderCustomize } from './views/customize.js';

const app = document.getElementById('app');
export const state = { user: null, config: null, leaveGuard: null };

// En la versión de un solo archivo (STANDALONE) se navega por hash (#/ruta) para funcionar con file://.
const HASH = !!window.BO_STANDALONE;
const currentPath = () => (HASH ? location.hash.slice(1) : location.pathname) || '/';
const setPath = (path, replace) => {
  if (HASH) {
    const url = `#${path}`;
    if (replace) history.replaceState({}, '', url); else history.pushState({}, '', url);
  } else {
    history[replace ? 'replaceState' : 'pushState']({}, '', path);
  }
};

export const can = (area) => !!state.user && ACCESS[area].includes(state.user.role);

// ------------------------------------------------------------------ Router
const routes = [
  [/^\/$/, () => home()],
  [/^\/login\/usuarios$/, () => guarded('users', renderUsers)],
  [/^\/login\/usuarios\/nuevo$/, () => guarded('users', (el) => renderUserForm(el, null))],
  [/^\/login\/usuarios\/(\d+)$/, (m) => guarded('users', (el) => renderUserForm(el, m[1]))],
  [/^\/login\/personalizar$/, () => redirect('/login/personalizar/visual')],
  [/^\/login\/personalizar\/(visual|recuperacion)$/, (m) =>
    guarded('customize', (el) => renderCustomize(el, m[1] === 'visual' ? 'login-visual' : 'login-recovery'))],
  [/^\/reservas\/personalizar$/, () => redirect('/reservas/personalizar/buscador')],
  [/^\/reservas\/personalizar\/(buscador|resultados)$/, (m) =>
    guarded('customize', (el) => renderCustomize(el, m[1] === 'buscador' ? 'booking-search' : 'booking-results'))],
  [/^\/reservas\/personalizar\/ver-reserva$/, () => redirect('/reservas/personalizar/ver-reserva/detalle')],
  [/^\/reservas\/personalizar\/ver-reserva\/(detalle|contrato|cargos|facturas|danos|anexos)$/, (m) =>
    guarded('customize', (el) => renderCustomize(el, {
      detalle: 'booking-detail', contrato: 'booking-contract', cargos: 'booking-charges',
      facturas: 'booking-invoices', danos: 'booking-damages', anexos: 'booking-annexes',
    }[m[1]]))],
];

export function navigate(path, { replace = false } = {}) {
  if (path === currentPath()) return;
  if (state.leaveGuard && !state.leaveGuard()) return;
  setPath(path, replace);
  render();
}

function redirect(path) {
  setPath(path, true);
  render();
}

window.addEventListener('popstate', () => {
  if (state.leaveGuard && !state.leaveGuard()) {
    setPath(state.currentPath, false);
    return;
  }
  render();
});

window.addEventListener('beforeunload', (e) => {
  if (state.leaveGuard && state.leaveGuard.dirty?.()) e.preventDefault();
});

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-link]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  document.body.classList.remove('nav-open');
  navigate(a.getAttribute('href'));
});

// ------------------------------------------------------------------ Shell
function shell() {
  if (document.querySelector('.topbar')) return;
  app.innerHTML = `
    <header class="topbar">
      <div style="display:flex;align-items:center">
        <button class="menu-btn" type="button" aria-label="Abrir menú" data-menu>${icons.menu}</button>
        <a class="brand" href="/" data-link>${icons.logo}<span>BackOffice Microsite</span></a>
      </div>
      <div class="user-menu">
        <button class="user-btn" type="button" aria-haspopup="true" aria-expanded="false" data-user-btn></button>
        <div class="user-dropdown" role="menu" hidden data-user-dd>
          <div class="who"><small>Sesión activa</small><strong data-user-email></strong></div>
          <button class="logout" type="button" role="menuitem" data-logout>${icons.logout}Cerrar sesión</button>
        </div>
      </div>
    </header>
    <nav class="sidebar" aria-label="Navegación principal" data-sidebar></nav>
    <main class="main" id="main" tabindex="-1"></main>`;

  const btn = app.querySelector('[data-user-btn]');
  const dd = app.querySelector('[data-user-dd]');
  const setOpen = (open) => { dd.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(dd.hidden); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.user-menu')) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dd.hidden) { setOpen(false); btn.focus(); } });
  app.querySelector('[data-logout]').addEventListener('click', async () => {
    if (state.leaveGuard && !state.leaveGuard()) return;
    await api.logout().catch(() => {});
    state.user = null;
    state.config = null;
    state.leaveGuard = null;
    setPath('/', true);
    render();
  });
  app.querySelector('[data-menu]').addEventListener('click', () => document.body.classList.toggle('nav-open'));
}

function sidebar(path) {
  const inLogin = path.startsWith('/login');
  const inRes = path.startsWith('/reservas');
  const sub = (href, label, active) => `<a href="${href}" data-link class="${active ? 'active' : ''}"${active ? ' aria-current="page"' : ''}>${label}</a>`;
  const loginFirst = can('users') ? '/login/usuarios' : '/login/personalizar';
  return `
    <a class="nav-item ${inLogin ? 'active' : ''}" href="${loginFirst}" data-link>${icons.user}<span>Login</span></a>
    ${inLogin ? `<div class="nav-sub">
      ${can('users') ? sub('/login/usuarios', 'Usuarios', path.startsWith('/login/usuarios')) : ''}
      ${sub('/login/personalizar', 'Personalizar', path.startsWith('/login/personalizar'))}
    </div>` : ''}
    <a class="nav-item ${inRes ? 'active' : ''}" href="/reservas/personalizar" data-link>${icons.car}<span>Reservas</span></a>
    ${inRes ? `<div class="nav-sub">${sub('/reservas/personalizar', 'Personalizar', true)}</div>` : ''}`;
}

function home() {
  main().innerHTML = `<div class="watermark">${icons.watermark}</div>`;
}

function guarded(area, view) {
  const el = main();
  if (!can(area)) {
    el.innerHTML = `<div class="page-head"><h1>Sin acceso</h1></div>
      <div class="page-body"><div class="card">Tu perfil (${esc(state.user.role)}) no tiene acceso a esta sección. Pide a un administrador que te dé permisos.</div></div>`;
    return;
  }
  view(el);
}

function main() { return document.getElementById('main'); }

// ------------------------------------------------------------------ Render
export async function render() {
  state.leaveGuard = null;
  if (!state.user) {
    try {
      state.user = (await api.me()).user;
    } catch {
      state.user = null;
    }
  }
  if (!state.user) {
    renderLogin(app, async (user) => {
      state.user = user;
      app.innerHTML = '';
      render();
    });
    return;
  }

  shell();
  const path = currentPath().replace(/\/+$/, '') || '/';
  state.currentPath = path;
  app.querySelector('[data-user-btn]').textContent = state.user.email;
  app.querySelector('[data-user-email]').textContent = state.user.email;
  app.querySelector('[data-sidebar]').innerHTML = sidebar(path);

  for (const [re, handler] of routes) {
    const m = path.match(re);
    if (m) {
      handler(m);
      window.scrollTo(0, 0);
      return;
    }
  }
  redirect('/');
}

// Sesión caducada a mitad de uso: volver a la pantalla de acceso (solo si había sesión).
setUnauthorizedHandler(() => {
  if (!state.user) return;
  state.user = null;
  state.config = null;
  state.leaveGuard = null;
  app.innerHTML = '';
  render();
});

render();
