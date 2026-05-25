export async function updateThread(threadId, data, token) {
  const res = await fetch(`http://localhost:8000/threads/${threadId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update thread');
  return res.json();
}

export async function deleteThread(threadId, token) {
  const res = await fetch(`http://localhost:8000/threads/${threadId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  if (!res.ok) throw new Error('Failed to delete thread');
}