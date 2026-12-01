// Definición compartida (servidor + navegador) de todo lo configurable en el BackOffice.
// Cada página agrupa tarjetas; cada tarjeta, campos. Los campos de texto son bilingües (es/en)
// y los de imagen / svg / interruptor no dependen del idioma.

export const LANGS = ['es', 'en'];

export const ROLES = [
  { id: 'superadmin', label: 'Superadmin' },
  { id: 'admin', label: 'Admin' },
  { id: 'callcenter', label: 'Callcenter' },
  { id: 'pricing', label: 'Pricing' },
];

export const STATUSES = [
  { id: 'active', label: 'Activado' },
  { id: 'inactive', label: 'Desactivado' },
];

// Qué roles pueden entrar en cada área del BackOffice.
export const ACCESS = {
  users: ['superadmin', 'admin'],
  customize: ['superadmin', 'admin', 'callcenter', 'pricing'],
};

// --- Ayudantes para declarar campos --------------------------------------------------
const t = (key, label, es, en, opts = {}) => ({ key, label, type: 'text', i18n: true, def: { es, en }, ...opts });
const ta = (key, label, es, en, opts = {}) => ({ key, label, type: 'textarea', i18n: true, def: { es, en }, ...opts });
const img = (key, label) => ({ key, label, type: 'image', i18n: false, def: '' });
const svg = (key, label, opts = {}) => ({ key, label, type: 'svg', i18n: false, def: '', ...opts });
const toggle = (key, label, def = true) => ({ key, label, type: 'toggle', i18n: false, def });
const heading = (label) => ({ type: 'heading', label });
const divider = () => ({ type: 'divider' });
const group = (label, cols, fields) => ({ type: 'group', label, cols, fields });

