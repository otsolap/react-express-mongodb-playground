export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

let csrfToken = '';

export function setCsrfToken(token) {
  csrfToken = token || '';
}

export async function readJson(response) {
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(data.error || 'Request failed.', response.status);
  }
  return data;
}

export async function loadCsrf() {
  const data = await readJson(await fetch('/api/auth/csrf'));
  setCsrfToken(data.csrfToken);
  return data.csrfToken;
}

function needsCsrf(method) {
  return method !== 'GET' && method !== 'HEAD';
}

export async function apiFetch(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = { ...(options.headers || {}) };

  if (needsCsrf(method)) {
    if (!csrfToken) await loadCsrf();
    headers['X-CSRF-Token'] = csrfToken;
  }

  const response = await fetch(url, { ...options, headers });
  if (response.status === 403 && needsCsrf(method)) {
    await loadCsrf();
    headers['X-CSRF-Token'] = csrfToken;
    return fetch(url, { ...options, headers });
  }
  return response;
}
