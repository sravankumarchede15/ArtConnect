const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function getToken() {
  return localStorage.getItem('artconnect_token');
}

function authHeaders(extra: Record<string, string> = {}) {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

async function request(path: string, options: RequestInit = {}) {
  try {
    const res  = await fetch(`${API_URL}${path}`, options);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  } catch (err: any) {
    // Re-throw with a user-friendly message for network failures
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new Error('Cannot connect to server. Please check your connection.');
    }
    throw err;
  }
}

// ── AUTH ──────────────────────────────────────────────────
export const authAPI = {
  me:             () => request('/api/auth/me',              { headers: authHeaders() }),
  changePassword: (body: object) => request('/api/auth/change-password', {
    method: 'PUT', headers: authHeaders(), body: JSON.stringify(body),
  }),
};

// ── ARTWORKS ──────────────────────────────────────────────
export const artworksAPI = {
  getAll:   (params = '') => request(`/api/artworks?${params}`),
  getOne:   (id: string)  => request(`/api/artworks/${id}`),
  like:     (id: string)  => request(`/api/artworks/${id}/like`,    { method: 'PUT',  headers: authHeaders() }),
  comment:  (id: string, text: string) => request(`/api/artworks/${id}/comment`, {
    method: 'POST', headers: authHeaders(), body: JSON.stringify({ text }),
  }),
  verify:   (id: string, body: object) => request(`/api/artworks/${id}/verify`, {
    method: 'PUT', headers: authHeaders(), body: JSON.stringify(body),
  }),
  delete:   (id: string)  => request(`/api/artworks/${id}`,         { method: 'DELETE', headers: authHeaders() }),
  create:   async (formData: FormData) => {
    const token = getToken();
    const res = await fetch(`${API_URL}/api/artworks`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create artwork');
    return data;
  },
};

// ── COURSES ───────────────────────────────────────────────
export const coursesAPI = {
  getAll:  (params = '') => request(`/api/courses?${params}`),
  getOne:  (id: string)  => request(`/api/courses/${id}`),
  enroll:  (id: string)  => request(`/api/courses/${id}/enroll`,  { method: 'POST', headers: authHeaders() }),
  review:  (id: string, body: object) => request(`/api/courses/${id}/review`, {
    method: 'POST', headers: authHeaders(), body: JSON.stringify(body),
  }),
  delete:  (id: string)  => request(`/api/courses/${id}`,          { method: 'DELETE', headers: authHeaders() }),
  create:  async (formData: FormData) => {
    const token = getToken();
    const res = await fetch(`${API_URL}/api/courses`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create course');
    return data;
  },
};

// ── PRODUCTS ──────────────────────────────────────────────
export const productsAPI = {
  getAll:  (params = '') => request(`/api/products?${params}`),
  getOne:  (id: string)  => request(`/api/products/${id}`),
  delete:  (id: string)  => request(`/api/products/${id}`,         { method: 'DELETE', headers: authHeaders() }),
  create:  async (formData: FormData) => {
    const token = getToken();
    const res = await fetch(`${API_URL}/api/products`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create product');
    return data;
  },
};

// ── ORDERS ────────────────────────────────────────────────
export const ordersAPI = {
  getMyOrders: ()           => request('/api/orders/my',    { headers: authHeaders() }),
  getAll:      ()           => request('/api/orders',       { headers: authHeaders() }),
  create:      (body: object) => request('/api/orders',     {
    method: 'POST', headers: authHeaders(), body: JSON.stringify(body),
  }),
  updateStatus:(id: string, status: string) => request(`/api/orders/${id}/status`, {
    method: 'PUT', headers: authHeaders(), body: JSON.stringify({ status }),
  }),
};

// ── USERS ─────────────────────────────────────────────────
export const usersAPI = {
  getAll:      ()           => request('/api/users',              { headers: authHeaders() }),
  getOne:      (id: string) => request(`/api/users/${id}`),
  adminStats:  ()           => request('/api/users/admin/stats',  { headers: authHeaders() }),
  deactivate:  (id: string) => request(`/api/users/${id}/deactivate`, { method: 'PUT', headers: authHeaders() }),
  activate:    (id: string) => request(`/api/users/${id}/activate`,   { method: 'PUT', headers: authHeaders() }),
  delete:      (id: string) => request(`/api/users/${id}`,            { method: 'DELETE', headers: authHeaders() }),
  updateProfile: async (formData: FormData) => {
    const token = getToken();
    const res = await fetch(`${API_URL}/api/users/profile`, {
      method: 'PUT',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update profile');
    return data;
  },
};

export { API_URL };
