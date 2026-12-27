import { useEffect, useReducer } from 'react';
import { currentUser, login, logout, register } from '../api/auth.js';

const initialState = {
  user: null,
  ready: false,
  saving: false,
  error: '',
};

function reducer(state, action) {
  switch (action.type) {
    case 'ready':
      return { ...state, user: action.user, ready: true, error: '' };
    case 'saveStart':
      return { ...state, saving: true, error: '' };
    case 'saveEnd':
      return { ...state, saving: false };
    case 'user':
      return { ...state, user: action.user, error: '' };
    case 'error':
      return { ...state, error: action.error };
    default:
      return state;
  }
}

export function useAuth() {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    currentUser()
      .then((user) => dispatch({ type: 'ready', user }))
      .catch((err) => {
        dispatch({ type: 'ready', user: null });
        dispatch({ type: 'error', error: err.message });
      });
  }, []);

  async function runAuthAction(action, fallback) {
    dispatch({ type: 'saveStart' });
    try {
      return await action();
    } catch (err) {
      dispatch({ type: 'error', error: err.message });
      return fallback;
    } finally {
      dispatch({ type: 'saveEnd' });
    }
  }

  function signIn(payload) {
    return runAuthAction(async () => {
      const user = await login(payload);
      dispatch({ type: 'user', user });
      return user;
    }, null);
  }

  function signUp(payload) {
    return runAuthAction(async () => {
      const user = await register(payload);
      dispatch({ type: 'user', user });
      return user;
    }, null);
  }

  function signOut() {
    return runAuthAction(async () => {
      await logout();
      dispatch({ type: 'user', user: null });
      return true;
    }, false);
  }

  function clearSession() {
    dispatch({ type: 'user', user: null });
  }

  return {
    user: state.user,
    ready: state.ready,
    saving: state.saving,
    error: state.error,
    signIn,
    signUp,
    signOut,
    clearSession,
  };
}
