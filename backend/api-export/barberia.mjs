// Cliente ES module para navegadores con Fetch. baseURL incluye el prefijo /api.
export function createBarberia({ baseURL = '/api', getToken = () => null } = {}) {
  const base = new URL(baseURL.replace(/\/+$/, '') + '/', globalThis.location?.origin);
  const id = encodeURIComponent;

  async function request(path, { method = 'GET', query, body, auth = true } = {}) {
    const url = new URL(path, base);
    for (const [key, value] of Object.entries(query || {})) {
      if (value != null && value !== '') url.searchParams.set(key, value);
    }
    const headers = { Accept: 'application/json' };
    const token = auth && getToken();
    if (token) headers.Authorization = 'Bearer ' + token;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const response = await fetch(url, { method, headers, body: JSON.stringify(body) });
    if (response.status === 204) return;
    const data = response.headers.get('content-type')?.includes('json')
      ? await response.json() : await response.text();
    if (!response.ok) {
      const error = new Error(data?.message || 'Error HTTP ' + response.status);
      Object.assign(error, { status: response.status, data });
      throw error;
    }
    return data;
  }

  return {
    auth: {
      googleURL: new URL('../oauth2/authorization/google', base).href,
      register: body => request('auth/register', { method: 'POST', body, auth: false }),
      login: body => request('auth/login', { method: 'POST', body, auth: false }),
    },
    catalog: {
      services: () => request('public/services', { auth: false }),
      barbers: () => request('public/barbers', { auth: false }),
      slots: query => request('public/slots', { query, auth: false }),
    },
    me: {
      get: () => request('me'),
      update: body => request('me', { method: 'PUT', body }),
    },
    client: {
      reservations: () => request('client/reservations'),
      book: body => request('client/reservations', { method: 'POST', body }),
      cancel: reservation => request('client/reservations/' + id(reservation) + '/cancel', { method: 'POST' }),
    },
    barber: {
      profile: () => request('barber/profile'),
      updateProfile: body => request('barber/profile', { method: 'PUT', body }),
      schedule: query => request('barber/schedule', { query }),
    },
    admin: {
      metrics: () => request('admin/metrics'),
      clients: () => request('admin/clients'),
      barbers: () => request('admin/barbers'),
      reservations: query => request('admin/reservations', { query }),
      createBarber: body => request('admin/barbers', { method: 'POST', body }),
      updateBarber: (userId, body) => request('admin/barbers/' + id(userId) + '/profile', { method: 'PUT', body }),
      setActive: (userId, active) => request('admin/users/' + id(userId) + '/active', { method: 'PUT', body: { active } }),
    },
  };
}
