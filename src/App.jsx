import { useRef } from 'react';
import { AppLayout } from './components/AppLayout.jsx';
import { useDialog } from './hooks/useDialog.js';
import { useTodoForm } from './hooks/useTodoForm.js';
import { useTodos } from './hooks/useTodos.js';
import { applyTodoValidity } from './validation.js';

export default function App() {
  const todos = useTodos();
  const form = useTodoForm();
  const dialog = useDialog();
  const listRef = useRef(null);

  function focusList() {
    listRef.current?.focus();
  }

  function startEdit(todo) {
    form.startEdit(todo);
  }

  function cancelEdit() {
    form.reset();
    focusList();
  }

  async function onSubmit(event) {
    event.preventDefault();
    const formEl = event.currentTarget;
    applyTodoValidity(formEl);
    if (!formEl.checkValidity()) {
      formEl.reportValidity();
      return;
    }

    const editing = Boolean(form.editingId);
    const current = todos.todos.find((todo) => todo.id === form.editingId);
    const saved = await todos.saveTodo(
      form.payload(current?.done ?? false),
      form.editingId,
    );
    if (!saved) return;
    form.reset();
    if (editing) focusList();
  }

  async function onDelete(id) {
    const removed = await todos.deleteTodo(id);
    if (removed && form.editingId === id) form.reset();
  }

  async function onUndo() {
    const restored = await todos.undoDelete();
    if (restored) focusList();
  }

  function askClearDone() {
    dialog.open();
  }

  async function confirmClear() {
    const cleared = await todos.clearDone();
    if (cleared) dialog.close();
  }

  return (
    <AppLayout
      message={todos.message}
      error={todos.error}
      openCount={todos.openCount}
      form={form.form}
      editingId={form.editingId}
      saving={todos.saving}
      todos={todos.pagedTodos}
      filter={todos.filter}
      query={todos.query}
      pendingDelete={todos.pendingDelete}
      emptyMessage={todos.emptyMessage}
      showPager={todos.showPager}
      currentPage={todos.currentPage}
      pageCount={todos.pageCount}
      doneCount={todos.doneCount}
      listRef={listRef}
      dialogRef={dialog.dialogRef}
      onFieldChange={form.updateField}
      onSubmit={onSubmit}
      onCancel={cancelEdit}
      onFilter={todos.setFilter}
      onQuery={todos.setQuery}
      onToggle={todos.toggleTodo}
      onEdit={startEdit}
      onDelete={onDelete}
      onUndo={onUndo}
      onPrevious={todos.previousPage}
      onNext={todos.nextPage}
      onClearDone={askClearDone}
      onConfirmClear={confirmClear}
    />
  );
}
