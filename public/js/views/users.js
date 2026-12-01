import { api } from '../api.js';
import { icons } from '../icons.js';
import { debounce, esc, formatDate, toast } from '../ui.js';
import { navigate, state } from '../app.js';
import { ROLES, STATUSES } from '/shared/schema.js';

const roleLabel = (id) => ROLES.find((r) => r.id === id)?.label || id;
const statusLabel = (id) => STATUSES.find((s) => s.id === id)?.label || id;
const options = (list, selected, empty) =>
  (empty !== undefined ? `<option value="">${empty}</option>` : '') +
  list.map((o) => `<option value="${o.id}"${o.id === selected ? ' selected' : ''}>${esc(o.label)}</option>`).join('');

let filtersOpen = false;
const filters = { id: '', email: '', status: '', role: '' };

// ------------------------------------------------------------------ Listado
export function renderUsers(el) {
  el.innerHTML = `
    <div class="page-head">
      <h1>Usuarios</h1>
      <a class="btn btn-outline-red" href="/login/usuarios/nuevo" data-link>Añadir nuevo</a>
    </div>
    <div class="page-body">
      <section class="card compact">
        <button class="collapse-head" type="button" aria-expanded="${filtersOpen}" aria-controls="filters-body">
          <span>Filtros</span>${icons.chevron}
        </button>
        <div class="collapse-body" id="filters-body" ${filtersOpen ? '' : 'hidden'}>
          <div class="form-grid">
            <div class="field"><label for="f-id">Id</label><input class="input" id="f-id" name="id" inputmode="numeric" value="${esc(filters.id)}"></div>
            <div class="field"><label for="f-email">Email</label><input class="input" id="f-email" name="email" value="${esc(filters.email)}"></div>
            <div class="field"><label for="f-status">Estado</label><select class="select" id="f-status" name="status">${options(STATUSES, filters.status, '')}</select></div>
            <div class="field"><label for="f-role">Tipo</label><select class="select" id="f-role" name="role">${options(ROLES, filters.role, '')}</select></div>
          </div>
        </div>
      </section>
      <section class="card" style="margin-top:32px">
        <h2 class="card-title red">Listado</h2>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th style="width:8%">Id</th><th>Email</th><th style="width:13%">Permisos</th><th style="width:13%">Estado</th><th style="width:16%">Fecha de creación</th><th style="width:15%">Acciones</th></tr></thead>
            <tbody data-rows><tr><td colspan="6"><div class="skeleton" style="height:120px"></div></td></tr></tbody>
          </table>
        </div>
      </section>
    </div>`;

  const head = el.querySelector('.collapse-head');
  const body = el.querySelector('#filters-body');
  head.addEventListener('click', () => {
    filtersOpen = !filtersOpen;
    head.setAttribute('aria-expanded', String(filtersOpen));
    body.hidden = !filtersOpen;
  });

  const rows = el.querySelector('[data-rows]');
  let seq = 0;
  const load = async () => {
    const my = ++seq;
    try {
      const { users } = await api.users(filters);
      if (my !== seq) return;
      rows.innerHTML = users.length ? users.map(row).join('') : `
        <tr class="empty"><td colspan="6">${Object.values(filters).some(Boolean)
          ? 'Ningún usuario coincide con estos filtros. <button class="link-btn" type="button" data-clear>Quitar filtros</button>'
          : 'Todavía no hay usuarios. <a href="/login/usuarios/nuevo" data-link>Añade el primero</a>.'}</td></tr>`;
    } catch (e) {
      rows.innerHTML = `<tr class="empty"><td colspan="6">${esc(e.message)}</td></tr>`;
    }
  };

  const refilter = debounce(load, 250);
  body.addEventListener('input', (e) => {
    if (!(e.target.name in filters)) return;
    filters[e.target.name] = e.target.value;
    refilter();
  });

  rows.addEventListener('click', async (e) => {
    if (e.target.closest('[data-clear]')) {
      Object.keys(filters).forEach((k) => { filters[k] = ''; });
      body.querySelectorAll('input,select').forEach((i) => { i.value = ''; });
      load();
      return;
    }
    const del = e.target.closest('[data-delete]');
    if (!del) return;
    const email = del.dataset.email;
    if (!confirm(`¿Borrar el usuario ${email}? Esta acción no se puede deshacer.`)) return;
    del.disabled = true;
    try {
      await api.deleteUser(del.dataset.delete);
      toast(`Usuario ${email} borrado.`);
      load();
    } catch (ex) {
      toast(ex.message, 'error');
      del.disabled = false;
    }
  });

  load();
}

