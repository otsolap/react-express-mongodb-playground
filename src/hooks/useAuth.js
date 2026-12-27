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

  async function signIn(payload) {
    dispatch({ type: 'saveStart' });
    try {
      const user = await login(payload);
      dispatch({ type: 'user', user });
      return user;
    } catch (err) {
      dispatch({ type: 'error', error: err.message });
      return null;
    } finally {
      dispatch({ type: 'saveEnd' });
    }
  }

  async function signUp(payload) {
    dispatch({ type: 'saveStart' });
    try {
      const user = await register(payload);
      dispatch({ type: 'user', user });
      return user;
    } catch (err) {
      dispatch({ type: 'error', error: err.message });
      return null;
    } finally {
      dispatch({ type: 'saveEnd' });
    }
  }

  async function signOut() {
    dispatch({ type: 'saveStart' });
    try {
      await logout();
      dispatch({ type: 'user', user: null });
      return true;
    } catch (err) {
      dispatch({ type: 'error', error: err.message });
      return false;
    } finally {
      dispatch({ type: 'saveEnd' });
    }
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
