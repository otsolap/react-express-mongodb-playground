import { AppHeader } from '../partials/AppHeader.jsx';
import { SkipLink } from '../partials/SkipLink.jsx';
import { ConfirmDialog } from './ConfirmDialog.jsx';
import { StatusMessages } from './StatusMessages.jsx';
import { TodoForm } from './TodoForm.jsx';
import { TodoList } from './TodoList.jsx';

export function AppLayout({
  user,
  authSaving,
  message,
  error,
  openCount,
  form,
  editingId,
  saving,
  todos,
  filter,
  query,
  pendingDelete,
  emptyMessage,
  showPager,
  currentPage,
  pageCount,
  doneCount,
  listRef,
  dialogRef,
  onFieldChange,
  onSubmit,
  onCancel,
  onFilter,
  onQuery,
  onToggle,
  onEdit,
  onDelete,
  onUndo,
  onPrevious,
  onNext,
  onClearDone,
  onConfirmClear,
  onSignOut,
}) {
  return (
    <>
      <SkipLink />
      <AppHeader user={user} saving={authSaving} onSignOut={onSignOut} />
      <main id="content" className="page">
        <StatusMessages message={message} error={error} />
        <p className="lede">
          {openCount === 1 ? '1 open task.' : `${openCount} open tasks.`}
        </p>

        <div className="page__columns">
          <TodoForm
            form={form}
            editingId={editingId}
            saving={saving}
            onFieldChange={onFieldChange}
            onSubmit={onSubmit}
            onCancel={onCancel}
          />
          <TodoList
            todos={todos}
            filter={filter}
            query={query}
            editingId={editingId}
            pendingDelete={pendingDelete}
            emptyMessage={emptyMessage}
            showPager={showPager}
            currentPage={currentPage}
            pageCount={pageCount}
            doneCount={doneCount}
            listRef={listRef}
            onFilter={onFilter}
            onQuery={onQuery}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
            onUndo={onUndo}
            onPrevious={onPrevious}
            onNext={onNext}
            onClearDone={onClearDone}
          />
        </div>
      </main>

      <ConfirmDialog
        dialogRef={dialogRef}
        title="Clear done tasks"
        message="Delete all done tasks? This cannot be undone."
        confirmLabel="Clear completed"
        onConfirm={onConfirmClear}
      />
    </>
  );
}