export const PAGES = {
  // ============================== LOGIN ==============================
  'login-visual': {
    section: 'login',
    title: 'Personalizar Login',
    layout: 'side',
    cards: [
      {
        id: 'visual',
        title: 'Configuración - Visual Login',
        cols: 2,
        fields: [
          img('desktopImage', 'Imagen Desktop'),
          img('mobileImage', 'Imagen Mobile'),
          divider(),
          t('formTitle', 'Texto título del formulario', 'Acceso exclusivo para partners', 'Exclusive access for partners', { span: 2 }),
          t('emailText', 'Texto email', 'Email', 'Email'),
          t('passwordText', 'Texto contraseña', 'Contraseña', 'Password'),
          t('keepConnectedText', 'Texto opción “mantenerse conectado”', 'Mantenerse conectado', 'Keep me signed in', { span: 2 }),
          t('loginButtonText', 'Texto Botón Iniciar Sesión', 'Iniciar sesión', 'Sign in'),
          t('forgotLinkText', 'Texto enlace contraseña olvidada', '¿Has olvidado la contraseña?', 'Forgot your password?'),
        ],
      },
    ],
    after: {
      title: 'Mensajes de bienvenida según origen',
      cards: [
        {
          id: 'mosy',
          title: 'Mensaje de bienvenida - Origen Mosy',
          variant: 'sub',
          toggleKey: 'mosyActive',
          cols: 1,
          fields: [
            toggle('mosyActive', 'Activo'),
            svg('mosyIcon', 'Icono del mensaje'),
            t('mosyTitle', 'Texto título de bienvenida', 'Te damos la bienvenida a Partners Hub', 'Welcome to Partners Hub'),
            ta('mosyDescription', 'Texto descripción',
              'El acceso para brókers de Record go ahora está en Partners Hub, nuestra nueva plataforma para consultar y gestionar tus reservas.',
              'Broker access to Record go is now on Partners Hub, our new platform to view and manage your bookings.'),
            heading('Texto nota de credenciales'),
            svg('mosyNoteIcon', 'Icono del mensaje', { light: true }),
            ta('mosyNote', '',
              'Puedes iniciar sesión con las mismas credenciales de siempre.',
              'You can sign in with the same credentials as always.'),
          ],
        },
        {
          id: 'recordnet',
          title: 'Mensaje de bienvenida - Origen Recordnet',
          variant: 'sub',
          toggleKey: 'recordnetActive',
          cols: 1,
          fields: [
            toggle('recordnetActive', 'Activo'),
            svg('recordnetIcon', 'Icono del mensaje'),
            t('recordnetTitle', 'Texto título de bienvenida', 'Te damos la bienvenida a Partners Hub', 'Welcome to Partners Hub'),
            ta('recordnetDescription', 'Texto descripción',
              'Hemos creado Partners Hub, la nueva plataforma para consultar y gestionar tus reservas de Record go. Para acceder necesitarás nuevas credenciales. Escribe al equipo de Partnership a partnership@recordrentacar.com indicando:',
              'We have created Partners Hub, the new platform to view and manage your Record go bookings. You will need new credentials to access it. Write to the Partnership team at partnership@recordrentacar.com including:'),
            ta('recordnetRequestedData', 'Texto datos solicitados (uno a uno)',
              'Nombre y apellidos\nEmpresa / agencia\nCódigo de cliente o de agente (si lo tienes)\nEmail y teléfono de contacto',
              'Full name\nCompany / agency\nCustomer or agent code (if you have one)\nContact email and phone number',
              { rows: 4 }),
            t('recordnetCta', 'Texto botón cta', 'Solicitar credenciales', 'Request credentials'),
          ],
        },
      ],
    },
  },

  'login-recovery': {
    section: 'login',
    title: 'Personalizar Login',
    layout: 'side',
    cards: [
      {
        id: 'recovery',
        title: 'Configuración - Modal recuperación contraseña',
        cols: 1,
        fields: [
          t('title', 'Texto título del formulario', '¿Has olvidado la contraseña?', 'Forgot your password?'),
          ta('description', 'Texto descriptivo',
            'Para recuperar el acceso a tu cuenta de partner, envíanos un correo electrónico indicando tus datos a:',
            'To recover access to your partner account, send us an email with your details to:', { rows: 3 }),
          t('email', 'Texto email', 'partnership@recordrentacar.com', 'partnership@recordrentacar.com'),
        ],
      },
    ],
  },

  // ============================== RESERVAS ==============================
  'booking-search': {
    section: 'reservas',
    title: 'Personalizar buscador de reserva',
    layout: 'side',
    cards: [
      {
        id: 'search',
        title: 'Configuración - Buscador de reserva',
        cols: 1,
        fields: [
          t('title', 'Texto título del formulario', 'Número de referencia de la reserva', 'Booking reference number'),
          ta('description', 'Texto descriptivo',
            'Introduce tu número de referencia para acceder al detalle de la reserva.',
            'Enter your reference number to access the booking details.', { rows: 3 }),
          t('button', 'Botón de búsqueda', 'Consultar reserva', 'Check booking'),
        ],
      },
    ],
  },

  'booking-results': {
    section: 'reservas',
    title: 'Personalizar listado de reserva',
    layout: 'stack',
    cards: [
      {
        id: 'results',
        title: 'Configuración - Listado de resultados',
        cols: 3,
        fields: [
          t('bookingNumber', 'Texto Nº de reserva', 'Nº de reserva', 'Booking no.'),
          t('clientName', 'Texto nombre del cliente', 'Nombre cliente', 'Customer name'),
          t('pickupDate', 'Texto fecha y hora de recogida', 'Fecha y hora de recogida', 'Pick-up date and time'),
          t('returnDate', 'Fecha y hora de devolución', 'Fecha y hora de devolución', 'Return date and time'),
          t('branch', 'Texto delegación', 'Delegación', 'Branch'),
          t('viewButton', 'Botón “ver reserva”', 'Ver reserva', 'View booking'),
          t('searchButton', 'Botón de búsqueda', 'Realizar otra búsqueda', 'New search'),
          group('Estado', 4, [
            t('statusOpen', 'Open', 'Pendiente', 'Pending', { dot: 'open' }),
            t('statusCanceled', 'Canceled', 'Cancelada', 'Cancelled', { dot: 'canceled' }),
            t('statusNoShow', 'No show', 'No show', 'No show', { dot: 'noshow' }),
            t('statusClosed', 'Closed', 'Cumplida', 'Completed', { dot: 'closed' }),
          ]),
          group('Descripción estados', 4, [
            ta('descOpen', 'Open', 'Reserva confirmada y pendiente de servir.', 'Booking confirmed and pending service.'),
            ta('descCanceled', 'Canceled', 'La reserva ha sido cancelada y no se ha abierto contrato.', 'The booking has been cancelled and no contract was opened.'),
            ta('descNoShow', 'No show', 'El cliente no se ha presentado o al presentarse no ha retirado el coche.', 'The customer did not show up or did not collect the car.'),
            ta('descClosed', 'Closed', 'La reserva se ha cerrado y se ha abierto el contrato en delegación.', 'The booking has been closed and the contract was opened at the branch.'),
          ]),
        ],
      },
    ],
  },

  'booking-detail': {
    section: 'reservas',
    sub: 'detalle',
    title: 'Personalizar “ver reserva”',
    layout: 'stack',
    cards: [
      {
        id: 'detail',
        title: 'Configuración - Detalle de reserva',
        cols: 3,
        fields: [
          t('menuText', 'Texto menú detalle de reserva', 'Detalle de reserva', 'Booking details'),
          t('bookingText', 'Texto reserva', 'Reserva', 'Booking'),
          t('brokerText', 'Texto reserva broker', 'Reserva broker', 'Broker booking'),
          heading('Información de la reserva'),
          t('infoText', 'Texto información de la reserva', 'Información de la reserva', 'Booking information'),
          t('clientName', 'Texto nombre del cliente', 'Nombre del cliente', 'Customer name'),
          t('pickupBranch', 'Texto delegación de recogida', 'Delegación de recogida', 'Pick-up branch'),
          t('returnBranch', 'Texto delegación de devolución', 'Delegación de devolución', 'Return branch'),
          t('pickupDate', 'Texto fecha y hora de recogida', 'Fecha y hora de recogida', 'Pick-up date and time'),
          t('returnDate', 'Texto fecha y hora de devolución', 'Fecha y hora de devolución', 'Return date and time'),
          t('flightNumber', 'Texto nº de vuelo', 'Nº de vuelo', 'Flight no.'),
          heading('Cargos'),
          t('chargesText', 'Texto cargos', 'Cargos', 'Charges'),
          t('totalRental', 'Texto total alquiler', 'Total alquiler', 'Rental total'),
          t('counterExtras', 'Texto extras a pagar en mostrador', 'Extras a pagar en mostrador', 'Extras payable at the counter'),
          t('terms', 'Texto términos y condiciones',
            '¿Necesitas revisar las condiciones aplicables a esta tarifa? Consulta los Términos y Condiciones de la reserva.',
            'Need to review the conditions that apply to this rate? See the booking Terms and Conditions.', { span: 3 }),
          heading('Nota motivo “No Show”'),
          t('noShowReason', 'Texto motivo No Show', 'Motivo No Show', 'No Show reason'),
          t('counterReason', 'Texto motivo registrador por mostrador', 'Motivo registrado por mostrador', 'Reason recorded at the counter'),
        ],
      },
      {
        id: 'xml',
        title: 'Configuración - Ver XML',
        cols: 3,
        fields: [
          t('xmlButton', 'Texto botón “Ver XML”', '</> Ver XML', '</> View XML'),
          t('xmlOptions', 'Texto opciones', 'Opciones', 'Options'),
          t('xmlPartnerCode', 'Texto partner code', 'Partner code', 'Partner code'),
          t('xmlBookingId', 'Texto Booking ID', 'Booking ID', 'Booking ID'),
          t('xmlStatus', 'Texto status', 'Status', 'Status'),
          t('xmlCreatedAt', 'Texto fecha de creación', 'Fecha de creación', 'Creation date'),
        ],
      },
    ],
  },

  'booking-contract': {
    section: 'reservas',
    sub: 'contrato',
    title: 'Personalizar “ver reserva”',
    layout: 'stack',
    cards: [
      {
        id: 'contract',
        title: 'Configuración - Detalle de contrato',
        cols: 3,
        fields: [
          t('menuText', 'Texto menú detalle de contrato', 'Detalle de contrato', 'Contract details'),
          t('contractText', 'Texto contrato', 'Contrato', 'Contract'),
          heading('Información del contrato'),
          t('infoText', 'Texto información del contrato', 'Información del contrato', 'Contract information'),
          t('holderName', 'Texto nombre del titular', 'Nombre del titular', 'Holder name'),
          t('driverName', 'Texto nombre del conductor', 'Nombre del conductor', 'Driver name'),
          t('pickupBranch', 'Texto delegación de recogida', 'Delegación de recogida', 'Pick-up branch'),
          t('returnBranch', 'Texto delegación de devolución', 'Delegación de devolución', 'Return branch'),
          t('plannedPickup', 'Texto fecha y hora prevista de recogida', 'Fecha y hora prevista de recogida', 'Scheduled pick-up date and time'),
          t('plannedReturn', 'Texto fecha y hora prevista de devolución', 'Fecha y hora prevista de devolución', 'Scheduled return date and time'),
          t('actualPickup', 'Texto fecha y hora real de recogida', 'Fecha y hora real de recogida', 'Actual pick-up date and time'),
          t('actualReturn', 'Texto fecha y hora real de devolución', 'Fecha y hora real de devolución', 'Actual return date and time'),
          heading('Datos del vehículo'),
          t('vehicleText', 'Texto datos del vehículo', 'Datos del vehículo', 'Vehicle details'),
          t('bookedCategory', 'Texto categoria reservada (ACRISS)', 'Categoría reservada (ACRISS)', 'Booked category (ACRISS)'),
          t('deliveredCategory', 'Texto categoria entregada (ACRISS)', 'Categoría entregada (ACRISS)', 'Delivered category (ACRISS)'),
          t('plate', 'Texto matrícula entregada', 'Matrícula entregada', 'Delivered plate'),
          t('kmOut', 'Texto kilometraje (entrega)', 'Kilometraje (entrega)', 'Mileage (pick-up)'),
          t('kmIn', 'Texto kilometraje (devolución)', 'Kilometraje (devolución)', 'Mileage (return)'),
          t('fuelOut', 'Texto depósito de combustible (entrega)', 'Depósito de combustible (entrega)', 'Fuel level (pick-up)'),
          t('fuelIn', 'Texto depósito de combustible (Devolución)', 'Depósito de combustible (devolución)', 'Fuel level (return)'),
          t('associatedVehicles', 'Texto vehículos asociados al contrato', 'Vehículos asociados al contrato', 'Vehicles linked to the contract'),
          t('associatedParagraph', 'Texto párrafo vehículos asociados al contrato',
            'El cliente ha utilizado más de un vehículo durante este contrato. Consulta el detalle completo en Anexos.',
            'The customer used more than one vehicle during this contract. See the full details in Annexes.', { span: 3 }),
          heading('Cargos y pagos'),
          t('chargesText', 'Texto cargos, complementos y pagos', 'Cargos, complementos y pagos', 'Charges, extras and payments'),
          t('includedExtras', 'Texto complementos incluidos en el contrato', 'Complementos incluidos en el contrato', 'Extras included in the contract'),
          t('counterAdded', 'Texto añadidos en mostrador', 'Añadidos en mostrador', 'Added at the counter'),
          t('totalAmount', 'Texto importe total de la reserva (IVA incluido)', 'Importe total de la reserva (IVA incluido)', 'Booking total (VAT included)'),
          t('paidAmount', 'Texto importe ya pagado', 'Importe ya pagado', 'Amount already paid'),
          t('pendingAmount', 'Texto importe pendiente*', 'Importe pendiente*', 'Outstanding amount*'),
          t('footnote', 'Texto *', 'No incluye las preautorizaciones.', 'Does not include pre-authorisations.', { span: 3 }),
        ],
      },
    ],
  },

  'booking-charges': {
    section: 'reservas',
    sub: 'cargos',
    title: 'Personalizar “ver reserva”',
    layout: 'stack',
    cards: [
      {
        id: 'charges',
        title: 'Configuración - Cargos y devoluciones',
        cols: 3,
        fields: [
          t('menuText', 'Texto menú cargos y devoluciones', 'Cargos y devoluciones', 'Charges and refunds'),
          heading('Cargos y bloqueos'),
          t('chargesTitle', 'Texto cargos y bloqueos', 'Cargos y bloqueos', 'Charges and holds'),
          t('chargesDate', 'Texto fecha', 'Fecha', 'Date'),
          t('chargesPayment', 'Texto pago', 'Pago', 'Payment'),
          t('chargesType', 'Texto tipo de pago', 'Tipo de pago', 'Payment type'),
          t('chargesTotal', 'Texto importe total', 'Importe total', 'Total amount'),
          heading('Devoluciones'),
          t('refundsTitle', 'Texto devoluciones', 'Devoluciones', 'Refunds'),
          t('refundsDate', 'Texto fecha', 'Fecha', 'Date'),
          t('refundsPayment', 'Texto pago', 'Pago', 'Payment'),
          t('refundsType', 'Texto tipo de pago', 'Tipo de pago', 'Payment type'),
          t('refundsTotal', 'Texto importe total', 'Importe total', 'Total amount'),
        ],
      },
    ],
  },

  'booking-invoices': {
    section: 'reservas',
    sub: 'facturas',
    title: 'Personalizar “ver reserva”',
    layout: 'stack',
    cards: [
      {
        id: 'invoices',
        title: 'Configuración - Ver facturas',
        cols: 3,
        fields: [
          t('menuText', 'Texto menú ver facturas', 'Ver facturas', 'View invoices', { span: 3, half: true }),
          t('billingText', 'Texto facturación del cliente', 'Facturación del cliente', 'Customer billing'),
          t('date', 'Texto fecha', 'Fecha', 'Date'),
          t('invoice', 'Texto factura', 'Factura', 'Invoice'),
          t('amount', 'Texto importe', 'Importe', 'Amount'),
          t('viewButton', 'Texto botón “visualizar”', 'Visualizar', 'View'),
          t('downloadButton', 'Texto botón “Descargar”', 'Descargar', 'Download'),
        ],
      },
    ],
  },

  'booking-damages': {
    section: 'reservas',
    sub: 'danos',
    title: 'Personalizar “ver reserva”',
    layout: 'stack',
    cards: [
      {
        id: 'damages',
        title: 'Configuración - Ver daños',
        cols: 3,
        fields: [
          t('menuText', 'Texto menú ver daños', 'Ver daños', 'View damages', { span: 3, half: true }),
          t('damagesText', 'Texto daños', 'Daños', 'Damages'),
          t('registered', 'Texto incidencias registradas', 'Incidencias registradas', 'Incidents recorded'),
          t('none', 'Texto sin incidencias', 'Sin incidencias', 'No incidents'),
          t('requestDate', 'Texto fecha solicitud', 'Fecha solicitud', 'Request date'),
          t('appraisalDate', 'Texto fecha tasación', 'Fecha tasación', 'Appraisal date'),
          t('document', 'Texto documento', 'Documento', 'Document'),
          t('plate', 'Texto matrícula', 'Matrícula', 'Plate'),
          t('amount', 'Texto importe', 'Importe', 'Amount'),
          t('viewButton', 'Texto botón “visualizar”', 'Visualizar', 'View'),
          t('downloadButton', 'Texto botón “descargar”', 'Descargar', 'Download', { span: 3, half: true }),
          t('noDamageTitle', 'Título principal “Sin daños”', 'Vehículo sin daños ni incidencias', 'Vehicle with no damage or incidents', { span: 3, half: true }),
          t('noDamageText', 'Párrafo “Sin daños”',
            'La devolución de este vehículo se ha completado correctamente sin registrar ningún desperfecto ni cargo asociado.',
            'This vehicle was returned successfully with no damage or associated charges recorded.', { span: 3 }),
        ],
      },
    ],
  },

  'booking-annexes': {
    section: 'reservas',
    sub: 'anexos',
    title: 'Personalizar “ver reserva”',
    layout: 'stack',
    cards: [
      {
        id: 'annexes',
        title: 'Configuración - Ver contratos y anexos',
        cols: 3,
        fields: [
          t('menuText', 'Texto menú ver contrato y anexos', 'Ver contrato y anexos', 'View contract and annexes', { span: 3, half: true }),
          t('title', 'Texto contrato y anexos', 'Contrato y anexos', 'Contract and annexes'),
          t('date', 'Texto fecha', 'Fecha', 'Date'),
          t('document', 'Texto documento/contrato', 'Documento/contrato', 'Document/contract'),
          t('viaVerde', 'Texto botón “vía verde”', 'Vía verde', 'Green lane'),
          t('viewButton', 'Texto botón “visualizar”', 'Visualizar', 'View'),
          t('downloadButton', 'Texto botón “descargar”', 'Descargar', 'Download'),
        ],
      },
    ],
  },
};

