import { api } from '../api.js';
import { icons } from '../icons.js';
import { esc } from '../ui.js';

// Pantalla de acceso al BackOffice (mismo marco visual que el resto de pantallas).
export function renderLogin(root, onSuccess) {
  root.innerHTML = `
    <header class="topbar"><span class="brand">${icons.logo}<span>BackOffice Microsite</span></span></header>
    <div class="auth-wrap">
      <div class="wm">${icons.watermark}</div>
      <form class="card auth-card" novalidate>
        <h1>Iniciar sesión</h1>
        <p>Accede con tu usuario del BackOffice.</p>
        <div class="field">
          <label for="lg-email">Email</label>
          <input class="input" id="lg-email" name="email" type="email" autocomplete="username" required>
        </div>
        <div class="field">
          <label for="lg-pass">Contraseña</label>
          <input class="input" id="lg-pass" name="password" type="password" autocomplete="current-password" required>
        </div>
        <div class="form-error" role="alert" hidden></div>
        <button class="btn btn-primary" type="submit">Iniciar sesión</button>
      </form>
    </div>`;

  const form = root.querySelector('form');
  const err = form.querySelector('.form-error');
  const btn = form.querySelector('button[type=submit]');
  form.email.focus();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.hidden = true;
    const email = form.email.value.trim();
    const password = form.password.value;
    if (!email || !password) {
      err.textContent = 'Escribe tu email y tu contraseña para entrar.';
      err.hidden = false;
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Entrando…';
    try {
      const { user } = await api.login(email, password);
      onSuccess(user);
    } catch (ex) {
      err.innerHTML = esc(ex.message);
      err.hidden = false;
      btn.disabled = false;
      btn.textContent = 'Iniciar sesión';
      form.password.select();
    }
  });
}
