# BackOffice Microsite

BackOffice para gestionar los usuarios y personalizar los textos (ES/EN) del microsite de partners, construido a partir del diseño «Backend - Microsite».

## Arrancar

```bash
npm install
npm start
```

Abre http://localhost:3000. La primera vez se crea un Superadmin:

- Email: `admin@recordrentacar.com` (o `ADMIN_EMAIL`)
- Contraseña: `admin1234` (o `ADMIN_PASSWORD`). Cámbiala después del primer acceso.

Variables opcionales: `PORT` (3000), `DATA_DIR` (`./data`, donde se guardan `db.json` y las subidas) y `NODE_ENV=production` (cookies `Secure`).

## Pantallas

| Menú | Pantalla |
|---|---|
| Login › Usuarios | Listado con filtros (Id, Email, Estado, Tipo), alta, edición y borrado (solo de usuarios desactivados) |
| Login › Personalizar | Visual Login (imágenes desktop/mobile, textos y mensajes de bienvenida por origen Mosy/Recordnet) · Modal recuperación contraseña |
| Reservas › Personalizar | Modal buscador · Página lista de resultados (estados y descripciones) · Página «ver reserva» (Detalle de reserva + Ver XML, Detalle de contrato, Cargos y devoluciones, Ver facturas, Ver daños, Ver contrato y anexos) |

Cada pantalla de personalización tiene selector ES/EN, vista previa en vivo, «Cancelar» (descarta lo no guardado) y «Guardar cambios», que muestra «¡Cambios guardados y publicados con éxito!». El email de la cabecera abre el menú con «Cerrar sesión».

## Permisos

Definidos en `ACCESS` dentro de `shared/schema.js`:

- **Usuarios**: Superadmin y Admin. Solo un Superadmin puede crear, editar o borrar Superadmins.
- **Personalizar**: todos los perfiles activos.
- Los usuarios desactivados no pueden iniciar sesión.

## API

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/login` · `/api/auth/logout` | Sesión con cookie HttpOnly |
| GET | `/api/auth/me` | Usuario actual |
| GET/POST | `/api/users` | Listado (`?id=&email=&status=&role=`) y alta |
| GET/PUT/DELETE | `/api/users/:id` | Detalle, edición y borrado |
| GET | `/api/config` · `/api/config/:pageId` | Textos guardados (con los valores por defecto) |
| PUT | `/api/config/:pageId` | Guardar `{ values }` |
| POST | `/api/uploads` | Subir `.jpg/.png` o `.svg` (`{ dataUrl, kind: "image" \| "svg" }`) |
| GET | `/api/public/config?lang=es\|en` | **Pública**: todos los textos resueltos en un idioma, para que el microsite los consuma |

## Estructura

```
server/   Express: API, sesiones, persistencia JSON
shared/   schema.js: páginas, campos, textos por defecto ES/EN y permisos (lo usan el servidor y el navegador)
public/   SPA sin compilación: vistas, vistas previas y estilos
```

Para añadir un texto configurable nuevo basta con declararlo en `shared/schema.js`: el formulario, la validación y la API pública lo incluyen automáticamente.

## Versión en un solo archivo HTML

`dist/backoffice-microsite.html` contiene todo el BackOffice en un único archivo que se abre con doble clic, sin servidor. Los datos (usuarios, textos e imágenes) se guardan en el `localStorage` de ese navegador, así que no se comparten con otros equipos: úsalo para revisar el diseño o hacer demos. Acceso inicial: `admin@recordrentacar.com` / `admin1234`.

Para regenerarlo tras cambiar el código: `npm run build:html`.
