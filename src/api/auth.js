import { apiFetch, loadCsrf, readJson, setCsrfToken } from './client.js';

export async function currentUser() {
  await loadCsrf();
  const response = await fetch('/api/auth/me');
  if (response.status === 401) return null;
  return readJson(response);
}

async function submitCredentials(path, payload) {
  const data = await readJson(
    await apiFetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  );
  setCsrfToken(data.csrfToken);
  return data.user;
}

export async function login(payload) {
  return submitCredentials('/api/auth/login', payload);
}

export async function register(payload) {
  return submitCredentials('/api/auth/register', payload);
}

export async function logout() {
  await readJson(await apiFetch('/api/auth/logout', { method: 'POST' }));
  setCsrfToken('');
  await loadCsrf();
}
