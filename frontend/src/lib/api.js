const API = '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (options.body instanceof FormData) delete headers['Content-Type'];
  const res = await fetch(`${API}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Request failed');
  }
  if (res.status === 204) return null;
  return res.json();
}

export const auth = {
  register: (data) => request('/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/login', { method: 'POST', body: JSON.stringify(data) }),
};

export const posts = {
  create: (formData) => request('/posts', { method: 'POST', body: formData }),
  get: (id) => request(`/posts/${id}`),
  delete: (id) => request(`/posts/${id}`, { method: 'DELETE' }),
  like: (id) => request(`/posts/${id}/like`, { method: 'POST' }),
  unlike: (id) => request(`/posts/${id}/like`, { method: 'DELETE' }),
};

export const feed = {
  get: (cursor) => request(`/feed?limit=10${cursor ? `&cursor=${cursor}` : ''}`),
  explore: (cursor) => request(`/explore?limit=20${cursor ? `&cursor=${cursor}` : ''}`),
};

export const users = {
  profile: (username) => request(`/users/${username}`),
  posts: (username) => request(`/users/${username}/posts`),
  follow: (username) => request(`/users/${username}/follow`, { method: 'POST' }),
  unfollow: (username) => request(`/users/${username}/follow`, { method: 'DELETE' }),
  search: (q) => request(`/search?q=${encodeURIComponent(q)}`),
};
