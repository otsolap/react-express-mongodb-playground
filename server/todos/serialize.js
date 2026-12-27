export function serializeTodo(doc) {
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description ?? '',
    done: Boolean(doc.done),
    dueDate: doc.dueDate ?? null,
  };
}
