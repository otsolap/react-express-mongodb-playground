import { useEffect, useRef, useState } from 'react';
import { AppLayout } from './components/AppLayout.jsx';
import { AuthForm } from './components/AuthForm.jsx';
import { StatusMessages } from './components/StatusMessages.jsx';
import { useAuth } from './hooks/useAuth.js';
import { useDialog } from './hooks/useDialog.js';
import { useTodoForm } from './hooks/useTodoForm.js';
import { useTodos } from './hooks/useTodos.js';
import { AppHeader } from './partials/AppHeader.jsx';
import { SkipLink } from './partials/SkipLink.jsx';
import { applyTodoValidity } from './validation.js';

export default function App() {
  const auth = useAuth();

  if (!auth.ready) {
    return (
      <PageShell>
        <p className="lede">Loading…</p>
      </PageShell>
    );
  }

  if (!auth.user) {
    return <SignedOut auth={auth} />;
  }

  return <SignedIn key={auth.user.id} auth={auth} />;
}

function PageShell({ className = 'page', children }) {
  return (
    <>
      <SkipLink />
      <AppHeader />
      <main id="content" className={className}>
        {children}
      </main>
    </>
  );
}

function SignedOut({ auth }) {
  const [mode, setMode] = useState('signin');

  useEffect(() => {
    document.title =
      mode === 'signup'
        ? 'Create account | react-express-mongodb-playground'
        : 'Sign in | react-express-mongodb-playground';
  }, [mode]);

  async function onSubmit(payload) {
    if (mode === 'signup') return auth.signUp(payload);
    return auth.signIn({ email: payload.email, password: payload.password });
  }

  return (
    <PageShell className="page page--auth">
      <StatusMessages error={auth.error} />
      <AuthForm
        mode={mode}
        saving={auth.saving}
        onModeChange={setMode}
        onSubmit={onSubmit}
      />
    </PageShell>
  );
}

function SignedIn({ auth }) {
  const todos = useTodos({ onUnauthorized: auth.clearSession });
  const form = useTodoForm();
  const dialog = useDialog();
  const listRef = useRef(null);

  function focusList() {
    listRef.current?.focus();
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

  async function confirmClear() {
    const cleared = await todos.clearDone();
    if (cleared) dialog.close();
  }

  return (
    <AppLayout
      user={auth.user}
      authSaving={auth.saving}
      message={todos.message}
      error={todos.error || auth.error}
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
      onEdit={form.startEdit}
      onDelete={onDelete}
      onUndo={onUndo}
      onPrevious={todos.previousPage}
      onNext={todos.nextPage}
      onClearDone={dialog.open}
      onConfirmClear={confirmClear}
      onSignOut={auth.signOut}
    />
  );
}
