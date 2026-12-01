// Iconos SVG en línea (trazo heredado de currentColor).
const s = (body, extra = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${body}</svg>`;

export const icons = {
  logo: `<svg viewBox="0 0 40 30" aria-hidden="true"><text x="0" y="22" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="24" fill="currentColor">Re</text><circle cx="30.5" cy="27" r="2.3" fill="currentColor"/></svg>`,
  watermark: `<svg viewBox="0 0 400 270" aria-hidden="true"><text x="0" y="245" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="320" letter-spacing="-12" fill="#f1e4e5">Re</text><circle cx="312" cy="262" r="32" fill="#f1e4e5"/></svg>`,
  user: s('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3.2"/><path d="M6.2 18.4c1.3-2.3 3.4-3.6 5.8-3.6s4.5 1.3 5.8 3.6"/>'),
  car: s('<circle cx="12" cy="12" r="10"/><path d="M7 14.5v-2.2l1.3-2.9c.2-.5.7-.8 1.2-.8h5c.5 0 1 .3 1.2.8l1.3 2.9v2.2"/><path d="M6.6 12.3h10.8"/><path d="M7 14.5h10M8 14.5v1.3M16 14.5v1.3"/>'),
  chevron: s('<path d="M6 9l6 6 6-6"/>', 'stroke-width="2.4"'),
  eye: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 5C6.5 5 2.7 9.3 1.5 12c1.2 2.7 5 7 10.5 7s9.3-4.3 10.5-7C21.3 9.3 17.5 5 12 5zm0 11.5A4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 0 1 0 9z"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/></svg>`,
  eyeOutline: s('<path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/>'),
  cloud: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19 10.1A7 7 0 0 0 5.6 8.4 5.5 5.5 0 0 0 6 19.3h12.5a4.6 4.6 0 0 0 .5-9.2zM13 14v3.5h-2V14H8l4-4 4 4h-3z"/></svg>`,
  check: s('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="3"'),
  checkCircle: s('<circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5" stroke-width="2.4"/>'),
  alert: s('<circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 16.5v.5" stroke-width="2.4"/>'),
  logout: s('<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M15 8l4 4-4 4M19 12H9"/>', 'stroke-width="2.2"'),
  lock: s('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2"/>', 'stroke-width="2"'),
  close: s('<path d="M6 6l12 12M18 6L6 18"/>', 'stroke-width="2.4"'),
  info: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#fff"/><path d="M12 10.5v6M12 7.5v.5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`,
  pdf: s('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 14h6M9 17h4"/>', 'stroke-width="2"'),
  pencil: s('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  menu: s('<path d="M4 7h16M4 12h16M4 17h16"/>', 'stroke-width="2"'),
  flagES: `<svg viewBox="0 0 16 16" aria-hidden="true"><clipPath id="fe"><circle cx="8" cy="8" r="8"/></clipPath><g clip-path="url(#fe)"><rect width="16" height="16" fill="#c60b1e"/><rect y="4" width="16" height="8" fill="#ffc400"/></g></svg>`,
  flagEN: `<svg viewBox="0 0 16 16" aria-hidden="true"><clipPath id="fg"><circle cx="8" cy="8" r="8"/></clipPath><g clip-path="url(#fg)"><rect width="16" height="16" fill="#012169"/><path d="M0 0l16 16M16 0L0 16" stroke="#fff" stroke-width="3"/><path d="M0 0l16 16M16 0L0 16" stroke="#c8102e" stroke-width="1.2"/><path d="M8 0v16M0 8h16" stroke="#fff" stroke-width="4.5"/><path d="M8 0v16M0 8h16" stroke="#c8102e" stroke-width="2.5"/></g></svg>`,
  welcome: s('<circle cx="12" cy="12" r="10"/><path d="M8 12.5l2.5 2.5L16 9.5" stroke-width="2"/>'),
};
