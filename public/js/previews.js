// Vistas previas en vivo: reproducen cómo verá el partner cada pantalla del microsite
// usando los textos que se están editando (idioma = último idioma tocado).
import { icons } from './icons.js';
import { esc } from './ui.js';

const LOGIN_BG = window.BO_LOGIN_BG || '/img/login-bg.svg';

export function renderPreview(pageId, ctx) {
  const T = (key, page = pageId) => {
    const src = page === pageId ? ctx.values : ctx.all[page];
    return esc(src?.[key]?.[ctx.previewLang] ?? '');
  };
  const V = (key) => ctx.values[key];
  const fn = PREVIEWS[pageId];
  return fn ? `<div class="pv">${fn({ T, V, ctx, lang: ctx.previewLang })}</div>` : '';
}

const searchAgain = (T) => `<button class="pv-btn" type="button" tabindex="-1">${T('searchButton', 'booking-results')}</button>`;
const sw = (key, current, opts) => `<div class="pv-switch" role="group" aria-label="Modo de vista previa">${opts.map(([v, l]) =>
  `<button type="button" class="${current === v ? 'on' : ''}" aria-pressed="${current === v}" data-pv="${key}:${v}">${l}</button>`).join('')}</div>`;

// Enlaza la parte final de un texto (p. ej. "Términos y Condiciones…") como en el diseño.
function linkTail(text, patterns) {
  for (const p of patterns) {
    const i = text.toLowerCase().indexOf(p.toLowerCase());
    if (i >= 0) return `${text.slice(0, i)}<a href="#" tabindex="-1" onclick="return false">${text.slice(i)}</a>`;
  }
  return text;
}

