export function todayIso() {
  if (typeof Temporal !== 'undefined') {
    return Temporal.Now.plainDateISO().toString();
  }

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  if (typeof Temporal !== 'undefined') {
    try {
      Temporal.PlainDate.from(value);
      return true;
    } catch {
      return false;
    }
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function formatDueDate(value) {
  if (!value) return '';

  if (typeof Temporal !== 'undefined') {
    return Temporal.PlainDate.from(value).toLocaleString(undefined, {
      dateStyle: 'medium',
    });
  }

  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    dateStyle: 'medium',
  });
}

export function dueState(dueDate, done) {
  if (!dueDate || done) return '';
  const today = todayIso();
  if (dueDate < today) return 'overdue';
  if (dueDate === today) return 'today';
  return 'upcoming';
}