function row(u) {
  const canDelete = u.status === 'inactive' && u.id !== state.user.id;
  return `<tr>
    <td>${u.id}</td>
    <td>${esc(u.email)}</td>
    <td>${esc(roleLabel(u.role))}</td>
    <td>${esc(statusLabel(u.status))}</td>
    <td>${formatDate(u.createdAt)}</td>
    <td><div class="actions">
      <a class="chip chip-blue" href="/login/usuarios/${u.id}" data-link aria-label="Editar ${esc(u.email)}">Editar</a>
      ${canDelete ? `<button class="chip chip-red" type="button" data-delete="${u.id}" data-email="${esc(u.email)}" aria-label="Borrar ${esc(u.email)}">Borrar</button>` : ''}
    </div></td>
  </tr>`;
}

// ------------------------------------------------------------------ Alta / edición
export async function renderUserForm(el, id) {
  el.innerHTML = `<div class="page-head"><h1>Añadir o editar usuario</h1></div><div class="page-body"><div class="skeleton" style="height:180px;max-width:1200px"></div></div>`;
  let user = null;
  if (id) {
    try {
      user = (await api.user(id)).user;
    } catch (e) {
      el.querySelector('.page-body').innerHTML = `<div class="card">${esc(e.message)} <a href="/login/usuarios" data-link>Volver al listado</a></div>`;
      return;
    }
  }
  const isSelf = user && user.id === state.user.id;
  const roles = state.user.role === 'superadmin' ? ROLES : ROLES.filter((r) => r.id !== 'superadmin' || user?.role === 'superadmin');

  el.querySelector('.page-body').innerHTML = `
    <form novalidate>
      <div class="form-grid">
        <div class="field"><label for="u-id">Id</label><input class="input" id="u-id" disabled value="${user ? user.id : ''}"></div>
        <div class="field"><label for="u-email">Email</label><input class="input" id="u-email" name="email" type="email" autocomplete="off" value="${esc(user?.email || '')}"><span class="err" data-err="email" hidden></span></div>
        <div class="field"><label for="u-status">Status</label><select class="select" id="u-status" name="status"${isSelf ? ' disabled' : ''}>${options(STATUSES, user?.status || 'active')}</select><span class="err" data-err="status" hidden></span></div>
        <div class="field"><label for="u-created">Created At</label><input class="input" id="u-created" disabled value="${user ? formatDate(user.createdAt) : ''}"></div>
        <div class="field"><label for="u-pass">Contraseña</label><input class="input" id="u-pass" name="password" type="password" autocomplete="new-password">
          <span class="hint">${user ? 'Déjala vacía para mantener la actual.' : 'Mínimo 8 caracteres.'}</span><span class="err" data-err="password" hidden></span></div>
        <div class="field"><label for="u-role">Permisos</label><select class="select" id="u-role" name="role"${isSelf ? ' disabled' : ''}>${options(roles, user?.role || 'admin')}</select><span class="err" data-err="role" hidden></span></div>
      </div>
      <div class="form-actions"><button class="btn btn-primary btn-wide" type="submit">${user ? 'Guardar cambios' : 'Registrar'}</button></div>
      <div class="form-error" role="alert" hidden></div>
    </form>`;

  const form = el.querySelector('form');
  const showErr = (name, msg) => {
    const span = form.querySelector(`[data-err="${name}"]`);
    const input = form.elements[name];
    if (span) { span.textContent = msg || ''; span.hidden = !msg; }
    input?.classList.toggle('invalid', !!msg);
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  const checkEmail = () => {
    const v = form.email.value.trim();
    showErr('email', v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Escribe un email válido, por ejemplo nombre@recordrentacar.com.' : '');
  };
  form.email.addEventListener('blur', checkEmail);
  form.addEventListener('input', (e) => { if (e.target.name) showErr(e.target.name, ''); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type=submit]');
    const errBox = form.querySelector('.form-error');
    errBox.hidden = true;
    const data = {
      email: form.email.value.trim(),
      password: form.password.value,
      status: form.status.value,
      role: form.role.value,
    };
    btn.disabled = true;
    try {
      if (user) await api.updateUser(user.id, data);
      else await api.createUser(data);
      toast(user ? 'Usuario actualizado.' : 'Usuario registrado.');
      navigate('/login/usuarios');
    } catch (ex) {
      for (const [k, msg] of Object.entries(ex.fields)) showErr(k, msg);
      errBox.textContent = ex.message;
      errBox.hidden = false;
      btn.disabled = false;
      form.querySelector('.invalid')?.focus();
    }
  });
}
