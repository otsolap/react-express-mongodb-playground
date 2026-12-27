export async function readJson(response) {
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Request failed.');
  }
  return data;
}

export async function list(query = {}) {
  const params = new URLSearchParams();
  if (query.done === true || query.done === false) {
    params.set('done', String(query.done));
  }
  if (query.q) params.set('q', query.q);
  const suffix = params.size ? `?${params}` : '';
  return readJson(await fetch(`/api/todos${suffix}`));
}

export async function get(id) {
  return readJson(await fetch(`/api/todos/${id}`));
}

export async function create(payload) {
  return readJson(
    await fetch('/api/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  );
}

export async function update(id, payload) {
  return readJson(
    await fetch(`/api/todos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  );
}

export async function remove(id) {
  return readJson(await fetch(`/api/todos/${id}`, { method: 'DELETE' }));
}

export async function restore(id, payload) {
  return readJson(
    await fetch(`/api/todos/${id}/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  );
}

export async function clearCompleted() {
  return readJson(await fetch('/api/todos/completed', { method: 'DELETE' }));
}
