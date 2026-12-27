import { getTodos } from '../db/client.js';
import { notFound } from '../http/errors.js';
import { serializeTodo } from './serialize.js';
import { parseListQuery, parseTodoId } from './validate.js';

async function orderedDocs(filter = {}) {
  return getTodos().find(filter).sort({ position: 1, _id: 1 }).toArray();
}

async function reindex() {
  const docs = await orderedDocs();
  await Promise.all(
    docs.map((doc, position) =>
      getTodos().updateOne({ _id: doc._id }, { $set: { position } }),
    ),
  );
}

export async function listTodos(query) {
  const docs = await orderedDocs(parseListQuery(query));
  return docs.map(serializeTodo);
}

export async function getTodo(id) {
  const doc = await getTodos().findOne({ _id: parseTodoId(id) });
  if (!doc) throw notFound('Todo not found.');
  return serializeTodo(doc);
}

export async function createTodo(input) {
  const todos = getTodos();
  await todos.updateMany({}, { $inc: { position: 1 } });
  const result = await todos.insertOne({ ...input, position: 0 });
  const doc = await todos.findOne({ _id: result.insertedId });
  return serializeTodo(doc);
}

export async function updateTodo(id, input) {
  const doc = await getTodos().findOneAndUpdate(
    { _id: parseTodoId(id) },
    { $set: input },
    { returnDocument: 'after' },
  );
  if (!doc) throw notFound('Todo not found.');
  return serializeTodo(doc);
}

export async function deleteTodo(id) {
  const todos = getTodos();
  const objectId = parseTodoId(id);
  const docs = await orderedDocs();
  const index = docs.findIndex((doc) => doc._id.equals(objectId));
  if (index < 0) throw notFound('Todo not found.');

  const doc = docs[index];
  const beforeId = docs[index + 1]?._id.toString() ?? null;
  await todos.deleteOne({ _id: objectId });
  await reindex();

  return {
    ...serializeTodo(doc),
    index,
    beforeId,
  };
}

export async function restoreTodo(id, input) {
  const todos = getTodos();
  const objectId = parseTodoId(id);
  const existing = await todos.findOne({ _id: objectId });
  if (existing) return serializeTodo(existing);

  const docs = await orderedDocs();
  let index = docs.length;

  if (input.beforeId) {
    const beforeIndex = docs.findIndex((doc) => doc._id.toString() === input.beforeId);
    if (beforeIndex >= 0) index = beforeIndex;
    else if (input.index !== null) index = Math.min(input.index, docs.length);
  } else if (input.index !== null) {
    index = Math.min(input.index, docs.length);
  }

  await todos.updateMany({ position: { $gte: index } }, { $inc: { position: 1 } });
  await todos.insertOne({
    _id: objectId,
    title: input.title,
    description: input.description,
    done: input.done,
    dueDate: input.dueDate,
    position: index,
  });
  await reindex();

  const doc = await todos.findOne({ _id: objectId });
  return serializeTodo(doc);
}

export async function clearCompleted() {
  const result = await getTodos().deleteMany({ done: true });
  await reindex();
  return { deleted: result.deletedCount };
}
