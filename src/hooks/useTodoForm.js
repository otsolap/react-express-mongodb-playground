import { useReducer } from 'react';

const emptyForm = { title: '', description: '', dueDate: '' };

const initialState = { form: emptyForm, editingId: null };

function reducer(state, action) {
  switch (action.type) {
    case 'reset':
      return initialState;
    case 'edit':
      return {
        editingId: action.todo.id,
        form: {
          title: action.todo.title,
          description: action.todo.description ?? '',
          dueDate: action.todo.dueDate ?? '',
        },
      };
    case 'field':
      return {
        ...state,
        form: { ...state.form, [action.name]: action.value },
      };
    default:
      return state;
  }
}

export function useTodoForm() {
  const [state, dispatch] = useReducer(reducer, initialState);

  function startEdit(todo) {
    dispatch({ type: 'edit', todo });
  }

  function updateField(name, value) {
    dispatch({ type: 'field', name, value });
  }

  function reset() {
    dispatch({ type: 'reset' });
  }

  function payload(done = false) {
    return {
      title: state.form.title.trim(),
      description: state.form.description.trim(),
      dueDate: state.form.dueDate.trim() || null,
      done,
    };
  }

  return {
    form: state.form,
    editingId: state.editingId,
    startEdit,
    updateField,
    reset,
    payload,
  };
}
