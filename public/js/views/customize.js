import { api } from '../api.js';
import { icons } from '../icons.js';
import { esc, readFileAsDataUrl, toast } from '../ui.js';
import { state } from '../app.js';
import { DETAIL_TABS, PAGES } from '/shared/schema.js';
import { renderPreview } from '../previews.js';

const SECTION_TABS = {
  login: [
    { href: '/login/personalizar/visual', label: 'Visual Login', pages: ['login-visual'] },
    { href: '/login/personalizar/recuperacion', label: 'Modal recuperación contraseña', pages: ['login-recovery'] },
  ],
  reservas: [
    { href: '/reservas/personalizar/buscador', label: 'Modal buscador de reserva', pages: ['booking-search'] },
    { href: '/reservas/personalizar/resultados', label: 'Página lista de resultados', pages: ['booking-results'] },
    { href: '/reservas/personalizar/ver-reserva/detalle', label: 'Página “ver reserva”', pages: DETAIL_TABS.map((t) => t.page) },
  ],
};

const clone = (v) => structuredClone(v);
const LANG_LABEL = { es: 'ES', en: 'EN' };

export async function renderCustomize(host, pageId) {
  // Contenedor propio por render: los listeners mueren con él al cambiar de ruta.
  const el = document.createElement('div');
  host.replaceChildren(el);
  const page = PAGES[pageId];
  el.innerHTML = `<div class="page-head"><h1>${esc(page.title)}</h1></div>
    <div class="page-body"><div class="skeleton" style="height:420px"></div></div>`;

  if (!state.config) {
    try {
      state.config = await api.config();
    } catch (e) {
      el.querySelector('.page-body').innerHTML = `<div class="card">${esc(e.message)}</div>`;
      return;
    }
  }
  if (!el.isConnected) return;

  const ctx = {
    pageId,
    page,
    saved: clone(state.config.pages[pageId]),
    values: clone(state.config.pages[pageId]),
    langs: {},
    previewLang: 'es',
    pv: {},
    all: state.config.pages,
  };
  const allCards = [...page.cards, ...(page.after ? page.after.cards : [])];
  allCards.forEach((c) => { ctx.langs[c.id] = 'es'; });

  const dirty = () => JSON.stringify(ctx.values) !== JSON.stringify(ctx.saved);
  const guard = () => !dirty() || confirm('Tienes cambios sin guardar. ¿Quieres salir y descartarlos?');
  guard.dirty = dirty;
  state.leaveGuard = guard;

  draw();

  function draw() {
    const tabs = SECTION_TABS[page.section]
      .map((t) => {
        const active = t.pages.includes(pageId);
        return `<a class="pill-tab ${active ? 'active' : ''}" href="${t.href}" data-link${active ? ' aria-current="page"' : ''}>${esc(t.label)}</a>`;
      }).join('');
    const lineTabs = page.sub ? `<nav class="line-tabs" aria-label="Secciones de ver reserva">${DETAIL_TABS.map((t) =>
      `<a class="line-tab ${t.page === pageId ? 'active' : ''}" href="/reservas/personalizar/ver-reserva/${t.sub}" data-link${t.page === pageId ? ' aria-current="page"' : ''}>${esc(t.label)}</a>`).join('')}</nav>` : '';

    const cards = page.cards.map(cardHtml).join('');
    const preview = `<section class="card preview-card">
        <div class="preview-head"><h2>Vista previa en vivo</h2>${icons.eye}</div>
        <div data-preview></div>
      </section>`;
    const body = page.layout === 'side'
      ? `<div class="side-layout"><div class="stack">${cards}</div>${preview}</div>`
      : `<div class="stack">${cards}${preview}</div>`;
    const after = page.after ? `<section class="card" style="margin-top:40px">
        <h2 class="card-title">${esc(page.after.title)}</h2>
        <div class="stack">${page.after.cards.map(cardHtml).join('')}</div>
      </section>` : '';

    el.innerHTML = `
      <div class="page-head"><h1>${esc(page.title)}</h1></div>
      <div class="page-body">
        <nav class="pill-tabs" aria-label="Secciones">${tabs}</nav>
        ${lineTabs}
        ${body}
        ${after}
        <div class="page-actions ${page.after ? 'center' : ''}">
          <button class="btn btn-outline btn-wide" type="button" data-cancel>Cancelar</button>
          <button class="btn btn-primary btn-wide" type="button" data-save>Guardar cambios</button>
        </div>
      </div>
      <input type="file" hidden data-file>`;
    updatePreview();
  }

  function cardHtml(card) {
    const lang = ctx.langs[card.id];
    let langPlaced = false;
    const parts = [];
    const needsLang = (f) => f.i18n || (f.type === 'group' && f.fields.some((x) => x.i18n));
    for (const f of card.fields) {
      if (f.type === 'toggle') continue;
      if (!langPlaced && needsLang(f)) {
        parts.push(langToggle(card.id, lang));
        langPlaced = true;
      }
      parts.push(fieldHtml(f, lang, card));
    }
    const toggleKey = card.toggleKey;
    const on = toggleKey ? !!ctx.values[toggleKey] : true;
    const toggle = toggleKey ? `<button class="active-toggle" type="button" aria-pressed="${on}" data-toggle="${toggleKey}">
        <span class="tick">${on ? icons.check : ''}</span>${on ? 'Activo' : 'Inactivo'}</button>` : '';
    return `<section class="card ${card.variant === 'sub' ? 'sub' : ''} ${on ? '' : 'off'}" data-card="${card.id}">
        <h${card.variant === 'sub' ? 3 : 2} class="card-title">${esc(card.title)}${toggle}</h${card.variant === 'sub' ? 3 : 2}>
        <div class="fields" style="--cols:${card.cols || 3}">${parts.join('')}</div>
      </section>`;
  }

  function langToggle(cardId, lang) {
    return `<div class="lang-toggle" role="group" aria-label="Idioma de los textos">${['es', 'en'].map((l) =>
      `<button type="button" class="lang-btn ${l === lang ? 'active' : ''}" aria-pressed="${l === lang}" data-lang="${l}" data-card-id="${cardId}">${l === 'es' ? icons.flagES : icons.flagEN}${LANG_LABEL[l]}</button>`).join('')}</div>`;
  }

  function fieldHtml(f, lang, card) {
    if (f.type === 'heading') return `<h3 class="field-heading">${esc(f.label)}</h3>`;
    if (f.type === 'divider') return '<hr class="field-divider">';
    if (f.type === 'group') {
      return `<div class="box-group"><span class="field-label">${esc(f.label)}</span>
        <div class="box" style="--gcols:${f.cols}">${f.fields.map((x) => fieldHtml(x, lang, card)).join('')}</div></div>`;
    }
    const id = `f-${card.id}-${f.key}`;
    const span = f.span ? `span-${f.span === (card.cols || 3) ? 'all' : f.span}` : '';
    if (f.type === 'image') {
      const url = ctx.values[f.key];
      return `<div class="field ${span}"><span class="field-label" id="${id}-l">${esc(f.label)}</span>
        <button type="button" class="upload" data-upload="${f.key}" data-kind="image" aria-labelledby="${id}-l">
          ${url ? `<img src="${esc(url)}" alt=""><span class="upload-over">Cambiar imagen</span>` : `${icons.cloud}<span>Subir (.jpg/.png)</span>`}
        </button>
        ${url ? `<div class="upload-actions"><button class="link-btn" type="button" data-reset="${f.key}">Quitar imagen</button></div>` : ''}
      </div>`;
    }
    if (f.type === 'svg') {
      const url = ctx.values[f.key];
      return `<div class="field span-all"><div class="svg-row ${f.light ? 'light' : ''}">
        <span class="field-label">${esc(f.label)}</span>
        ${url ? `<img class="svg-preview" src="${esc(url)}" alt="Icono actual">` : ''}
        <button type="button" class="svg-chip" data-upload="${f.key}" data-kind="svg">Subir .svg</button>
        <button type="button" class="link-btn" data-reset="${f.key}">restablecer</button>
      </div></div>`;
    }
    const value = ctx.values[f.key]?.[lang] ?? '';
    const label = f.label ? `<label for="${id}">${esc(f.label)}</label>` : '';
    const aria = f.label ? '' : ` aria-label="${esc(card.title)} – texto"`;
    const control = f.type === 'textarea'
      ? `<textarea class="textarea control" id="${id}" rows="${f.rows || 3}" data-key="${f.key}" lang="${lang}"${aria}>${esc(value)}</textarea>`
      : `<input class="input control" id="${id}" data-key="${f.key}" lang="${lang}" value="${esc(value)}"${aria}>`;
    const wrapped = f.dot ? `<div class="with-dot">${control}<span class="dot dot-${f.dot}" aria-hidden="true"></span></div>` : control;
    return `<div class="field ${span} ${f.half ? 'half' : ''}">${label}${wrapped}</div>`;
  }

  function updatePreview() {
    const host = el.querySelector('[data-preview]');
    if (host) host.innerHTML = renderPreview(pageId, ctx);
  }

  function redrawCard(cardId) {
    const card = allCards.find((c) => c.id === cardId);
    const node = el.querySelector(`[data-card="${cardId}"]`);
    if (!card || !node) return;
    node.outerHTML = cardHtml(card);
  }

  // ---------------------------------------------------------------- Eventos
  el.addEventListener('input', (e) => {
    const key = e.target.dataset?.key;
    if (!key) return;
    const cardId = e.target.closest('[data-card]').dataset.card;
    const lang = ctx.langs[cardId];
    ctx.values[key] = { ...ctx.values[key], [lang]: e.target.value };
    ctx.previewLang = lang;
    updatePreview();
  });

  let pendingUpload = null;
  el.addEventListener('click', async (e) => {
    const t = e.target.closest('button');
    if (!t || !el.contains(t)) return;

    if (t.dataset.lang) {
      ctx.langs[t.dataset.cardId] = t.dataset.lang;
      ctx.previewLang = t.dataset.lang;
      redrawCard(t.dataset.cardId);
      el.querySelector(`[data-card="${t.dataset.cardId}"] [data-lang="${t.dataset.lang}"]`)?.focus();
      updatePreview();
    } else if (t.dataset.toggle) {
      ctx.values[t.dataset.toggle] = !ctx.values[t.dataset.toggle];
      const cardId = t.closest('[data-card]').dataset.card;
      redrawCard(cardId);
      el.querySelector(`[data-card="${cardId}"] [data-toggle]`)?.focus();
      updatePreview();
    } else if (t.dataset.upload) {
      pendingUpload = { key: t.dataset.upload, kind: t.dataset.kind };
      const input = el.querySelector('[data-file]');
      input.accept = t.dataset.kind === 'svg' ? '.svg,image/svg+xml' : '.jpg,.jpeg,.png,image/png,image/jpeg';
      input.value = '';
      input.click();
    } else if (t.dataset.reset) {
      ctx.values[t.dataset.reset] = '';
      const cardId = t.closest('[data-card]').dataset.card;
      redrawCard(cardId);
      updatePreview();
    } else if (t.dataset.pv) {
      const [k, v] = t.dataset.pv.split(':');
      ctx.pv[k] = v === 'toggle' ? !ctx.pv[k] : v;
      updatePreview();
    } else if (t.hasAttribute('data-cancel')) {
      if (!dirty()) { toast('No hay cambios que descartar.'); return; }
      if (!confirm('¿Descartar los cambios sin guardar?')) return;
      ctx.values = clone(ctx.saved);
      draw();
    } else if (t.hasAttribute('data-save')) {
      t.disabled = true;
      t.textContent = 'Guardando…';
      try {
        const { values } = await api.saveConfig(pageId, ctx.values);
        ctx.saved = clone(values);
        ctx.values = clone(values);
        state.config.pages[pageId] = clone(values);
        toast('¡Cambios guardados y publicados con éxito!');
      } catch (ex) {
        toast(ex.message, 'error');
      }
      t.disabled = false;
      t.textContent = 'Guardar cambios';
    }
  });

  el.addEventListener('change', async (e) => {
    if (!e.target.matches('[data-file]') || !pendingUpload) return;
    const file = e.target.files[0];
    if (!file) return;
    const { key, kind } = pendingUpload;
    pendingUpload = null;
    if (file.size > 5 * 1024 * 1024) { toast('El archivo pesa más de 5 MB. Redúcelo y súbelo de nuevo.', 'error'); return; }
    const btn = el.querySelector(`[data-upload="${key}"]`);
    if (btn) btn.setAttribute('aria-busy', 'true');
    try {
      const { url } = await api.upload(await readFileAsDataUrl(file), kind);
      ctx.values[key] = url;
      const cardId = btn?.closest('[data-card]')?.dataset.card;
      if (cardId) redrawCard(cardId);
      updatePreview();
    } catch (ex) {
      toast(ex.message, 'error');
      btn?.removeAttribute('aria-busy');
    }
  });
}
