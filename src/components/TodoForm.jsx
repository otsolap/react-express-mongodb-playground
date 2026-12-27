import { useEffect, useRef } from 'react';
import { Field } from '../partials/Field.jsx';
import {
  applyTodoValidity,
  bindFormA11y,
  descriptionError,
  dueDateError,
  titleError,
} from '../validation.js';

export function TodoForm({
  form,
  editingId,
  saving,
  onFieldChange,
  onSubmit,
  onCancel,
}) {
  const formRef = useRef(null);
  const titleRef = useRef(null);

  useEffect(() => {
    const formEl = formRef.current;
    if (!formEl) return undefined;
    applyTodoValidity(formEl);
    return bindFormA11y(formEl);
  }, [editingId]);

  useEffect(() => {
    if (!editingId) return;
    titleRef.current?.focus();
  }, [editingId]);

  function onFormInput(event) {
    applyTodoValidity(event.currentTarget);
  }

  return (
    <form
      ref={formRef}
      className="card todo-form"
      action="/api/todos"
      method="POST"
      aria-labelledby="form-heading"
      onInput={onFormInput}
      onSubmit={onSubmit}
    >
      <h2 id="form-heading">{editingId ? 'Edit task' : 'New task'}</h2>
      <p className="hint">Fields marked * are required.</p>

      <Field
        id="title"
        name="title"
        label="Task"
        hint="Required. 120 characters or fewer."
        error={titleError(form.title) || 'Enter a task.'}
        value={form.title}
        onChange={(event) => onFieldChange('title', event.target.value)}
        required
        autoComplete="off"
        enterKeyHint="done"
        placeholder="Write a task"
        inputRef={titleRef}
      />

      <Field
        id="description"
        name="description"
        label="Note (optional)"
        hint="Optional. 280 characters or fewer."
        error={descriptionError(form.description) || 'Use 280 characters or fewer.'}
        value={form.description}
        onChange={(event) => onFieldChange('description', event.target.value)}
        autoComplete="off"
        placeholder="Add a note"
        multiline
        count={{
          value: form.description.length,
          max: 280,
          over: form.description.length > 280,
        }}
      />

      <Field
        id="dueDate"
        name="dueDate"
        label="Due date (optional)"
        hint="Optional calendar date."
        error={dueDateError(form.dueDate) || 'Enter a valid date.'}
        value={form.dueDate}
        onChange={(event) => onFieldChange('dueDate', event.target.value)}
        type="date"
      />

      <div className="actions">
        <button type="submit" disabled={saving}>
          {editingId ? 'Save changes' : 'Add task'}
        </button>
        {editingId ? (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
