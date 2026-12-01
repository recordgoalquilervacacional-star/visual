/* =========================================================
   Record go · Partner Portal — Datos simulados (mock data)
   No hay backend real: toda la información vive aquí para que
   el prototipo sea completamente navegable y funcional.
   ========================================================= */

const APP_DATA = {

  currentUser: {
    name: 'Paula López Almela',
    email: 'partner@example.com'
  },

  languages: [
    { code: 'es', label: 'Español', flag: 'es' },
    { code: 'en', label: 'English', flag: 'gb' }
  ],

  supportEmail: 'partners@recordrentacar.com',

  partnersHub: {
    title: 'Te damos la bienvenida a Partners Hub',
    intro: 'Hemos creado <strong>Partners Hub</strong>, la nueva plataforma para consultar y gestionar tus reservas de Record go.',
    requirementsIntro: 'Para acceder necesitarás <strong>nuevas credenciales</strong>. Escribe al equipo de Partnership a <a href="#" class="link-red" onclick="return false;">partnership@recordrentacar.com</a> indicando:',
    requirements: [
      'Nombre y apellidos',
      'Empresa / agencia',
      'Código de cliente o de agente (si lo tienes)',
      'Email y teléfono de contacto'
    ],
    ctaLabel: 'Solicitar credenciales'
  },

  bookings: [
    {
      id: '0',
      referencia: '548876941-1',
      reservaBroker: '784034158-1',
      reservaId: 'RR 4RBQ',
      estado: 'Cumplida',
      cliente: 'Jose Carlos De Aguiar Caldeira',
      recogidaFecha: '06-01-2025 | 17:00',
      devolucionFecha: '08-01-2025 | 17:00',
      recogidaRaw: { date: '06-01-2025', h: 17, m: 0 },
      devolucionRaw: { date: '08-01-2025', h: 17, m: 0 },
      delegacionRecogida: 'Tenerife Sur (TFS)',
      delegacionDevolucion: 'Tenerife Sur (TFS)',
      acriss: 'MBMH',
      sellCode: 'BKG-PP',
      nVuelo: 'IB3742',
      cargosReserva: {
        prepagadoBroker: '15,00 €',
        mostradorTotal: '45,00 €',
        mostradorDetalle: 'Asiento elevador de respaldo alto - 1'
      },
      xml: [
        {
          bookingId: '2301', status: 'OK', fecha: '06-01-2025 09:12:30',
          request: '{"partnerUser":"booking","country":"ES","sellCode":"BKG-PP","partnerBookingCode":"548876941-1","bookingDate":"2025-01-06T09:12:28","pickupBranch":"TFS","dropoffBranch":"TFS","pickupDateTime":"2025-01-06T17:00:00","dropoffDateTime":"2025-01-08T17:00:00","customer":{"name":"JOSE CARLOS","surname":"DE AGUIAR CALDEIRA","email":"jc.aguiar@example.com"},"acrissCode":"MBMH"}',
          response: '{"status":{"idStatus":200,"detailedStatus":"OK"},"numVoucher":"RR 4RBQ","COUNTRY_ID":"ES"}'
        }
      ],
      contrato: {
        status: 'Cumplida',
        sellCode: 'BKG-PP',
        fechaPrevistaRecogida: '06-01-2025 | 17:00',
        fechaPrevistaDevolucion: '08-01-2025 | 17:00',
        fechaRealRecogida: '06-01-2025 | 16:50',
        fechaRealDevolucion: '08-01-2025 | 17:10',
        titular: 'Jose Carlos De Aguiar Caldeira',
        conductor: 'Jose Carlos De Aguiar Caldeira',
        conductorAdicional: '—',
        categoriaReservada: 'MBMH',
        categoriaEntregada: 'MBMH',
        matriculaEntregada: '1234-ABC',
        kmEntrega: '12.450 km',
        kmDevolucion: '13.120 km',
        depositoEntrega: '8/8 octavos (Completo)',
        depositoDevolucion: '7/8 octavos',
        vehiculosAsociados: false,
        complementosIncluidos: [
          { concepto: 'GO EASY', subtitulo: 'Producto básico' },
          { concepto: 'SERVICIO', subtitulo: 'Asistencia en carretera básica' },
          { concepto: 'COBERTURA', subtitulo: 'Cobertura Básica' }
        ],
        anadidoMostrador: [
          { concepto: 'EXTRAS', subtitulo: 'Asiento elevador de respaldo alto', unidDias: '1', dto: '0.00', precio: '30,00 €', total: '30,00 €' },
          { concepto: 'TARIFAS/CARGOS ADICIONALES', subtitulo: 'Combustible extra / Diferencia octavos', unidDias: '1', dto: '0.00', precio: '15,00 €', total: '15,00 €' }
        ]
      },
      cargos: {
        cargos: [
          { fecha: '06-01-2025 17:00:00', payment: '2037922843', tipo: 'Hold', importe: '600,00 €' },
          { fecha: '08-01-2025 17:00:00', payment: '2034201804', tipo: 'Sale', importe: '45,00 €' }
        ],
        devoluciones: [
          { fecha: '06-01-2025 17:00:00', payment: '2037922843', tipo: 'Unblock', importe: '-600,00 €' },
          { fecha: '09-01-2025 10:00:00', payment: '2034201804', tipo: 'Refund', importe: '-12,00 €' }
        ]
      },
      facturas: [
        { fecha: '06-01-2025 17:00:00', factura: '6978', concepto: 'Upgrade', importe: '123,71 €' },
        { fecha: '08-01-2025 17:00:00', factura: '5698', concepto: 'Asiento elevador', importe: '12,00 €' }
      ],
      danos: { sinIncidencias: true },
      anexos: {
        viaVerde: true,
        items: [
          { fecha: '06-01-2025 17:00:00', doc: 'CON-TFS-998234', label: 'Contrato Principal' },
          { fecha: '08-01-2025 17:00:00', doc: 'ANX-TFS-998234-01', label: 'Anexo de Condiciones y Daños Previos' }
        ]
      }
    },
    {
      id: '1',
      referencia: '548876941-1',
      reservaBroker: '784034158-1',
      reservaId: 'RR 7KXQ',
      estado: 'Cumplida',
      cliente: 'Darius Valeckas',
      recogidaFecha: '06-01-2025 | 17:00',
      devolucionFecha: '08-01-2025 | 17:00',
      recogidaRaw: { date: '06-01-2025', h: 17, m: 0 },
      devolucionRaw: { date: '08-01-2025', h: 17, m: 0 },
      delegacionRecogida: 'Lanzarote (ACE)',
      delegacionDevolucion: 'Lanzarote (ACE)',
      acriss: 'CDMR',
      sellCode: 'BKG-PP',
      nVuelo: 'FR8821',
      cargosReserva: {
        prepagadoBroker: '0,00 €',
        mostradorTotal: '38,00 €',
        mostradorDetalle: 'Conductor adicional + Silla infantil (0-1 años)'
      },
      xml: [
        {
          bookingId: '2302', status: 'OK', fecha: '06-01-2025 08:40:11',
          request: '{"partnerUser":"booking","country":"ES","sellCode":"BKG-PP","partnerBookingCode":"548876941-1","bookingDate":"2025-01-06T08:40:09","pickupBranch":"ACE","dropoffBranch":"ACE","pickupDateTime":"2025-01-06T17:00:00","dropoffDateTime":"2025-01-08T17:00:00","customer":{"name":"DARIUS","surname":"VALECKAS","email":"d.valeckas@example.com"},"acrissCode":"CDMR"}',
          response: '{"status":{"idStatus":200,"detailedStatus":"OK"},"numVoucher":"RR 7KXQ","COUNTRY_ID":"ES"}'
        },
        {
          bookingId: '2302', status: 'ERROR', fecha: '06-01-2025 08:39:52',
          request: '{"partnerUser":"booking","country":"ES","sellCode":"BKG-PP","partnerBookingCode":"548876941-1","pickupDateTime":"2025-01-06T17:00:00","dropoffDateTime":"2025-01-08T17:00:00","customer":{"name":"DARIUS","surname":"VALECKAS"}}',
          response: '{"status":{"idStatus":422,"detailedStatus":"MISSING_ACRISS_CODE"}}'
        }
      ],
      contrato: {
        status: 'Cumplida',
        sellCode: 'BKG-PP',
        fechaPrevistaRecogida: '06-01-2025 | 17:00',
        fechaPrevistaDevolucion: '08-01-2025 | 17:00',
        fechaRealRecogida: '06-01-2025 | 17:05',
        fechaRealDevolucion: '08-01-2025 | 16:45',
        titular: 'Darius Valeckas',
        conductor: 'Darius Valeckas',
        conductorAdicional: 'Ingrida Valeckiene',
        categoriaReservada: 'CDMR',
        categoriaEntregada: 'CDMR',
        matriculaEntregada: '5678-XYZ',
        kmEntrega: '8.320 km',
        kmDevolucion: '8.910 km',
        depositoEntrega: '8/8 octavos (Completo)',
        depositoDevolucion: '8/8 octavos (Completo)',
        vehiculosAsociados: true,
        complementosIncluidos: [
          { concepto: 'GO EASY', subtitulo: 'Producto básico' },
          { concepto: 'COBERTURA', subtitulo: 'Cobertura Básica' }
        ],
        anadidoMostrador: [
          { concepto: 'EXTRAS', subtitulo: 'Conductor adicional', unidDias: '1', dto: '0.00', precio: '30,00 €', total: '30,00 €' },
          { concepto: 'EXTRAS', subtitulo: 'Silla infantil (0-1 años)', unidDias: '1', dto: '0.00', precio: '8,00 €', total: '8,00 €' }
        ]
      },
      cargos: {
        cargos: [
          { fecha: '06-01-2025 17:00:00', payment: '2037811902', tipo: 'Hold', importe: '400,00 €' },
          { fecha: '08-01-2025 17:00:00', payment: '2034556123', tipo: 'Sale', importe: '38,00 €' }
        ],
        devoluciones: [
          { fecha: '06-01-2025 17:00:00', payment: '2037811902', tipo: 'Unblock', importe: '-400,00 €' },
          { fecha: '09-01-2025 09:30:00', payment: '2034556123', tipo: 'Refund', importe: '-8,00 €' }
        ]
      },
      facturas: [
        { fecha: '06-01-2025 17:00:00', factura: '6979', concepto: 'Alquiler + cobertura', importe: '96,20 €' },
        { fecha: '08-01-2025 17:00:00', factura: '5699', concepto: 'Conductor adicional', importe: '8,00 €' }
      ],
      danos: {
        sinIncidencias: false,
        detalle: {
          fechaSolicitud: '08-01-2025 17:45:00',
          fechaTasacion: '09-01-2025 10:15:00',
          documento: 'Tasación',
          matricula: '5678-XYZ',
          importe: '86,40 €'
        }
      },
      anexos: {
        viaVerde: true,
        items: [
          { fecha: '06-01-2025 17:00:00', doc: 'CON-ACE-771190', label: 'Contrato Principal' },
          { fecha: '08-01-2025 17:00:00', doc: 'ANX-ACE-771190-01', label: 'Anexo de Condiciones y Daños Previos' },
          { fecha: '09-01-2025 10:20:00', doc: 'ANX-ACE-771190-02', label: 'Anexo de Tasación de Daños' }
        ]
      }
    },
    {
      id: '2',
      referencia: '902234110-1',
      reservaBroker: '871122039-1',
      reservaId: 'RR 4RBQ',
      estado: 'No Show',
      cliente: 'Bartosz Krawczyz',
      recogidaFecha: '03-06-2026 | 20:00',
      devolucionFecha: '08-06-2026 | 16:00',
      recogidaRaw: { date: '03-06-2026', h: 20, m: 0 },
      devolucionRaw: { date: '08-06-2026', h: 16, m: 0 },
      delegacionRecogida: 'Milán Bérgamo (BGY)',
      delegacionDevolucion: 'Milán Bérgamo (BGY)',
      acriss: 'MBMH',
      sellCode: 'BKG-PP',
      nVuelo: 'xxxx',
      noShow: {
        fecha: '03-06-2026 20:45 hs',
        texto: 'El cliente se presentó en el mostrador a las 20:30 hs pero rehusó aceptar el vehículo asignado debido a desacuerdo con la fianza exigida por tarjeta de crédito según las condiciones de la reserva. Se le ofrecieron alternativas pero no aceptó y abandonó la delegación. Se marca la reserva como No Show.'
      },
      cargosReserva: {
        prepagadoBroker: '15,00 €',
        mostradorTotal: '100,00 €',
        mostradorDetalle: 'One way 100€'
      },
      xml: [
        {
          bookingId: '2303', status: 'OK', fecha: '01/06/2026 17:02:51',
          request: '{"partnerUser":"booking","country":"IT","sellCode":"BKG-PP","partnerBookingCode":"871122039-1","bookingDate":"2026-06-01T17:02:50","pickupBranch":"BGY","dropoffBranch":"BGY","pickupDateTime":"2026-06-03T20:00:00","dropoffDateTime":"2026-06-08T16:00:00","customer":{"name":"BARTOSZ","surname":"KRAWCZYZ","email":"b.krawczyz@email.com"},"acrissCode":"MBMH","productAssociatedComplements":[{"code":"ONEWAY","amount":100.00}],"bookingTotalAmount":115.00,"amountPayed":15.00}',
          response: '{"status":{"idStatus":200,"detailedStatus":"OK"},"numVoucher":"RR 4RBQ","COUNTRY_ID":"IT"}'
        },
        {
          bookingId: '2303', status: 'ERROR', fecha: '02/06/2026 10:14:05',
          request: '{"partnerUser":"booking","country":"IT","sellCode":"BKG-PP","partnerBookingCode":"871122039-1","pickupDateTime":"2026-06-03T20:00:00","dropoffDateTime":"2026-06-08T16:00:00","customer":{"name":"BARTOSZ","surname":"KRAWCZYZ"}}',
          response: '{"status":{"idStatus":409,"detailedStatus":"DUPLICATE_BOOKING_CODE"}}'
        }
      ],
      contrato: {
        status: 'No Show',
        sellCode: 'BKG-PP',
        fechaPrevistaRecogida: '03-06-2026 | 20:00',
        fechaPrevistaDevolucion: '08-06-2026 | 16:00',
        fechaRealRecogida: '—',
        fechaRealDevolucion: '—',
        titular: 'Bartosz Krawczyz',
        conductor: 'Bartosz Krawczyz',
        conductorAdicional: '—',
        categoriaReservada: 'MBMH',
        categoriaEntregada: '—',
        matriculaEntregada: '—',
        kmEntrega: '—',
        kmDevolucion: '—',
        depositoEntrega: '—',
        depositoDevolucion: '—',
        vehiculosAsociados: false,
        complementosIncluidos: [
          { concepto: 'GO EASY', subtitulo: 'Producto básico' },
          { concepto: 'SERVICIO', subtitulo: 'Asistencia en carretera básica' },
          { concepto: 'COBERTURA', subtitulo: 'Cobertura Básica' }
        ],
        anadidoMostrador: [
          { concepto: 'TARIFAS/CARGOS ADICIONALES', subtitulo: 'Cargo por no presentación (No Show)', unidDias: '1', dto: '0.00', precio: '100,00 €', total: '100,00 €' }
        ]
      },
      cargos: {
        cargos: [
          { fecha: '01-06-2026 17:02:51', payment: '2041009812', tipo: 'Hold', importe: '115,00 €' },
          { fecha: '03-06-2026 20:45:00', payment: '2041009812', tipo: 'Sale', importe: '100,00 €' }
        ],
        devoluciones: [
          { fecha: '03-06-2026 20:45:00', payment: '2041009812', tipo: 'Unblock', importe: '-15,00 €' }
        ]
      },
      facturas: [
        { fecha: '03-06-2026 20:45:00', factura: '7102', concepto: 'Cargo No Show', importe: '100,00 €' }
      ],
      danos: { sinIncidencias: true },
      anexos: {
        viaVerde: false,
        items: [
          { fecha: '03-06-2026 20:45:00', doc: 'NOS-BGY-110239', label: 'Informe de No Show' }
        ]
      }
    }
  ],

  termsAndConditions: `
    <h4>1. Obligaciones del titular del contrato y conductores autorizados respecto al vehículo alquilado</h4>
    <p>El titular del contrato es el responsable de forma directa y solidaria de que el conductor principal y los conductores adicionales autorizados a la conducción del vehículo alquilado cumplan con las obligaciones contractuales que a continuación se describen.</p>
    <p>En caso de que Record go considere que alguna de las siguientes obligaciones está siendo vulnerada, Record go se reserva el derecho a ejecutar las pertinentes acciones legales, tales como retirar el vehículo alquilado al conductor del vehículo y/o requerir judicialmente la devolución del vehículo alquilado.</p>
    <h5>1.1. Obligaciones del titular del contrato y conductores autorizados en el momento de la recogida</h5>
    <p>La factura del alquiler se realizará a nombre del titular del contrato y una vez emitido el contrato, ya no es posible modificarlo. Para solicitar factura a nombre de empresa, debe comunicarse antes de realizar el contrato de alquiler.</p>
    <p>Revisar el vehículo antes de moverlo de la plaza e informar a Record go de cualquier discordancia respecto al estado del vehículo reflejado en el apartado del contrato "Anexo de información y verificación de daños". Discordancia tanto a nivel de listado de accesorios presentes en el vehículo como de daños no marcados o marcados de forma incorrecta en el contrato de alquiler previamente firmado.</p>
    <p>Firmar en el apartado de "Recogida" del "Anexo de información y verificación de daños" del contrato como prueba de aceptación del estado del vehículo a la recogida. La firma del contrato de alquiler implica la aceptación por parte del cliente del listado de accesorios presentes en el vehículo y de la descripción de daños incluidos en el apartado del contrato "Anexo de información y verificación de daños". Cualquier daño no marcado en el contrato al inicio del alquiler será considerado como nuevo daño y será imputable al titular del contrato.</p>
    <p>Si procede, encargarse del montaje de las sillitas infantiles o de cualquier otro extra que requiera montaje. Record go no asumirá, bajo ningún concepto, la responsabilidad del montaje de accesorios en el vehículo alquilado.</p>
    <h5>1.2. Obligaciones del titular del contrato y conductores autorizados durante el alquiler</h5>
    <p>Hacer uso del vehículo alquilado respetando las siguientes condiciones de uso: alertar a Record go ante cualquier indicio de fallo técnico en el vehículo alquilado (niveles de líquidos, presión de los neumáticos, etc.).</p>
    <p>En caso de accidente, siniestro, avería o fallo mecánico, con independencia de la cobertura contratada, seguir el procedimiento establecido por Record go. No reparar el vehículo ni solicitar asistencia en carretera sin previa autorización de Record go, ni reconocer o prejuzgar la responsabilidad del hecho.</p>
    <p>Notificar a Record go en un plazo máximo de 24 horas de cualquier daño (con o sin tercera parte) que se le haya ocasionado al vehículo alquilado.</p>
  `
};

function findBooking(id) {
  return APP_DATA.bookings.find(function (b) { return b.id === id; }) || null;
}

function findBookingsByQuery(query) {
  var q = String(query || '').trim();
  if (!q) return [];
  return APP_DATA.bookings.filter(function (b) {
    return b.referencia === q || b.reservaBroker === q;
  });
}
