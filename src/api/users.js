const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function getUser(userId) {
  const res = await fetch(`${API_URL}/users/${userId}`);
  if (!res.ok) throw new Error('Failed to fetch user');
  return res.json();
}

export async function getUserThreads(userId, skip = 0, limit = 20) {
  const res = await fetch(`${API_URL}/threads/?user_id=${userId}&skip=${skip}&limit=${limit}`);
  if (!res.ok) throw new Error('Failed to fetch threads');
  return res.json();
}