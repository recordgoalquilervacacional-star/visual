/* =========================================================
   Record go · Partner Portal — App shell, router & lógica UI
   ========================================================= */

(function () {
  'use strict';

  /* ---------------- State ---------------- */
  var state = {
    user: null,              // { name }
    lastResults: null,       // array of bookings from last search
    lang: 'es',
    loginSource: 'mosy',      // 'mosy' | 'recordnet'
    hubBannerDismissed: false,
    editingDatesFor: null,    // booking id currently in date-edit mode
    dateEditError: null,
    datesEdit: {}             // { [bookingId]: { ph, pm, dh, dm } }
  };

  /* ---------------- Icons ---------------- */
  var ICON = {
    user: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg>',
    eye: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.9 17.9A10.9 10.9 0 0 1 12 19c-7 0-11-7-11-7a19.7 19.7 0 0 1 4.2-5.2M9.9 4.2A9.6 9.6 0 0 1 12 4c7 0 11 7 11 7a19.6 19.6 0 0 1-2.2 3.1"/><path d="M14.1 14.1a3 3 0 1 1-4.2-4.2"/><path d="M1 1l22 22"/></svg>',
    pencil: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    close: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>',
    chevron: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>',
    lock: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    info: '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="12" y1="16" x2="12" y2="11"/><circle cx="12" cy="8" r="0.5" fill="currentColor" stroke-width="2"/></svg>',
    car: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 13l1.5-4.5A2 2 0 0 1 6.4 7h11.2a2 2 0 0 1 1.9 1.5L21 13"/><rect x="2" y="13" width="20" height="5" rx="1.5"/><circle cx="6.5" cy="18.5" r="1.5"/><circle cx="17.5" cy="18.5" r="1.5"/></svg>',
    warning: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 17h.01"/></svg>',
    code: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m8 18-6-6 6-6"/><path d="m16 6 6 6-6 6"/></svg>',
    download: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>',
    instagram: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    facebook: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M14 9h3V5h-3c-2.2 0-4 1.8-4 4v2H7v4h3v7h4v-7h3l1-4h-4V9c0-.6.4-1 1-1z"/></svg>',
    youtube: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" stroke="none"/></svg>',
    linkedin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="20" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="7" cy="8" r="1.4"/><path d="M6.3 11h1.8v7H6.3zM10.3 11h1.7v1c.5-.8 1.3-1.2 2.3-1.2 1.8 0 3 1.2 3 3.4V18h-1.8v-3.4c0-1-.5-1.6-1.4-1.6s-1.6.6-1.6 1.7V18h-1.8z"/></svg>'
  };

  function flagSvg(code) {
    if (code === 'gb') {
      return '<svg viewBox="0 0 60 40" width="100%" height="100%"><rect width="60" height="40" fill="#00247d"/><path d="M0 0 60 40M60 0 0 40" stroke="#fff" stroke-width="8"/><path d="M0 0 60 40M60 0 0 40" stroke="#cf142b" stroke-width="4"/><path d="M30 0V40M0 20H60" stroke="#fff" stroke-width="12"/><path d="M30 0V40M0 20H60" stroke="#cf142b" stroke-width="6"/></svg>';
    }
    return '<svg viewBox="0 0 60 40" width="100%" height="100%"><rect width="60" height="40" fill="#c60b1e"/><rect y="10" width="60" height="20" fill="#ffc400"/></svg>';
  }

  /* ---------------- Helpers ---------------- */
  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function go(hash) { window.location.hash = hash; }

  function parseDMY(str) {
    var p = str.split('-');
    return new Date(parseInt(p[2], 10), parseInt(p[1], 10) - 1, parseInt(p[0], 10));
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function computeRentalDays(b, ph, pm, dh, dm) {
    var pDate = parseDMY(b.recogidaRaw.date);
    var dDate = parseDMY(b.devolucionRaw.date);
    var dateDiff = Math.round((dDate - pDate) / 86400000);
    var extra = (dh * 60 + dm) > (ph * 60 + pm) ? 1 : 0;
    return dateDiff + extra;
  }

  /* ---------------- Header / Footer ---------------- */
  function renderHeader() {
    var loggedIn = !!state.user;
    var userBlock = loggedIn
      ? '<button class="user-chip" data-action="user-menu">' +
          '<span class="user-avatar">' + ICON.user + '</span>' +
          '<span class="label">' + esc(state.user.name) + '</span>' +
        '</button>'
      : '<button class="icon-btn" data-action="user-menu" aria-label="Cuenta">' + ICON.user + '</button>';

    return (
      '<header class="site-header">' +
        '<div class="container">' +
          '<button class="logo" data-action="go-home" aria-label="Record go">' +
            '<span class="logo-word">Record<span class="go">go</span></span>' +
            '<span class="logo-sub">MOBILITY</span>' +
          '</button>' +
          '<div class="header-actions">' +
            '<button class="pill-toggle" data-action="open-lang">' +
              '<span class="flag">' + flagSvg(state.lang === 'en' ? 'gb' : 'es') + '</span>' +
              '<span class="label">' + (state.lang === 'en' ? 'English' : 'Español') + '</span>' +
            '</button>' +
            userBlock +
          '</div>' +
        '</div>' +
      '</header>'
    );
  }

  function footerColumn(title, links) {
    var items = links.map(function (l) { return '<li><a href="#" onclick="return false;">' + l + '</a></li>'; }).join('');
    return (
      '<div class="footer-col" data-footer-col>' +
        '<h4 data-action="toggle-footer-col">' + title + ' <span class="footer-chevron">' + ICON.chevron + '</span></h4>' +
        '<ul>' + items + '</ul>' +
      '</div>'
    );
  }

  function renderFooter() {
    return (
      '<footer class="site-footer">' +
        '<div class="container">' +
          '<div class="footer-top">' +
            '<div class="footer-logo">' +
              '<span class="logo-word">Record<span class="go">go</span></span>' +
              '<div class="logo-sub">MOBILITY</div>' +
            '</div>' +
            footerColumn('Record go', ['Quiénes Somos', 'Trabaja en Record go', 'Únete al Club Record go', 'FAQs - Preguntas frecuentes', 'Atención al cliente y reclamaciones']) +
            footerColumn('Contacto', ['Atención al cliente']) +
            footerColumn('Legal', ['Términos y condiciones generales', 'Política de Privacidad y Protección de Datos', 'Cookies', 'Aviso legal']) +
          '</div>' +
          '<div class="footer-badges">' +
            certBadge('AEVAC') + certBadge('AECOVAL') + certBadge('FENEVAL') +
          '</div>' +
          '<div class="footer-mid">' +
            '<span class="pay-badge visa">VISA</span>' +
            '<span class="pay-badge mc">mastercard</span>' +
            '<span class="pay-badge">JCB</span>' +
            '<span class="pay-badge unionpay">UnionPay</span>' +
            '<span class="pay-badge amex">AMEX</span>' +
          '</div>' +
          '<div class="footer-bottom">' +
            '<div class="social-row">' +
              socialBtn(ICON.instagram) + socialBtn(ICON.facebook) + socialBtn(ICON.youtube) + socialBtn(ICON.linkedin) +
            '</div>' +
          '</div>' +
        '</div>' +
      '</footer>'
    );
  }
  function certBadge(name) {
    return '<div class="badge-cert"><span class="ring">' + name.slice(0, 4) + '</span>' + name + '</div>';
  }
  function socialBtn(icon) { return '<a href="#" class="social-btn" onclick="return false;">' + icon + '</a>'; }

  /* ---------------- Screens ---------------- */

  function bannerHtml(title, showBack) {
    return (
      '<div class="page-banner">' +
        '<h1>' + title + '</h1>' +
        (showBack ? '<div class="banner-back"><button class="btn btn-outline btn-sm" data-action="go-search">Volver al buscador</button></div>' : '') +
      '</div>'
    );
  }

  function screenLogin() {
    var hub = APP_DATA.partnersHub;
    var hubBanner = state.hubBannerDismissed ? '' : (
      '<div class="hub-banner">' +
        '<button class="modal-close hub-banner-close" data-action="dismiss-hub-banner">' + ICON.close + '</button>' +
        '<div class="hub-banner-head">' +
          '<span class="hub-banner-icon">' + ICON.car + '</span>' +
          '<h3>' + hub.title + '</h3>' +
        '</div>' +
        '<p>' + hub.intro + '</p>' +
        '<p class="hub-banner-req-intro">' + hub.requirementsIntro + '</p>' +
        '<ul class="hub-banner-list">' + hub.requirements.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' +
        '<button type="button" class="btn btn-primary" data-action="noop">' + hub.ctaLabel + '</button>' +
      '</div>'
    );

    return (
      '<div class="page">' +
        '<div class="hero-login">' +
          '<svg class="road-car" viewBox="0 0 100 50"><rect x="6" y="24" width="70" height="16" rx="4" fill="#E4212B"/><rect x="14" y="16" width="40" height="14" rx="4" fill="#E4212B"/><circle cx="24" cy="40" r="6" fill="#1c1c1c"/><circle cx="64" cy="40" r="6" fill="#1c1c1c"/><rect x="18" y="19" width="30" height="9" rx="2" fill="#bfe3ff" opacity=".7"/></svg>' +
          '<div class="login-stack">' +
            '<div class="login-source-tabs">' +
              '<button type="button" class="btn btn-primary btn-pill-source' + (state.loginSource === 'mosy' ? ' is-active' : '') + '" data-action="set-login-source" data-src="mosy">Desde Mosy</button>' +
              '<button type="button" class="btn btn-primary btn-pill-source' + (state.loginSource === 'recordnet' ? ' is-active' : '') + '" data-action="set-login-source" data-src="recordnet">Desde Recordnet</button>' +
            '</div>' +
            hubBanner +
            '<form class="login-card" id="login-form" novalidate>' +
              '<h2>Acceso exclusivo para partners</h2>' +
              '<div class="field" id="field-email">' +
                '<input type="email" id="input-email" placeholder="Email" autocomplete="username" />' +
                '<div class="field-error">Introduce un email válido.</div>' +
              '</div>' +
              '<div class="field" id="field-password">' +
                '<input type="password" id="input-password" placeholder="Contraseña" autocomplete="current-password" />' +
                '<button type="button" class="field-toggle" data-action="toggle-pass" aria-label="Mostrar contraseña">' + ICON.eye + '</button>' +
                '<div class="field-error">Introduce tu contraseña.</div>' +
              '</div>' +
              '<label class="checkbox-row"><input type="checkbox" checked /> Mantenerme conectado</label>' +
              '<button type="submit" class="btn btn-primary btn-block" id="login-submit">Iniciar sesión</button>' +
              '<button type="button" class="link forgot" data-action="open-forgot">¿Has olvidado la contraseña?</button>' +
            '</form>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function screenSearch(notFoundQuery) {
    var errorHtml = notFoundQuery
      ? '<div class="search-not-found">No se ha encontrado ninguna reserva. Recuerda introducir el número completo o probar con el número de confirmación de Record go.</div>'
      : '';
    return (
      '<div class="page">' +
        bannerHtml('Partner Portal', false) +
        '<div class="page-body">' +
          '<div class="center-col">' +
            '<form class="card search-card" id="search-form">' +
              '<h2>Número de referencia de la reserva</h2>' +
              '<p>Introduce tu número de referencia para acceder al detalle de la reserva.</p>' +
              '<div class="field" id="field-ref">' +
                '<input type="text" id="input-ref" placeholder="Ej: 8293713-1"' + (notFoundQuery ? ' value="' + esc(notFoundQuery) + '"' : '') + ' />' +
                '<div class="field-error">Introduce un número de referencia.</div>' +
              '</div>' +
              errorHtml +
              '<button type="submit" class="btn btn-primary btn-block">Consultar reserva</button>' +
            '</form>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function statusBadgeClass(estado) {
    if (estado === 'No Show') return 'badge-amber';
    if (estado === 'Finalizada') return 'badge-gray';
    return 'badge-green';
  }

  function screenResults() {
    var rows = state.lastResults || APP_DATA.bookings;
    var trs = rows.map(function (b) {
      return (
        '<tr>' +
          '<td class="ref-link">' + b.referencia + '</td>' +
          '<td class="ref-link">' + b.reservaBroker + '</td>' +
          '<td><span class="badge ' + statusBadgeClass(b.estado) + '">' + b.estado +
            '<span class="badge-info-dot" data-action="show-tooltip" data-msg="La reserva se ha cerrado y se ha abierto el contrato en delegación.">' + ICON.info + '</span>' +
          '</span></td>' +
          '<td>' + esc(b.cliente) + '</td>' +
          '<td>' + b.recogidaFecha + '</td>' +
          '<td>' + b.devolucionFecha + '</td>' +
          '<td>' + b.delegacionRecogida + '</td>' +
          '<td><button class="btn btn-outline-red" data-action="go-booking" data-id="' + b.id + '">Ver reserva</button></td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="page">' +
        bannerHtml('Partner Portal', true) +
        '<div class="page-body tight">' +
          '<div class="card results-card">' +
            '<div class="table-scroll">' +
              '<table class="data-table">' +
                '<thead><tr>' +
                  '<th>Nº referencia</th><th>Nº reserva</th><th>Estado</th><th>Nombre cliente</th>' +
                  '<th>Fecha y hora de recogida</th><th>Fecha y hora de devolución</th><th>Delegación</th><th></th>' +
                '</tr></thead>' +
                '<tbody>' + trs + '</tbody>' +
              '</table>' +
            '</div>' +
          '</div>' +
          '<div class="results-actions">' +
            '<button class="btn btn-primary" data-action="go-search">Realizar otra búsqueda</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  var TABS = [
    { key: 'reserva', label: 'Detalle de la reserva' },
    { key: 'contrato', label: 'Detalles del contrato' },
    { key: 'cargos', label: 'Cargos y devoluciones' },
    { key: 'facturas', label: 'Ver facturas' },
    { key: 'danos', label: 'Ver daños' },
    { key: 'anexos', label: 'Ver contrato y anexos' }
  ];

  function screenBooking(id, tab) {
    var b = findBooking(id);
    if (!b) {
      return '<div class="page"><div class="page-body"><div class="empty-state">No se ha encontrado la reserva.<br><button class="btn btn-primary" style="margin-top:16px" data-action="go-search">Volver al buscador</button></div></div></div>';
    }
    tab = tab || 'reserva';

    var tabsHtml = TABS.map(function (t) {
      return '<button class="tab-btn' + (t.key === tab ? ' active' : '') + '" data-action="go-tab" data-id="' + id + '" data-tab="' + t.key + '">' + t.label + '</button>';
    }).join('');

    return (
      '<div class="page">' +
        bannerHtml('Partner Portal', true) +
        '<div class="tabs-bar"><div class="tabs-bar-inner">' + tabsHtml + '</div></div>' +
        '<div class="page-body tight">' +
          '<div class="card detail-card">' +
            tabContent(b, tab) +
          '</div>' +
          '<div class="detail-footer-actions">' +
            '<button class="btn btn-primary" data-action="go-search">Realizar otra búsqueda</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function infoBox(label, value, editable) {
    return (
      '<div class="info-box"><div class="label">' + label + '</div>' +
        '<div class="value"><span>' + value + '</span>' + (editable ? '<span class="pencil">' + ICON.pencil + '</span>' : '') + '</div>' +
      '</div>'
    );
  }

  function statusPillClass(estado) {
    if (estado === 'No Show') return 'status-pill status-pill--warning';
    if (estado === 'Finalizada') return 'status-pill status-pill--neutral';
    return 'status-pill';
  }

  function detailHead(b) {
    return (
      '<div class="detail-head">' +
        '<div><h3>Reserva: ' + b.reservaId + '</h3>' +
          '<div class="sub">Reserva broker: <a href="#" onclick="return false;">' + b.reservaBroker + '</a></div>' +
        '</div>' +
        '<div class="detail-head-right">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-action="open-xml" data-id="' + b.id + '">' + ICON.code + ' Ver XML</button>' +
          '<span class="' + statusPillClass(b.estado) + '">' + b.estado + '</span>' +
        '</div>' +
      '</div>'
    );
  }

  function hourOptions(current) {
    var out = '';
    for (var h = 0; h < 24; h++) out += '<option value="' + h + '"' + (h === current ? ' selected' : '') + '>' + pad2(h) + '</option>';
    return out;
  }
  function minuteOptions(current) {
    var mins = [0, 15, 30, 45];
    if (mins.indexOf(current) === -1) mins.push(current);
    mins.sort(function (a, b) { return a - b; });
    return mins.map(function (m) { return '<option value="' + m + '"' + (m === current ? ' selected' : '') + '>' + pad2(m) + '</option>'; }).join('');
  }

  function dateTimeBlock(b, label, raw, prefix, editing, pending) {
    if (!editing) {
      return infoBox(label, raw.date + ' | ' + pad2(raw.h) + ':' + pad2(raw.m));
    }
    var h = pending[prefix + 'h'], m = pending[prefix + 'm'];
    return (
      '<div class="info-box info-box--edit">' +
        '<div class="label">' + label + '</div>' +
        '<div class="value edit-row">' +
          '<span class="date-part">' + raw.date + ' |</span>' +
          '<select class="time-select" data-id="' + b.id + '" data-field="' + prefix + 'h">' + hourOptions(h) + '</select>' +
          '<span>:</span>' +
          '<select class="time-select" data-id="' + b.id + '" data-field="' + prefix + 'm">' + minuteOptions(m) + '</select>' +
          '<button type="button" class="icon-confirm" data-action="noop" aria-label="Cambio pendiente">' + ICON.check + '</button>' +
          '<button type="button" class="icon-cancel" data-action="reset-date-field" data-id="' + b.id + '" data-field="' + prefix + '" aria-label="Deshacer">' + ICON.close + '</button>' +
        '</div>' +
      '</div>'
    );
  }

  function tabContent(b, tab) {
    var head = detailHead(b);

    if (tab === 'reserva') {
      var editing = state.editingDatesFor === b.id;
      if (editing && !state.datesEdit[b.id]) {
        state.datesEdit[b.id] = { ph: b.recogidaRaw.h, pm: b.recogidaRaw.m, dh: b.devolucionRaw.h, dm: b.devolucionRaw.m };
      }
      var pending = state.datesEdit[b.id] || {};

      var noShowBlock = b.noShow ? (
        '<div class="section-title">Motivo No Show</div>' +
        '<div class="alert-box alert-warning">' +
          '<div class="alert-warning-head"><span>' + ICON.warning + '</span><strong>MOTIVO REGISTRADO POR MOSTRADOR</strong><span class="alert-warning-time">' + b.noShow.fecha + '</span></div>' +
          '<p>' + esc(b.noShow.texto) + '</p>' +
        '</div>'
      ) : '';

      return (
        head +
        noShowBlock +
        '<div class="section-title">Información de la reserva</div>' +
        '<div class="info-grid">' +
          infoBox('Nombre del cliente', esc(b.cliente)) +
          infoBox('ACRISS', b.acriss) +
          infoBox('Sell Code', b.sellCode) +
          infoBox('Delegación de recogida', b.delegacionRecogida) +
          infoBox('Delegación de devolución', b.delegacionDevolucion) +
          dateTimeBlock(b, 'Fecha y hora de recogida', b.recogidaRaw, 'p', editing, pending) +
          dateTimeBlock(b, 'Fecha y hora de devolución', b.devolucionRaw, 'd', editing, pending) +
        '</div>' +
        (!editing ? '<button type="button" class="link edit-dates-link" data-action="edit-dates" data-id="' + b.id + '">' + ICON.pencil + ' Modificar horario de recogida/devolución</button>' : '') +
        (editing ? (
          '<button type="button" class="btn btn-save" data-action="save-dates" data-id="' + b.id + '">Guardar</button>' +
          '<div class="alert-box alert-note">' +
            '<strong>Nota sobre el cambio de horario</strong>' +
            '<p>Puedes modificar las horas de recogida y devolución siempre que no se altere la duración total contratada.</p>' +
          '</div>' +
          (state.dateEditError ? '<div class="alert-box alert-error"><span>' + ICON.warning + '</span><div><strong>No se puede guardar el horario</strong><p>' + esc(state.dateEditError) + '</p></div></div>' : '')
        ) : '') +
        '<div class="info-grid">' + infoBox('Nº de vuelo', b.nVuelo, true) + '</div>' +
        '<div class="section-title">Cargos</div>' +
        '<div class="charge-box">' +
          '<div class="row-total"><span>Importe prepagado broker</span><span class="amount">' + b.cargosReserva.prepagadoBroker + '</span></div>' +
          '<div class="row-total row-total--muted"><span>Importe a pagar en mostrador<br><span class="charge-sub">' + esc(b.cargosReserva.mostradorDetalle) + '</span></span><span class="amount">' + b.cargosReserva.mostradorTotal + '</span></div>' +
        '</div>' +
        '<div class="terms-note">¿Necesitas revisar las condiciones aplicables a esta tarifa? Consulta los ' +
          '<a href="#" class="link-red" data-action="open-terms">Términos y Condiciones de la reserva</a>.</div>'
      );
    }

    if (tab === 'contrato') {
      var c = b.contrato;
      var vehiculosAlert = c.vehiculosAsociados ? (
        '<div class="alert-box alert-note alert-note--compact">' +
          '<strong>' + ICON.info + ' Vehículos asociados al contrato</strong>' +
          '<p>El cliente ha utilizado más de un vehículo durante este contrato. Consulta el detalle completo en ' +
            '<a href="#" class="link-red" data-action="go-tab" data-id="' + b.id + '" data-tab="anexos">Anexos</a>.</p>' +
        '</div>'
      ) : '';

      var complementosRows = c.complementosIncluidos.map(function (x) {
        return '<div class="complement-row"><strong>' + esc(x.concepto) + '</strong><span>' + esc(x.subtitulo) + '</span></div>';
      }).join('');

      var anadidoRows = c.anadidoMostrador.map(function (x) {
        return '<tr><td><strong>' + esc(x.concepto) + '</strong><br><span class="muted-sm">' + esc(x.subtitulo) + '</span></td><td>' + x.unidDias + '</td><td>' + x.dto + '</td><td>' + x.precio + '</td><td>' + x.total + '</td></tr>';
      }).join('');

      return (
        head +
        '<div class="section-title">Información del contrato</div>' +
        '<div class="info-grid">' +
          infoBox('Sell Code', c.sellCode || b.sellCode) +
          infoBox('Status del contrato', c.status) +
          infoBox('Delegación de recogida', b.delegacionRecogida) +
          infoBox('Delegación de devolución', b.delegacionDevolucion) +
          infoBox('Fecha y hora prevista de recogida', c.fechaPrevistaRecogida) +
          infoBox('Fecha y hora prevista de devolución', c.fechaPrevistaDevolucion) +
          infoBox('Fecha y hora real de recogida', c.fechaRealRecogida) +
          infoBox('Fecha y hora real de devolución', c.fechaRealDevolucion) +
          infoBox('Nombre del titular', esc(c.titular)) +
          infoBox('Nombre del conductor adicional', esc(c.conductorAdicional)) +
        '</div>' +
        '<div class="section-title">Datos del vehículo</div>' +
        '<div class="info-grid">' +
          infoBox('Categoría reservada (ACRISS)', c.categoriaReservada) +
          infoBox('Categoría entregada (ACRISS)', c.categoriaEntregada) +
          infoBox('Matrícula entregada', c.matriculaEntregada) +
          infoBox('Kilometraje (entrega)', c.kmEntrega) +
          infoBox('Kilometraje (devolución)', c.kmDevolucion) +
          infoBox('Depósito de combustible (entrega)', c.depositoEntrega) +
          infoBox('Depósito de combustible (devolución)', c.depositoDevolucion) +
        '</div>' +
        vehiculosAlert +
        '<div class="section-title">Cargos, complementos y pagos</div>' +
        '<div class="subtable-title subtable-title--sm">Complementos incluidos en el contrato</div>' +
        '<div class="complement-box">' + complementosRows + '</div>' +
        '<div class="subtable-title subtable-title--sm" style="margin-top:22px">Añadido en mostrador</div>' +
        '<div class="table-scroll"><table class="data-table"><thead><tr><th>Concepto</th><th>Unid./Días</th><th>Dto.(%)</th><th>Precio U./Día</th><th>Total</th></tr></thead><tbody>' + anadidoRows + '</tbody></table></div>' +
        '<div class="terms-note"><a href="#" class="link-red" data-action="go-tab" data-id="' + b.id + '" data-tab="cargos">Ver pagos y compensaciones en la pestaña de cobros y devoluciones</a></div>'
      );
    }

    if (tab === 'cargos') {
      return head + chargesBlock('Cargos y bloqueos', b.cargos.cargos) + chargesBlock('Devoluciones', b.cargos.devoluciones);
    }

    if (tab === 'facturas') {
      var rows = b.facturas.map(function (f) {
        return '<tr><td>' + f.fecha + '</td><td class="ref-link">' + f.factura + '</td><td>' + f.concepto + '</td><td>' + f.importe + '</td>' +
          '<td class="row-actions"><button class="btn btn-ghost btn-sm" data-action="noop">Visualizar</button><button class="btn btn-outline-red btn-sm" data-action="noop">Descargar</button></td></tr>';
      }).join('');
      return (
        head +
        '<div class="subtable-block">' +
          '<div class="subtable-title">Facturación del cliente: ' + b.reservaBroker + '</div>' +
          '<div class="table-scroll"><table class="data-table"><thead><tr><th>Fecha</th><th>Factura</th><th>Concepto</th><th>Importe</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '</div>'
      );
    }

    if (tab === 'danos') {
      var d = b.danos;
      if (d.sinIncidencias) {
        return (
          head +
          '<div class="danos-head"><div class="subtable-title">Daños: ' + b.reservaBroker + '</div><span class="chip chip-green">Sin incidencias</span></div>' +
          '<div class="danos-empty">' +
            '<h4>Vehículo sin daños ni incidencias</h4>' +
            '<p>La devolución de este vehículo se ha completado correctamente sin registrar ningún desperfecto ni cargo asociado.</p>' +
          '</div>'
        );
      }
      var dd = d.detalle;
      return (
        head +
        '<div class="danos-head"><div class="subtable-title">Daños: ' + b.reservaBroker + '</div><span class="chip chip-red">Incidencias registradas</span></div>' +
        '<div class="table-scroll"><table class="data-table"><thead><tr><th>Fecha solicitud</th><th>Fecha tasación</th><th>Documento</th><th>Matrícula</th><th>Importe</th><th></th></tr></thead><tbody>' +
          '<tr><td>' + dd.fechaSolicitud + '</td><td>' + dd.fechaTasacion + '</td><td>' + dd.documento + '</td><td>' + dd.matricula + '</td><td>' + dd.importe + '</td>' +
          '<td class="row-actions"><button class="btn btn-ghost btn-sm" data-action="noop">Visualizar</button><button class="btn btn-outline-red btn-sm" data-action="noop">Descargar</button></td></tr>' +
        '</tbody></table></div>'
      );
    }

    if (tab === 'anexos') {
      var rows2 = b.anexos.items.map(function (a) {
        return '<tr><td>' + a.fecha + '</td><td><strong>' + a.doc + '</strong><br><span class="muted-sm">' + a.label + '</span></td>' +
          '<td class="row-actions"><button class="btn btn-ghost btn-sm" data-action="noop">Visualizar</button><button class="btn btn-outline-red btn-sm" data-action="noop">Descargar</button></td></tr>';
      }).join('');
      return (
        head +
        '<div class="subtable-block">' +
          '<div class="danos-head"><div class="subtable-title">Contrato y anexos: ' + b.reservaBroker + '</div>' +
          (b.anexos.viaVerde ? '<button type="button" class="btn btn-outline-red btn-sm" data-action="noop">Visualizar via verde</button>' : '') +
          '</div>' +
          '<div class="table-scroll"><table class="data-table"><thead><tr><th>Fecha</th><th>Documento/contrato</th><th></th></tr></thead><tbody>' + rows2 + '</tbody></table></div>' +
        '</div>'
      );
    }

    return '';
  }

  function chargesBlock(title, list) {
    var rows = list.map(function (r) {
      return '<tr><td>' + r.fecha + '</td><td class="ref-link">' + r.payment + '</td><td>' + r.tipo + '</td><td>' + r.importe + '</td>' +
        '<td><span class="icon-refund" title="Descargar">' + ICON.download + '</span></td></tr>';
    }).join('');
    return (
      '<div class="subtable-block">' +
        '<div class="subtable-title">' + title + '</div>' +
        '<div class="table-scroll"><table class="data-table"><thead><tr><th>Date</th><th>Payment</th><th>Payment Type</th><th>Total Amount</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '</div>'
    );
  }

  /* ---------------- Router ---------------- */
  var routes = {
    '': screenLogin,
    'login': screenLogin,
    'search': screenSearch,
    'results': screenResults
  };

  function render() {
    qs('#header-root').innerHTML = renderHeader();
    qs('#footer-root').innerHTML = renderFooter();

    var hash = window.location.hash.replace(/^#\/?/, '');
    var parts = hash.split('/').filter(Boolean);

    var html;
    if (parts[0] === 'booking' && parts[1]) {
      html = screenBooking(parts[1], parts[2]);
    } else {
      var key = parts[0] || '';
      var fn = routes[key] || screenLogin;
      html = fn();
    }
    qs('#app').innerHTML = html;
    bindFooterAccordion();
    window.scrollTo(0, 0);
  }

  /* ---------------- Modals ---------------- */
  function openOverlay(innerHtml) {
    var root = qs('#overlay-root');
    root.innerHTML = '<div class="overlay" data-action="overlay-bg">' + innerHtml + '</div>';
  }
  function closeOverlay() { qs('#overlay-root').innerHTML = ''; }

  function openForgotModal() {
    openOverlay(
      '<div class="modal" role="dialog">' +
        '<button class="modal-close" data-action="close-modal">' + ICON.close + '</button>' +
        '<div class="modal-icon">' + ICON.lock + '</div>' +
        '<h3>¿Has olvidado la contraseña?</h3>' +
        '<p>Para recuperar el acceso a tu cuenta de partner, envíanos un correo electrónico indicando tus datos a:</p>' +
        '<div class="highlight-box">' + APP_DATA.supportEmail + '</div>' +
      '</div>'
    );
  }

  function openLangModal() {
    var options = APP_DATA.languages.map(function (l) {
      var active = state.lang === l.code;
      return (
        '<button class="lang-option' + (active ? ' active' : '') + '" data-action="set-lang" data-code="' + l.code + '">' +
          '<span class="flag">' + flagSvg(l.flag) + '</span>' + l.label +
          (active ? '<span class="check">' + ICON.check + '</span>' : '') +
        '</button>'
      );
    }).join('');
    openOverlay(
      '<div class="modal modal-lang" role="dialog">' +
        '<div class="modal-lang-header"><h4>Selecciona tu idioma</h4><button class="modal-close" style="position:static" data-action="close-modal">' + ICON.close + '</button></div>' +
        options +
      '</div>'
    );
  }

  function openTermsModal() {
    openOverlay(
      '<div class="modal modal-terms" role="dialog">' +
        '<div class="terms-head">Términos y condiciones generales' +
          '<button class="modal-close" data-action="close-modal">' + ICON.close + '</button>' +
        '</div>' +
        '<div class="terms-body">' + APP_DATA.termsAndConditions + '</div>' +
        '<div class="terms-foot"><button class="btn btn-primary" data-action="close-modal">Volver</button></div>' +
      '</div>'
    );
  }

  function openXmlModal(b) {
    var rows = b.xml.map(function (x, i) {
      return (
        '<tr>' +
          '<td><button type="button" class="icon-eye-btn" data-action="view-xml" data-id="' + b.id + '" data-index="' + i + '">' + ICON.eye + '</button></td>' +
          '<td>' + b.reservaBroker + '</td>' +
          '<td>' + x.bookingId + '</td>' +
          '<td><span class="chip ' + (x.status === 'OK' ? 'chip-green' : 'chip-red') + '">' + x.status + '</span></td>' +
          '<td>' + x.fecha + '</td>' +
        '</tr>'
      );
    }).join('');
    openOverlay(
      '<div class="modal modal-xml" role="dialog">' +
        '<button class="modal-close" data-action="close-modal">' + ICON.close + '</button>' +
        '<div class="table-scroll"><table class="data-table xml-table"><thead><tr><th>Opciones</th><th>Partner code</th><th>Booking ID</th><th>Status</th><th>Fecha de creación</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '</div>'
    );
  }

  function openXmlDetailModal(b, index) {
    var x = b.xml[index];
    openOverlay(
      '<div class="modal modal-xml-detail" role="dialog">' +
        '<div class="xml-detail-head">PARTNER CODE: ' + b.reservaBroker + '<button class="modal-close" data-action="close-modal">' + ICON.close + '</button></div>' +
        '<div class="xml-detail-grid">' +
          '<div class="field-ro"><label>Booking ID</label><input type="text" readonly value="' + esc(x.bookingId) + '" /></div>' +
          '<div class="field-ro"><label>Status</label><input type="text" readonly value="' + esc(x.status) + '" /></div>' +
          '<div class="field-ro"><label>Partner code</label><input type="text" readonly value="' + esc(b.reservaBroker) + '" /></div>' +
          '<div class="field-ro"><label>Creation Date</label><input type="text" readonly value="' + esc(x.fecha) + '" /></div>' +
        '</div>' +
        '<label class="xml-label">Request</label>' +
        '<textarea class="xml-textarea" readonly rows="4">' + esc(x.request) + '</textarea>' +
        '<label class="xml-label">Response</label>' +
        '<textarea class="xml-textarea" readonly rows="2">' + esc(x.response) + '</textarea>' +
      '</div>'
    );
  }

  function showToast(msg, x, y) {
    var t = el('<div class="toast">' + esc(msg) + '</div>');
    document.body.appendChild(t);
    var top = Math.max(10, y - 10);
    var left = Math.min(window.innerWidth - t.offsetWidth - 16, x + 16);
    t.style.top = top + 'px';
    t.style.left = Math.max(10, left) + 'px';
    setTimeout(function () {
      t.style.transition = 'opacity .2s ease';
      t.style.opacity = '0';
      setTimeout(function () { t.remove(); }, 200);
    }, 3200);
    function dismiss(ev) {
      if (!t.contains(ev.target)) { t.remove(); document.removeEventListener('click', dismiss); }
    }
    setTimeout(function () { document.addEventListener('click', dismiss); }, 0);
  }

  function showCenterToast(msg) {
    var t = el('<div class="toast toast-center">' + esc(msg) + '</div>');
    document.body.appendChild(t);
    t.style.left = '50%';
    t.style.top = '24px';
    t.style.transform = 'translateX(-50%)';
    setTimeout(function () {
      t.style.transition = 'opacity .25s ease';
      t.style.opacity = '0';
      setTimeout(function () { t.remove(); }, 250);
    }, 2600);
  }

  /* ---------------- Footer accordion (mobile) ---------------- */
  function bindFooterAccordion() {
    qsa('[data-footer-col]').forEach(function (col) {
      var header = qs('[data-action="toggle-footer-col"]', col);
      if (!header) return;
      header.onclick = function () {
        if (window.innerWidth > 768) return;
        col.classList.toggle('open');
      };
    });
  }

  /* ---------------- Field validation helpers ---------------- */
  function setFieldError(fieldEl, hasError) {
    fieldEl.classList.toggle('error', hasError);
    var input = qs('input', fieldEl);
    if (input) input.classList.toggle('has-error', hasError);
  }

  /* ---------------- Global click delegation ---------------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-action]');
    if (!t) {
      qsa('.tooltip-bubble.open').forEach(function (tt) { tt.remove(); });
      return;
    }
    var action = t.getAttribute('data-action');

    switch (action) {
      case 'go-home':
        go(state.user ? '#/search' : '#/login');
        break;
      case 'open-forgot':
        openForgotModal();
        break;
      case 'open-lang':
        openLangModal();
        break;
      case 'set-lang':
        state.lang = t.getAttribute('data-code');
        closeOverlay();
        render();
        break;
      case 'set-login-source':
        state.loginSource = t.getAttribute('data-src');
        render();
        break;
      case 'dismiss-hub-banner':
        state.hubBannerDismissed = true;
        render();
        break;
      case 'close-modal':
        closeOverlay();
        break;
      case 'overlay-bg':
        if (e.target === t) closeOverlay();
        break;
      case 'toggle-pass': {
        var input = qs('#input-password');
        var showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        t.innerHTML = showing ? ICON.eye : ICON.eyeOff;
        break;
      }
      case 'user-menu':
        if (!state.user) { go('#/login'); }
        break;
      case 'go-search':
        state.editingDatesFor = null;
        state.dateEditError = null;
        go('#/search');
        break;
      case 'go-booking':
        go('#/booking/' + t.getAttribute('data-id') + '/reserva');
        break;
      case 'go-tab':
        state.editingDatesFor = null;
        state.dateEditError = null;
        go('#/booking/' + t.getAttribute('data-id') + '/' + t.getAttribute('data-tab'));
        break;
      case 'open-terms':
        e.preventDefault();
        openTermsModal();
        break;
      case 'open-xml': {
        var bk = findBooking(t.getAttribute('data-id'));
        if (bk) openXmlModal(bk);
        break;
      }
      case 'view-xml': {
        var bk2 = findBooking(t.getAttribute('data-id'));
        if (bk2) openXmlDetailModal(bk2, parseInt(t.getAttribute('data-index'), 10));
        break;
      }
      case 'edit-dates': {
        var bid = t.getAttribute('data-id');
        state.editingDatesFor = bid;
        state.dateEditError = null;
        delete state.datesEdit[bid];
        render();
        break;
      }
      case 'reset-date-field': {
        var bid2 = t.getAttribute('data-id');
        var field = t.getAttribute('data-field');
        var bk3 = findBooking(bid2);
        if (bk3 && state.datesEdit[bid2]) {
          if (field === 'p') { state.datesEdit[bid2].ph = bk3.recogidaRaw.h; state.datesEdit[bid2].pm = bk3.recogidaRaw.m; }
          else { state.datesEdit[bid2].dh = bk3.devolucionRaw.h; state.datesEdit[bid2].dm = bk3.devolucionRaw.m; }
        }
        state.dateEditError = null;
        render();
        break;
      }
      case 'save-dates': {
        var bid3 = t.getAttribute('data-id');
        var bk4 = findBooking(bid3);
        var pend = state.datesEdit[bid3];
        if (bk4 && pend) {
          var before = computeRentalDays(bk4, bk4.recogidaRaw.h, bk4.recogidaRaw.m, bk4.devolucionRaw.h, bk4.devolucionRaw.m);
          var after = computeRentalDays(bk4, pend.ph, pend.pm, pend.dh, pend.dm);
          if (before !== after) {
            state.dateEditError = 'Este horario altera los días de la reserva.';
            render();
          } else {
            bk4.recogidaRaw.h = pend.ph; bk4.recogidaRaw.m = pend.pm;
            bk4.devolucionRaw.h = pend.dh; bk4.devolucionRaw.m = pend.dm;
            bk4.recogidaFecha = bk4.recogidaRaw.date + ' | ' + pad2(pend.ph) + ':' + pad2(pend.pm);
            bk4.devolucionFecha = bk4.devolucionRaw.date + ' | ' + pad2(pend.dh) + ':' + pad2(pend.dm);
            state.editingDatesFor = null;
            state.dateEditError = null;
            delete state.datesEdit[bid3];
            render();
            showCenterToast('Horario actualizado correctamente.');
          }
        }
        break;
      }
      case 'show-tooltip': {
        e.stopPropagation();
        qsa('.tooltip-bubble.open').forEach(function (tt) { tt.remove(); });
        var rect = t.getBoundingClientRect();
        showToast(t.getAttribute('data-msg'), rect.left, rect.bottom + window.scrollY);
        break;
      }
      case 'noop':
        break;
    }
  });

  /* ---------------- Change delegation (time selects) ---------------- */
  document.addEventListener('change', function (e) {
    var sel = e.target.closest('.time-select');
    if (!sel) return;
    var bid = sel.getAttribute('data-id');
    var field = sel.getAttribute('data-field');
    if (!state.datesEdit[bid]) state.datesEdit[bid] = {};
    state.datesEdit[bid][field] = parseInt(sel.value, 10);
  });

  /* ---------------- Form submit delegation ---------------- */
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'login-form') {
      e.preventDefault();
      var emailField = qs('#field-email', e.target);
      var passField = qs('#field-password', e.target);
      var email = qs('#input-email', e.target).value.trim();
      var pass = qs('#input-password', e.target).value;
      var emailOk = /\S+@\S+\.\S+/.test(email);
      var passOk = pass.length > 0;
      setFieldError(emailField, !emailOk);
      setFieldError(passField, !passOk);
      if (!emailOk || !passOk) return;

      var btn = qs('#login-submit', e.target);
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Iniciando…';
      setTimeout(function () {
        state.user = { name: APP_DATA.currentUser.name };
        go('#/search');
      }, 700);
    }

    if (e.target.id === 'search-form') {
      e.preventDefault();
      var refField = qs('#field-ref', e.target);
      var ref = qs('#input-ref', e.target).value.trim();
      var ok = ref.length > 0;
      setFieldError(refField, !ok);
      if (!ok) return;
      var matches = findBookingsByQuery(ref);
      if (matches.length === 0) matches = APP_DATA.bookings;
      if (matches.length > 0) {
        state.lastResults = matches;
        go('#/results');
      } else {
        qs('#app').innerHTML = screenSearch(ref);
      }
    }
  });

  /* ---------------- Boot ---------------- */
  window.addEventListener('hashchange', render);
  function boot() {
    if (!window.location.hash) window.location.hash = '#/login';
    render();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
