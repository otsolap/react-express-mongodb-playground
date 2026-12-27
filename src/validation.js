import { isCalendarDate } from './dates.js';

function linkError(el, shown) {
  const errorId = el.dataset.error;
  if (!errorId) return;
  const ids = (el.getAttribute('aria-describedby') || '')
    .split(/\s+/)
    .filter((id) => id && id !== errorId);
  if (shown) ids.push(errorId);
  if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
  else el.removeAttribute('aria-describedby');
}

const flagged = new WeakSet();
const announced = new WeakSet();
let announcer;
let announceTimer;
let announcedField;

function ensureAnnouncer() {
  if (announcer) return announcer;
  announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.classList.add('visually-hidden');
  document.body.append(announcer);
  return announcer;
}

function spokenText(node) {
  const copy = node.cloneNode(true);
  copy.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => {
    hidden.remove();
  });
  copy.querySelectorAll('[role="img"][aria-label]').forEach((icon) => {
    icon.replaceWith(`${icon.getAttribute('aria-label')}: `);
  });
  return copy.textContent.replace(/\s+/g, ' ').trim();
}

function announceError(el) {
  const error = document.getElementById(el.dataset.error);
  if (!error) return;
  const live = ensureAnnouncer();
  const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
  clearTimeout(announceTimer);
  live.textContent = '';
  announcedField = el;
  announceTimer = setTimeout(() => {
    live.textContent = label + spokenText(error);
  }, 500);
}

export function syncAria(el, announce = false) {
  if (!el?.matches?.('input, select, textarea')) return;

  if (el.matches(':user-invalid')) {
    if (announce && !announced.has(el)) {
      announceError(el);
      announced.add(el);
    }
    el.setAttribute('aria-invalid', 'true');
    linkError(el, true);
    flagged.add(el);
    return;
  }

  const markedInvalid = el.getAttribute('aria-invalid') === 'true';
  if (!flagged.has(el) && markedInvalid) return;

  el.setAttribute('aria-invalid', 'false');
  linkError(el, false);
  flagged.delete(el);
  announced.delete(el);
  if (announcedField === el) {
    clearTimeout(announceTimer);
    if (announcer) announcer.textContent = '';
  }
}

export function bindFormA11y(form) {
  form.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));

  const onBlur = (event) => syncAria(event.target, true);
  const onInput = (event) => {
    if (event.target.hasAttribute('aria-invalid')) syncAria(event.target);
  };
  const onChange = (event) => syncAria(event.target, true);
  const onInvalid = (event) => {
    announced.add(event.target);
    syncAria(event.target);
  };

  form.addEventListener('blur', onBlur, true);
  form.addEventListener('input', onInput);
  form.addEventListener('change', onChange, true);
  form.addEventListener('invalid', onInvalid, true);

  return () => {
    form.removeEventListener('blur', onBlur, true);
    form.removeEventListener('input', onInput);
    form.removeEventListener('change', onChange, true);
    form.removeEventListener('invalid', onInvalid, true);
  };
}

export function titleError(value) {
  const title = String(value ?? '').trim();
  if (!title) return 'Enter a task.';
  if (title.length > 120) return 'Use 120 characters or fewer.';
  return '';
}

export function descriptionError(value) {
  return String(value ?? '').length > 280 ? 'Use 280 characters or fewer.' : '';
}

export function dueDateError(value) {
  const dueDate = String(value ?? '').trim();
  if (!dueDate) return '';
  return isCalendarDate(dueDate) ? '' : 'Enter a valid date.';
}

export function nameError(value) {
  const name = String(value ?? '').trim();
  if (!name) return 'Enter a name.';
  if (name.length > 80) return 'Use 80 characters or fewer.';
  return '';
}

export function emailError(value) {
  const email = String(value ?? '').trim();
  if (!email) return 'Enter an email address.';
  return '';
}

export function passwordError(value, { creating = false } = {}) {
  const password = String(value ?? '');
  if (!password) return 'Enter a password.';
  if (creating && password.length < 8) return 'Use 8 characters or more.';
  if (password.length > 128) return 'Use 128 characters or fewer.';
  return '';
}

export function applyAuthValidity(form, { creating = false } = {}) {
  if (form.elements.name) {
    form.elements.name.setCustomValidity(nameError(form.elements.name.value));
  }
  form.elements.email.setCustomValidity(emailError(form.elements.email.value));
  form.elements.password.setCustomValidity(
    passwordError(form.elements.password.value, { creating }),
  );
}

export function applyTodoValidity(form) {
  const title = form.elements.title;
  const description = form.elements.description;
  const dueDate = form.elements.dueDate;

  title.setCustomValidity(titleError(title.value));
  description.setCustomValidity(descriptionError(description.value));
  if (dueDate) dueDate.setCustomValidity(dueDateError(dueDate.value));
}