const PREVIEWS = {
  // ---------------------------------------------------------------- Login
  'login-visual': ({ T, V, ctx }) => {
    const mode = ctx.pv.mode || 'desktop';
    const bg = (mode === 'mobile' ? V('mobileImage') || V('desktopImage') : V('desktopImage')) || LOGIN_BG;
    const head = sw('mode', mode, [['desktop', 'Desktop'], ['mobile', 'Mobile'], ['mosy', 'Origen Mosy'], ['recordnet', 'Origen Recordnet']]);

    if (mode === 'mosy' || mode === 'recordnet') {
      const p = mode;
      const active = V(`${p}Active`);
      const icon = V(`${p}Icon`);
      const body = !active
        ? `<div class="pv-card pv-welcome"><p><b>Mensaje desactivado.</b> Los usuarios que lleguen desde ${p === 'mosy' ? 'Mosy' : 'Recordnet'} no lo verán.</p></div>`
        : `<div class="pv-card pv-welcome">
            <span class="pv-tag">Origen ${p === 'mosy' ? 'Mosy' : 'Recordnet'}</span>
            ${icon ? `<img class="pv-ico" src="${esc(icon)}" alt="">` : `<span style="color:var(--red);display:block;width:30px">${icons.welcome}</span>`}
            <h4>${T(`${p}Title`)}</h4>
            <p>${T(`${p}Description`)}</p>
            ${p === 'mosy'
              ? `<div class="pv-note">${V('mosyNoteIcon') ? `<img class="svg-preview" src="${esc(V('mosyNoteIcon'))}" alt="">` : `<span style="width:18px;color:var(--red)">${icons.lock}</span>`}<span>${T('mosyNote')}</span></div>`
              : `<ul>${T('recordnetRequestedData').split('\n').filter((l) => l.trim()).map((l) => `<li>${l}</li>`).join('')}</ul>
                 <button class="pv-btn" type="button" tabindex="-1">${T('recordnetCta')}</button>`}
          </div>`;
      return `<div class="stage photo" style="background-image:url('${esc(bg)}')">${head}${body}</div>`;
    }

    const narrow = mode === 'mobile' ? 'max-width:300px;margin:0 auto;' : '';
    return `<div class="stage photo" style="background-image:url('${esc(bg)}');${narrow}">
      ${head}
      <div class="pv-card pv-login">
        <h3>${T('formTitle')}</h3>
        <div class="pv-input">${T('emailText')}</div>
        <div class="pv-input">${T('passwordText')}${icons.eyeOutline}</div>
        <div class="pv-check"><i>${icons.check}</i>${T('keepConnectedText')}</div>
        <button class="pv-btn" type="button" tabindex="-1">${T('loginButtonText')}</button>
        <div class="pv-link">${T('forgotLinkText')}</div>
      </div>
    </div>`;
  },

  'login-recovery': ({ T, ctx }) => {
    const bg = ctx.all['login-visual']?.desktopImage || LOGIN_BG;
    return `<div class="stage photo dim" style="background-image:url('${esc(bg)}')">
      <div class="pv-card pv-modal">
        <span class="x">${icons.close}</span>
        <div class="lock">${icons.lock}</div>
        <h3>${T('title')}</h3>
        <p>${T('description')}</p>
        <div class="mail">${T('email')}</div>
      </div>
    </div>`;
  },

  // ---------------------------------------------------------------- Reservas
  'booking-search': ({ T }) => `<div class="stage">
      <div class="pv-card pv-search">
        <h3>${T('title')}</h3>
        <p>${T('description')}</p>
        <div class="pv-input">Ej: 8293713-1</div>
        <button class="pv-btn" type="button" tabindex="-1" style="padding:10px 32px;font-size:15px">${T('button')}</button>
      </div>
    </div>`,

  'booking-results': ({ T }) => {
    const rows = [
      ['784034158-1', 'closed', 'Jose Carlos De Aguiar Caldeira', 'Tenerife'],
      ['784034158-2', 'open', 'Darius Valeckas', 'Lanzarote'],
      ['784034160-1', 'canceled', 'Bartosz Krawczyz', 'Milán Bérgamo'],
      ['784034161-1', 'noshow', 'Laura Gómez Ruiz', 'Palma'],
    ];
    const key = { open: 'Open', canceled: 'Canceled', noshow: 'NoShow', closed: 'Closed' };
    return `<div class="stage">
      <div class="pv-card pv-results">
        <table class="pv-table">
          <thead><tr><th>${T('bookingNumber')}</th><th>Estado</th><th>${T('clientName')}</th><th>${T('pickupDate')}</th><th>${T('returnDate')}</th><th>${T('branch')}</th><th></th></tr></thead>
          <tbody>${rows.map(([ref, st, name, branch]) => `<tr>
            <td class="pv-ref">${ref}</td>
            <td><span class="pv-status st-${st}" title="${T(`desc${key[st]}`)}">${T(`status${key[st]}`)} ${icons.info}</span></td>
            <td>${name}</td><td>06-01-2025<br>17:00:00</td><td>08-01-2025<br>17:00:00</td><td>${branch}</td>
            <td><button class="pv-btn sm" type="button" tabindex="-1">${T('viewButton')}</button></td>
          </tr>`).join('')}</tbody>
        </table>
      </div>
      <button class="pv-btn" type="button" tabindex="-1">${T('searchButton')}</button>
      <small style="color:#777">Pasa el ratón por un estado para ver su descripción.</small>
    </div>`;
  },

  'booking-detail': ({ T, ctx }) => {
    const xml = !!ctx.pv.xml;
    const terms = linkTail(T('terms'), ['Términos y Condiciones', 'Terms and Conditions']);
    return `<div class="stage">
      <div class="pv-card pv-doc pv-booking">
        <div class="pv-doc-head">
          <div><strong>${T('bookingText')}: <span class="ref">RR 4RBQ</span></strong><span>${T('brokerText')}:</span></div>
          <span class="pv-badge green">${T('statusClosed', 'booking-results')}</span>
        </div>
        <div class="pv-doc-body">
          <p class="pv-sec">${T('infoText')}</p>
          <div class="pv-grid">
            <div class="pv-kv full"><small>${T('clientName')}</small><b>Bartosz Krawczyz</b></div>
            <div class="pv-kv"><small>ACRISS</small><b>MBMH</b></div>
            <div class="pv-kv"><small>Sell Code</small><b>BKG-PP</b></div>
            <div class="pv-kv"><small>${T('pickupBranch')}</small><b>Milán Bérgamo (BGY)</b></div>
            <div class="pv-kv"><small>${T('returnBranch')}</small><b>Milán Bérgamo (BGY)</b></div>
            <div class="pv-kv"><small>${T('pickupDate')}</small><b>03-06-2026 | 20:00</b></div>
            <div class="pv-kv"><small>${T('returnDate')}</small><b>08-06-2026 | 16:00</b></div>
            <div class="pv-kv"><small>${T('flightNumber')}</small><b>xxxx</b><span class="edit">${icons.pencil}</span></div>
          </div>
          <p class="pv-sec">${T('chargesText')}</p>
          <div class="pv-charges">
            <div class="row"><b>${T('totalRental')} + cobertura</b><b>108,38 €</b></div>
            <b>${T('counterExtras')}</b><br>Asiento elevador de respaldo<br>Asistencia en carretera
          </div>
          <p class="pv-terms">${terms}</p>
          <div class="pv-xml">
            <button class="pv-xml-btn" type="button" data-pv="xml:toggle" aria-expanded="${xml}">${T('xmlButton')}</button>
            ${xml ? `<div class="pv-grid" style="margin-top:10px">
              <div class="pv-kv full"><small>${T('xmlOptions')}</small><b>XML · JSON</b></div>
              <div class="pv-kv"><small>${T('xmlPartnerCode')}</small><b>BKG</b></div>
              <div class="pv-kv"><small>${T('xmlBookingId')}</small><b>784034158-1</b></div>
              <div class="pv-kv"><small>${T('xmlStatus')}</small><b>Closed</b></div>
              <div class="pv-kv"><small>${T('xmlCreatedAt')}</small><b>12-05-2026 | 09:41</b></div>
            </div>` : ''}
          </div>
        </div>
      </div>
      ${searchAgain(T)}
    </div>`;
  },

  'booking-contract': ({ T }) => {
    const para = linkTail(T('associatedParagraph'), ['Anexos', 'Annexes']);
    const lines = [['GO EASY', 'Producto básico', 6], ['SERVICIO', 'Asistencia en carretera', 1], ['COBERTURA', 'Cobertura Básica', 1]];
    return `<div class="stage" style="justify-content:flex-start">
      <div class="pv-booking" style="width:min(480px,100%)">
        <div class="pv-section-card" style="display:flex;justify-content:space-between;align-items:center">
          <strong style="font-size:13px">${T('contractText')}: <span style="color:var(--red)">CON-BGY-998234</span></strong>
          <span class="pv-badge green">${T('statusClosed', 'booking-results')}</span>
        </div>
        <div class="pv-section-card">
          <p class="pv-sec">${T('infoText')}</p>
          <div class="pv-grid">
            <div class="pv-kv"><small>${T('holderName')}</small><b>Bartosz Krawczyz</b></div>
            <div class="pv-kv"><small>${T('driverName')}</small><b>Bartosz Krawczyz</b></div>
            <div class="pv-kv"><small>Sell Code</small><b>BKG-PP</b></div>
            <div class="pv-kv"><small>${T('pickupBranch')}</small><b>Milán Bérgamo (BGY)</b></div>
            <div class="pv-kv"><small>${T('returnBranch')}</small><b>Milán Bérgamo (BGY)</b></div>
            <div class="pv-kv"><small>${T('plannedPickup')}</small><b>03-06-2026 | 20:00</b></div>
            <div class="pv-kv"><small>${T('plannedReturn')}</small><b>08-06-2026 | 16:00</b></div>
            <div class="pv-kv"><small>${T('actualPickup')}</small><b>03-06-2026 | 19:35</b></div>
            <div class="pv-kv"><small>${T('actualReturn')}</small><b>08-06-2026 | 15:00</b></div>
          </div>
        </div>
        <div class="pv-section-card">
          <p class="pv-sec">${T('vehicleText')}</p>
          <div class="pv-grid">
            <div class="pv-kv"><small>${T('bookedCategory')}</small><b>MBMH</b></div>
            <div class="pv-kv"><small>${T('deliveredCategory')}</small><b>MBMH</b></div>
            <div class="pv-kv"><small>${T('plate')}</small><b>1234-XYZ</b></div>
            <div class="pv-kv"><small>${T('kmOut')}</small><b>12.450 km</b></div>
            <div class="pv-kv"><small>${T('kmIn')}</small><b>13.450 km</b></div>
            <div class="pv-kv"><small>${T('fuelOut')}</small><b>8/8 octavos (Completo)</b></div>
            <div class="pv-kv"><small>${T('fuelIn')}</small><b>8/8 octavos (Completo)</b></div>
          </div>
          <div class="pv-alert"><b>${T('associatedVehicles')}</b>${para}</div>
        </div>
        <div class="pv-section-card">
          <p class="pv-sec">${T('chargesText')}</p>
          <p style="font-weight:700;margin:0 0 6px">${T('includedExtras')}</p>
          <table class="pv-mini"><thead><tr><th>Concepto</th><th>Unid.</th><th>Dto.(%)</th><th>Precio U.</th><th>Total</th></tr></thead>
            <tbody>${lines.map(([a, b, n]) => `<tr><td><b>${a}</b><br>${b}</td><td>${n}</td><td>0.00</td><td>0.00 €</td><td>0.00 €</td></tr>`).join('')}</tbody></table>
          <p style="font-weight:700;margin:10px 0 6px">${T('counterAdded')}</p>
          <table class="pv-mini"><tbody><tr><td><b>EXTRA</b><br>Asiento elevador</td><td>1</td><td>0.00</td><td>18.00 €</td><td>18.00 €</td></tr></tbody></table>
          <div class="pv-totals">
            <div><span>${T('totalAmount')}</span><b>126,38 €</b></div>
            <div><span>${T('paidAmount')}</span><b>108,38 €</b></div>
            <div class="pending"><span>${T('pendingAmount')}</span><b>18,00 €</b></div>
          </div>
          <p class="pv-foot">* ${T('footnote')}</p>
        </div>
      </div>
      ${searchAgain(T)}
    </div>`;
  },

  'booking-charges': ({ T }) => {
    const table = (p, rows) => `<div class="pv-tbl"><table>
      <thead><tr><th>${T(`${p}Date`)}</th><th>${T(`${p}Payment`)}</th><th>${T(`${p}Type`)}</th><th>${T(`${p}Total`)}</th><th></th></tr></thead>
      <tbody>${rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td><span class="pv-pdf">${icons.pdf}</span></td></tr>`).join('')}</tbody>
    </table></div>`;
    return `<div class="stage">
      <div class="pv-card pv-doc"><div class="pv-doc-body" style="padding:30px 36px">
        <p class="pv-sub">${T('chargesTitle')}</p>
        ${table('charges', [['17-06-2025 02:00:00', '2037922843', 'Hold', '600,00 €'], ['18-06-2025 02:00:00', '2034201804', 'Sale', '123,71 €']])}
        <p class="pv-sub" style="margin-top:24px">${T('refundsTitle')}</p>
        ${table('refunds', [['17-06-2025 02:00:00', '2037922843', 'Unblock', '-600,00 €'], ['18-06-2025 02:00:00', '2034201804', 'Sale', '-12,00 €']])}
      </div></div>
      ${searchAgain(T)}
    </div>`;
  },

  'booking-invoices': ({ T }) => `<div class="stage">
      <div class="pv-card pv-doc">
        <div class="pv-doc-head"><strong>${T('billingText')}: <span class="ref">784034158-1</span></strong></div>
        <div class="pv-doc-body"><div class="pv-tbl"><table>
          <thead><tr><th>${T('date')}</th><th>${T('invoice')}</th><th>${T('amount')}</th><th></th></tr></thead>
          <tbody>${[['17-06-2025 02:00:00', '6978', '123,71 €'], ['18-06-2025 02:00:00', '5698', '12,00 €']].map((r) => `<tr>
            <td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td>
            <td><div class="btns"><span class="pv-chip grey">${T('viewButton')}</span><span class="pv-chip red">${T('downloadButton')}</span></div></td></tr>`).join('')}</tbody>
        </table></div></div>
      </div>
      ${searchAgain(T)}
    </div>`,

  'booking-damages': ({ T, ctx }) => {
    const mode = ctx.pv.damages || 'with';
    const body = mode === 'with'
      ? `<div class="pv-tbl"><table>
          <thead><tr><th>${T('requestDate')}</th><th>${T('appraisalDate')}</th><th>${T('document')}</th><th>${T('plate')}</th><th>${T('amount')}</th><th></th></tr></thead>
          <tbody><tr><td>17-06-2025<br>02:00:00</td><td>17-06-2025<br>02:00:00</td><td>Tasación</td><td>5478 LMN</td><td>123,71 €</td>
            <td><div class="btns"><span class="pv-chip grey">${T('viewButton')}</span><span class="pv-chip red">${T('downloadButton')}</span></div></td></tr></tbody>
        </table></div>`
      : `<div class="pv-empty"><div class="ok">${icons.check}</div><h4>${T('noDamageTitle')}</h4><p>${T('noDamageText')}</p></div>`;
    return `<div class="stage">
      ${sw('damages', mode, [['with', 'Con daños'], ['without', 'Sin daños']])}
      <div class="pv-card pv-doc">
        <div class="pv-doc-head"><strong>${T('damagesText')}: <span class="ref">784034158-1</span></strong>
          <span class="pv-badge ${mode === 'with' ? 'pink' : 'okay'}">${mode === 'with' ? T('registered') : T('none')}</span></div>
        <div class="pv-doc-body">${body}</div>
      </div>
      ${searchAgain(T)}
    </div>`;
  },

  'booking-annexes': ({ T }) => `<div class="stage">
      <div class="pv-card pv-doc">
        <div class="pv-doc-head"><strong>${T('title')}: <span class="ref">784034158-1</span></strong></div>
        <div class="pv-doc-body"><div class="pv-tbl"><table>
          <thead><tr><th>${T('date')}</th><th>${T('document')}</th><th></th></tr></thead>
          <tbody>${[['17-06-2025 02:00:00', 'CON-BGY-998234', '(Contrato Principal)'], ['18-06-2025 02:00:00', 'ANX-BGY-998234-01', '(Anexo de Condiciones y Daños Previos)']].map((r) => `<tr>
            <td>${r[0]}</td><td><b>${r[1]}</b><br>${r[2]}</td>
            <td><div class="btns"><span class="pv-chip ghost">${T('viaVerde')}</span><span class="pv-chip grey">${T('viewButton')}</span><span class="pv-chip red">${T('downloadButton')}</span></div></td></tr>`).join('')}</tbody>
        </table></div></div>
      </div>
      ${searchAgain(T)}
    </div>`,
};
