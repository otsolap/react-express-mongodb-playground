import { dueState, formatDueDate } from '../dates.js';

export function TodoItem({ todo, editing, onToggle, onEdit, onDelete }) {
  const due = dueState(todo.dueDate, todo.done);
  const dueLabel =
    due === 'overdue'
      ? `Overdue ${formatDueDate(todo.dueDate)}`
      : due === 'today'
        ? `Due today, ${formatDueDate(todo.dueDate)}`
        : todo.dueDate
          ? `Due ${formatDueDate(todo.dueDate)}`
          : '';
  const itemClass = [
    'list__item',
    todo.done ? 'list__item--done' : '',
    editing ? 'list__item--editing' : '',
  ]
    .filter(Boolean)
    .join(' ');

  function onCheckKeyDown(event) {
    if (event.key !== 'Enter' || event.repeat) return;
    event.preventDefault();
    onToggle(todo.id);
  }

  return (
    <li className={itemClass}>
      <div className="task">
        <label className="check">
          <input
            type="checkbox"
            checked={todo.done}
            onChange={() => onToggle(todo.id)}
            onKeyDown={onCheckKeyDown}
          />
          <span>{todo.title}</span>
        </label>
        {todo.description ? <p className="note">{todo.description}</p> : null}
        {dueLabel ? (
          <p className={due === 'overdue' ? 'due due--overdue' : 'due'}>
            {dueLabel}
          </p>
        ) : null}
      </div>
      <div className="row-actions">
        <button type="button" onClick={() => onEdit(todo)}>
          Edit <span className="visually-hidden">{todo.title}</span>
        </button>
        <button type="button" onClick={() => onDelete(todo.id)}>
          Delete <span className="visually-hidden">{todo.title}</span>
        </button>
      </div>
    </li>
  );
}
