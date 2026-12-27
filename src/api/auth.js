import { apiFetch, loadCsrf, readJson, setCsrfToken } from './client.js';

export async function currentUser() {
  await loadCsrf();
  const response = await fetch('/api/auth/me');
  if (response.status === 401) return null;
  return readJson(response);
}

export async function login(payload) {
  const data = await readJson(
    await apiFetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  );
  setCsrfToken(data.csrfToken);
  return data.user;
}

export async function register(payload) {
  const data = await readJson(
    await apiFetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  );
  setCsrfToken(data.csrfToken);
  return data.user;
}

export async function logout() {
  await readJson(await apiFetch('/api/auth/logout', { method: 'POST' }));
  setCsrfToken('');
  await loadCsrf();
}
