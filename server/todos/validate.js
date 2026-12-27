import { ObjectId } from 'mongodb';
import { badRequest } from '../http/errors.js';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseTodoId(id) {
  if (!ObjectId.isValid(id) || String(new ObjectId(id)) !== id) {
    throw badRequest('Todo id is not valid.');
  }
  return new ObjectId(id);
}

export function parseTodo(body, { partial = false } = {}) {
  const input = {};

  if (!partial || body?.title !== undefined) {
    const title = String(body?.title ?? '').trim();
    if (!title) throw badRequest('Enter a task.');
    if (title.length > 120) throw badRequest('Use 120 characters or fewer.');
    input.title = title;
  }

  if (!partial || body?.description !== undefined) {
    const description = String(body?.description ?? '').trim();
    if (description.length > 280) {
      throw badRequest('Use 280 characters or fewer.');
    }
    input.description = description;
  }

  if (!partial || body?.done !== undefined) {
    if (body?.done === undefined) {
      input.done = false;
    } else if (typeof body.done !== 'boolean') {
      throw badRequest('Done must be true or false.');
    } else {
      input.done = body.done;
    }
  }

  if (!partial || body?.dueDate !== undefined) {
    input.dueDate = parseDueDate(body?.dueDate);
  }

  return input;
}

export function parseDueDate(value) {
  if (value === undefined || value === null || value === '') return null;
  const dueDate = String(value).trim();
  if (!DATE_PATTERN.test(dueDate) || !isCalendarDate(dueDate)) {
    throw badRequest('Enter a valid date.');
  }
  return dueDate;
}

export function parseListQuery(query) {
  const filter = {};

  if (query.done === 'true') filter.done = true;
  else if (query.done === 'false') filter.done = false;
  else if (query.done !== undefined && query.done !== '') {
    throw badRequest('Done must be true or false.');
  }

  const q = String(query.q ?? '').trim();
  if (q) {
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { description: { $regex: escaped, $options: 'i' } },
    ];
  }

  return filter;
}

export function parseRestore(body) {
  const todo = parseTodo(body);
  return {
    ...todo,
    index: parseIndex(body?.index),
    beforeId: parseBeforeId(body?.beforeId),
  };
}

function parseIndex(value) {
  if (value === undefined || value === null || value === '') return null;
  const index = Number(value);
  if (!Number.isInteger(index) || index < 0) {
    throw badRequest('Restore index is not valid.');
  }
  return index;
}

function parseBeforeId(value) {
  if (value === undefined || value === null || value === '') return null;
  const beforeId = String(value);
  parseTodoId(beforeId);
  return beforeId;
}

function isCalendarDate(value) {
  if (typeof Temporal !== 'undefined') {
    try {
      Temporal.PlainDate.from(value);
      return true;
    } catch {
      return false;
    }
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}
