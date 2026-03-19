const API_BASE = '/api/v1';

let isRefreshing = false;
let refreshPromise = null;

async function attemptTokenRefresh() {
  if (isRefreshing) return refreshPromise;

  isRefreshing = true;
  refreshPromise = (async () => {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) return false;

    try {
      const res = await fetch(`${API_BASE}/auth/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      const json = await res.json();
      if (json.success && json.data?.access_token) {
        localStorage.setItem('access_token', json.data.access_token);
        localStorage.setItem('refresh_token', json.data.refresh_token);
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

async function apiClient(endpoint, { method = 'GET', body, headers = {}, _retry = false } = {}) {
  const token = localStorage.getItem('access_token');

  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };

  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  if (body) {
    config.body = JSON.stringify(body);
  }

  let res = await fetch(`${API_BASE}${endpoint}`, config);

  if (res.status === 401 && !_retry) {
    const refreshed = await attemptTokenRefresh();
    if (refreshed) {
      config.headers['Authorization'] = `Bearer ${localStorage.getItem('access_token')}`;
      res = await fetch(`${API_BASE}${endpoint}`, config);
    } else {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      window.location.href = '/login';
      const error = new Error('Session expired');
      error.status = 401;
      error.errors = [{ code: 'SESSION_EXPIRED', message: 'Session expired. Please log in again.' }];
      throw error;
    }
  }

  if (res.status === 204) return { data: null, meta: {} };

  const json = await res.json();

  if (!json.success) {
    const error = new Error(json.errors?.[0]?.message || 'Request failed');
    error.status = res.status;
    error.errors = json.errors || [];
    throw error;
  }

  return { data: json.data, meta: json.meta || {} };
}

export const get = (endpoint) => apiClient(endpoint);
export const post = (endpoint, body) => apiClient(endpoint, { method: 'POST', body });
export const put = (endpoint, body) => apiClient(endpoint, { method: 'PUT', body });
export const del = (endpoint) => apiClient(endpoint, { method: 'DELETE' });

export default apiClient;
