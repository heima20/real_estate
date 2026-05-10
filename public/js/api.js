const API_BASE = '/api';

async function api(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const token = localStorage.getItem('saimo_token');

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    },
    ...options
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const res = await fetch(url, config);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }

  return data;
}

// Auth
const auth = {
  login: (email, password) => api('/auth/login', { method: 'POST', body: { email, password } }),
  register: (name, email, password) => api('/auth/register', { method: 'POST', body: { name, email, password } }),
  me: () => api('/auth/me')
};

// Properties
const properties = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api(`/properties?${qs}`);
  },
  get: (id) => api(`/properties/${id}`),
  stats: () => api('/properties/stats'),
  create: (data) => api('/properties', { method: 'POST', body: data }),
  update: (id, data) => api(`/properties/${id}`, { method: 'PUT', body: data }),
  delete: (id) => api(`/properties/${id}`, { method: 'DELETE' })
};

// Governorates
const governorates = {
  list: () => api('/governorates')
};

// Reservations
const reservations = {
  create: (data) => api('/reservations', { method: 'POST', body: data }),
  my: () => api('/reservations'),
  all: () => api('/reservations/all'),
  update: (id, status) => api(`/reservations/${id}`, { method: 'PUT', body: { status } })
};

// Inquiries
const inquiries = {
  submit: (data) => api('/inquiries', { method: 'POST', body: data }),
  all: () => api('/inquiries'),
  update: (id, status) => api(`/inquiries/${id}`, { method: 'PUT', body: { status } })
};

// Stats
const stats = {
  get: () => api('/stats')
};

// Export for global use
window.SAIMO_API = { auth, properties, governorates, reservations, inquiries, stats };
