import { getTodos } from '../db/client.js';
import { notFound } from '../http/errors.js';
import { serializeTodo } from './serialize.js';
import { parseListQuery, parseTodoId } from './validate.js';

function owned(userId, extra = {}) {
  return { userId, ...extra };
}

async function orderedDocs(userId, filter = {}) {
  return getTodos()
    .find(owned(userId, filter))
    .sort({ position: 1, _id: 1 })
    .toArray();
}

async function reindex(userId) {
  const docs = await orderedDocs(userId);
  await Promise.all(
    docs.map((doc, position) =>
      getTodos().updateOne({ _id: doc._id, userId }, { $set: { position } }),
    ),
  );
}

export async function listTodos(userId, query) {
  const docs = await orderedDocs(userId, parseListQuery(query));
  return docs.map(serializeTodo);
}

export async function getTodo(userId, id) {
  const doc = await getTodos().findOne(owned(userId, { _id: parseTodoId(id) }));
  if (!doc) throw notFound('Todo not found.');
  return serializeTodo(doc);
}

export async function createTodo(userId, input) {
  const todos = getTodos();
  await todos.updateMany({ userId }, { $inc: { position: 1 } });
  const result = await todos.insertOne({ ...input, userId, position: 0 });
  const doc = await todos.findOne({ _id: result.insertedId, userId });
  return serializeTodo(doc);
}

export async function updateTodo(userId, id, input) {
  const doc = await getTodos().findOneAndUpdate(
    owned(userId, { _id: parseTodoId(id) }),
    { $set: input },
    { returnDocument: 'after' },
  );
  if (!doc) throw notFound('Todo not found.');
  return serializeTodo(doc);
}

export async function deleteTodo(userId, id) {
  const todos = getTodos();
  const objectId = parseTodoId(id);
  const docs = await orderedDocs(userId);
  const index = docs.findIndex((doc) => doc._id.equals(objectId));
  if (index < 0) throw notFound('Todo not found.');

  const doc = docs[index];
  const beforeId = docs[index + 1]?._id.toString() ?? null;
  await todos.deleteOne({ _id: objectId, userId });
  await reindex(userId);

  return {
    ...serializeTodo(doc),
    index,
    beforeId,
  };
}

export async function restoreTodo(userId, id, input) {
  const todos = getTodos();
  const objectId = parseTodoId(id);
  const existing = await todos.findOne({ _id: objectId });
  if (existing) {
    if (!existing.userId?.equals(userId)) throw notFound('Todo not found.');
    return serializeTodo(existing);
  }

  const docs = await orderedDocs(userId);
  let index = docs.length;

  if (input.beforeId) {
    const beforeIndex = docs.findIndex((doc) => doc._id.toString() === input.beforeId);
    if (beforeIndex >= 0) index = beforeIndex;
    else if (input.index !== null) index = Math.min(input.index, docs.length);
  } else if (input.index !== null) {
    index = Math.min(input.index, docs.length);
  }

  await todos.updateMany(
    { userId, position: { $gte: index } },
    { $inc: { position: 1 } },
  );
  await todos.insertOne({
    _id: objectId,
    userId,
    title: input.title,
    description: input.description,
    done: input.done,
    dueDate: input.dueDate,
    position: index,
  });
  await reindex(userId);

  const doc = await todos.findOne({ _id: objectId, userId });
  return serializeTodo(doc);
}

export async function clearCompleted(userId) {
  const result = await getTodos().deleteMany({ userId, done: true });
  await reindex(userId);
  return { deleted: result.deletedCount };
}
