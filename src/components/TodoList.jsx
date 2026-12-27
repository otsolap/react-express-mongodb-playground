import { useEffect, useRef } from 'react';
import { Pager } from '../partials/Pager.jsx';
import { TodoFilter } from '../partials/TodoFilter.jsx';
import { TodoItem } from '../partials/TodoItem.jsx';
import { TodoSearch } from '../partials/TodoSearch.jsx';

export function TodoList({
  todos,
  filter,
  query,
  editingId,
  pendingDelete,
  emptyMessage,
  showPager,
  currentPage,
  pageCount,
  doneCount,
  listRef,
  onFilter,
  onQuery,
  onToggle,
  onEdit,
  onDelete,
  onUndo,
  onPrevious,
  onNext,
  onClearDone,
}) {
  const undoRef = useRef(null);
  const hadPending = useRef(false);

  useEffect(() => {
    if (pendingDelete) {
      hadPending.current = true;
      undoRef.current?.focus();
      return;
    }
    if (hadPending.current && document.activeElement === document.body) {
      listRef.current?.focus();
    }
    hadPending.current = false;
  }, [pendingDelete, listRef]);

  return (
    <section
      ref={listRef}
      className="card todo-list-panel"
      tabIndex={-1}
      aria-labelledby="task-list-heading"
    >
      <div className="list-head">
        <h2 id="task-list-heading">Tasks</h2>
        <TodoFilter value={filter} onChange={onFilter} />
      </div>

      <TodoSearch value={query} onChange={onQuery} />

      {doneCount > 0 ? (
        <button type="button" className="button--quiet" onClick={onClearDone}>
          Clear completed
        </button>
      ) : null}

      {pendingDelete ? (
        <div className="undo">
          <p className="undo__text">Deleted {pendingDelete.title}.</p>
          <button
            ref={undoRef}
            type="button"
            className="undo__action"
            aria-label={`Undo delete of ${pendingDelete.title}`}
            onClick={onUndo}
          >
            Undo
          </button>
        </div>
      ) : null}

      {todos.length === 0 ? (
        <p className="empty">{emptyMessage}</p>
      ) : (
        <ul className="todo-list" role="list">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              editing={editingId === todo.id}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}

      {showPager ? (
        <Pager
          currentPage={currentPage}
          pageCount={pageCount}
          onPrevious={onPrevious}
          onNext={onNext}
        />
      ) : null}
    </section>
  );
}
