const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Algo deu errado');
  }

  return data;
}

export const api = {
  me: () => request('/auth/me'),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  backlog: () => request('/backlog'),
  addEntry: (payload) => request('/backlog', { method: 'POST', body: JSON.stringify(payload) }),
  updateEntry: (id, payload) => request(`/backlog/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteEntry: (id) => request(`/backlog/${id}`, { method: 'DELETE' }),
  searchGames: (q) => request(`/games/search?q=${encodeURIComponent(q)}`)
};
