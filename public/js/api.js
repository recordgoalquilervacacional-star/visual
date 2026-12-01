// Cliente HTTP mínimo para la API del BackOffice.
export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error || 'No hemos podido conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.');
    this.status = status;
    this.fields = body?.fields || {};
  }
}

let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) { onUnauthorized = fn; }

async function request(method, url, body) {
  let res;
  try {
    res = await fetch(url, {
      method,
      credentials: 'same-origin',
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, null);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && !url.endsWith('/auth/login')) onUnauthorized();
    throw new ApiError(res.status, data);
  }
  return data;
}

export const api = {
  me: () => request('GET', '/api/auth/me'),
  login: (email, password) => request('POST', '/api/auth/login', { email, password }),
  logout: () => request('POST', '/api/auth/logout'),

  users: (filters = {}) => {
    const q = new URLSearchParams(Object.entries(filters).filter(([, v]) => v !== '' && v != null));
    return request('GET', `/api/users${q.size ? `?${q}` : ''}`);
  },
  user: (id) => request('GET', `/api/users/${encodeURIComponent(id)}`),
  createUser: (data) => request('POST', '/api/users', data),
  updateUser: (id, data) => request('PUT', `/api/users/${encodeURIComponent(id)}`, data),
  deleteUser: (id) => request('DELETE', `/api/users/${encodeURIComponent(id)}`),

  config: () => request('GET', '/api/config'),
  saveConfig: (pageId, values) => request('PUT', `/api/config/${pageId}`, { values }),
  upload: (dataUrl, kind) => request('POST', '/api/uploads', { dataUrl, kind }),
};
