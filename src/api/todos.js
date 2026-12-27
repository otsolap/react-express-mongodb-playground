import { apiFetch, readJson } from './client.js';

export async function list(query = {}) {
  const params = new URLSearchParams();
  if (query.done === true || query.done === false) {
    params.set('done', String(query.done));
  }
  if (query.q) params.set('q', query.q);
  const suffix = params.size ? `?${params}` : '';
  return readJson(await apiFetch(`/api/todos${suffix}`));
}

export async function get(id) {
  return readJson(await apiFetch(`/api/todos/${id}`));
}

export async function create(payload) {
  return readJson(
    await apiFetch('/api/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  );
}

export async function update(id, payload) {
  return readJson(
    await apiFetch(`/api/todos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  );
}

export async function remove(id) {
  return readJson(await apiFetch(`/api/todos/${id}`, { method: 'DELETE' }));
}

export async function restore(id, payload) {
  return readJson(
    await apiFetch(`/api/todos/${id}/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  );
}

export async function clearCompleted() {
  return readJson(await apiFetch('/api/todos/completed', { method: 'DELETE' }));
}
