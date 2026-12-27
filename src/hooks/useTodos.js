import { useEffect, useMemo, useReducer, useRef } from 'react';
import {
  clearCompleted,
  create,
  list,
  remove,
  restore,
  update,
} from '../api/todos.js';

const PAGE_SIZE = 10;
const UNDO_MS = 5000;

const initialState = {
  todos: [],
  filter: 'all',
  query: '',
  page: 1,
  pendingDelete: null,
  message: '',
  error: '',
  saving: false,
  loaded: false,
};

function matchesFilter(todo, filter) {
  if (filter === 'open') return !todo.done;
  if (filter === 'done') return todo.done;
  return true;
}

function matchesQuery(todo, query) {
  if (!query) return true;
  const needle = query.toLowerCase();
  return (
    todo.title.toLowerCase().includes(needle) ||
    todo.description.toLowerCase().includes(needle)
  );
}

function reducer(state, action) {
  switch (action.type) {
    case 'loaded':
      return { ...state, todos: action.todos, loaded: true, error: '' };
    case 'filter':
      return { ...state, filter: action.filter, page: 1 };
    case 'query':
      return { ...state, query: action.query, page: 1 };
    case 'page':
      return { ...state, page: action.page };
    case 'saveStart':
      return { ...state, saving: true, error: '' };
    case 'saveEnd':
      return { ...state, saving: false };
    case 'todos':
      return { ...state, todos: action.todos };
    case 'pendingDelete':
      return { ...state, pendingDelete: action.pendingDelete };
    case 'message':
      return { ...state, message: action.message };
    case 'error':
      return { ...state, error: action.error };
    default:
      return state;
  }
}

export function useTodos() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const undoTimer = useRef(null);
  const announceTimer = useRef(null);
  const seenFirstId = useRef(null);

  const visibleTodos = useMemo(
    () =>
      state.todos.filter(
        (todo) =>
          matchesFilter(todo, state.filter) && matchesQuery(todo, state.query),
      ),
    [state.todos, state.filter, state.query],
  );

  const pageCount = Math.max(1, Math.ceil(visibleTodos.length / PAGE_SIZE));
  const currentPage = Math.min(state.page, pageCount);
  const pagedTodos = visibleTodos.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const openCount = state.todos.filter((todo) => !todo.done).length;
  const doneCount = state.todos.filter((todo) => todo.done).length;
  const showPager = visibleTodos.length > PAGE_SIZE;

  const emptyMessage = (() => {
    if (state.todos.length === 0) {
      return state.pendingDelete
        ? 'No tasks in the list.'
        : 'No tasks yet. Add one above.';
    }
    if (state.query && visibleTodos.length === 0) return 'No matching tasks.';
    if (state.filter === 'open') return 'No open tasks.';
    if (state.filter === 'done') return 'No done tasks.';
    return 'No matching tasks.';
  })();

  function announce(message) {
    dispatch({ type: 'message', message: '' });
    clearTimeout(announceTimer.current);
    announceTimer.current = setTimeout(() => {
      dispatch({ type: 'message', message });
    }, 50);
  }

  function clearUndoTimer() {
    if (undoTimer.current === null) return;
    clearTimeout(undoTimer.current);
    undoTimer.current = null;
  }

  async function loadTodos() {
    const todos = await list();
    dispatch({ type: 'loaded', todos });
    return todos;
  }

  useEffect(() => {
    loadTodos().catch((err) => dispatch({ type: 'error', error: err.message }));
    document.title = 'Tasks | react-express-mongodb-playground';
    return () => {
      clearUndoTimer();
      clearTimeout(announceTimer.current);
    };
  }, []);

  useEffect(() => {
    const firstId = state.todos[0]?.id ?? null;
    if (seenFirstId.current !== null && firstId !== seenFirstId.current) {
      dispatch({ type: 'page', page: 1 });
    }
    seenFirstId.current = firstId;
  }, [state.todos]);

  useEffect(() => {
    if (state.page > pageCount) {
      dispatch({ type: 'page', page: pageCount });
    }
  }, [state.page, pageCount]);

  function setFilter(filter) {
    dispatch({ type: 'filter', filter });
  }

  function setQuery(query) {
    dispatch({ type: 'query', query });
  }

  function previousPage() {
    dispatch({ type: 'page', page: Math.max(1, currentPage - 1) });
  }

  function nextPage() {
    dispatch({ type: 'page', page: Math.min(pageCount, currentPage + 1) });
  }

  async function saveTodo(payload, editingId) {
    dispatch({ type: 'saveStart' });
    try {
      const todo = editingId
        ? await update(editingId, payload)
        : await create(payload);
      const todos = await list();
      dispatch({ type: 'todos', todos });
      announce(editingId ? `Saved ${todo.title}.` : `Added ${todo.title}.`);
      return todo;
    } catch (err) {
      dispatch({ type: 'error', error: err.message });
      return null;
    } finally {
      dispatch({ type: 'saveEnd' });
    }
  }

  async function toggleTodo(id) {
    const current = state.todos.find((todo) => todo.id === id);
    if (!current) return;
    try {
      await update(id, {
        title: current.title,
        description: current.description,
        dueDate: current.dueDate,
        done: !current.done,
      });
      dispatch({ type: 'todos', todos: await list() });
    } catch (err) {
      dispatch({ type: 'error', error: err.message });
    }
  }

  async function deleteTodo(id) {
    try {
      const removed = await remove(id);
      dispatch({ type: 'todos', todos: await list() });
      dispatch({ type: 'pendingDelete', pendingDelete: removed });
      announce(`Deleted ${removed.title}.`);
      clearUndoTimer();
      undoTimer.current = setTimeout(() => {
        undoTimer.current = null;
        dispatch({ type: 'pendingDelete', pendingDelete: null });
      }, UNDO_MS);
      return removed;
    } catch (err) {
      dispatch({ type: 'error', error: err.message });
      return null;
    }
  }

  async function undoDelete() {
    const pending = state.pendingDelete;
    if (!pending) return null;
    clearUndoTimer();
    try {
      await restore(pending.id, {
        title: pending.title,
        description: pending.description,
        done: pending.done,
        dueDate: pending.dueDate,
        index: pending.index,
        beforeId: pending.beforeId,
      });
      dispatch({ type: 'todos', todos: await list() });
      dispatch({ type: 'pendingDelete', pendingDelete: null });
      announce(`Restored ${pending.title}.`);
      return pending;
    } catch (err) {
      dispatch({ type: 'error', error: err.message });
      return null;
    }
  }

  async function clearDone() {
    try {
      const result = await clearCompleted();
      dispatch({ type: 'todos', todos: await list() });
      announce(
        result.deleted === 1
          ? 'Cleared 1 done task.'
          : `Cleared ${result.deleted} done tasks.`,
      );
      return true;
    } catch (err) {
      dispatch({ type: 'error', error: err.message });
      return false;
    }
  }

  return {
    todos: state.todos,
    visibleTodos,
    pagedTodos,
    filter: state.filter,
    query: state.query,
    currentPage,
    pageCount,
    showPager,
    openCount,
    doneCount,
    emptyMessage,
    pendingDelete: state.pendingDelete,
    message: state.message,
    error: state.error,
    saving: state.saving,
    loaded: state.loaded,
    setFilter,
    setQuery,
    previousPage,
    nextPage,
    saveTodo,
    toggleTodo,
    deleteTodo,
    undoDelete,
    clearDone,
  };
}