// Pestañas del área "ver reserva" en el orden del diseño.
export const DETAIL_TABS = [
  { sub: 'detalle', page: 'booking-detail', label: 'Detalle de reserva' },
  { sub: 'contrato', page: 'booking-contract', label: 'Detalle de contrato' },
  { sub: 'cargos', page: 'booking-charges', label: 'Cargos y devoluciones' },
  { sub: 'facturas', page: 'booking-invoices', label: 'Ver facturas' },
  { sub: 'danos', page: 'booking-damages', label: 'Ver daños' },
  { sub: 'anexos', page: 'booking-annexes', label: 'Ver contrato y anexos' },
];

// Todos los campos con valor (aplana grupos y bloque "after").
export function pageFields(pageId) {
  const page = PAGES[pageId];
  if (!page) return [];
  const cards = [...page.cards, ...(page.after ? page.after.cards : [])];
  const out = [];
  const walk = (fields) => {
    for (const f of fields) {
      if (f.type === 'group') walk(f.fields);
      else if (f.key) out.push(f);
    }
  };
  cards.forEach((c) => walk(c.fields));
  return out;
}

export function defaultValues(pageId) {
  const values = {};
  for (const f of pageFields(pageId)) {
    values[f.key] = f.i18n ? { ...f.def } : f.def;
  }
  return values;
}

// Mezcla lo guardado con los valores por defecto (para claves nuevas o ausentes).
export function mergeWithDefaults(pageId, stored = {}) {
  const values = defaultValues(pageId);
  for (const f of pageFields(pageId)) {
    const v = stored[f.key];
    if (v === undefined) continue;
    if (f.i18n) {
      for (const l of LANGS) if (typeof v?.[l] === 'string') values[f.key][l] = v[l];
    } else {
      values[f.key] = v;
    }
  }
  return values;
}
