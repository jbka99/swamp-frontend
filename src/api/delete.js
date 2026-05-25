const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function deleteItem(endpoint, id, token) {
  const res = await fetch(`${API_URL}${endpoint}/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Failed to delete ${endpoint}`);
  }
}

// Специфичные обёртки для читаемости
export const deleteThread = (id, token) => deleteItem('/threads', id, token);
export const deleteComment = (id, token) => deleteItem('/comments', id, token);
export const deleteCategory = (id, token) => deleteItem('/category', id, token);