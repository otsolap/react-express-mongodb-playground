import { useEffect, useRef, useState } from 'react';
import { PasswordField } from '../partials/PasswordField.jsx';
import { Field } from '../partials/Field.jsx';
import {
  applyAuthValidity,
  bindFormA11y,
  emailError,
  nameError,
  passwordError,
} from '../validation.js';

const emptyForm = { name: '', email: '', password: '' };

export function AuthForm({ mode, saving, onModeChange, onSubmit }) {
  const creating = mode === 'signup';
  const [form, setForm] = useState(emptyForm);
  const formRef = useRef(null);

  useEffect(() => {
    const formEl = formRef.current;
    if (!formEl) return undefined;
    applyAuthValidity(formEl, { creating });
    return bindFormA11y(formEl);
  }, [creating]);

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function onFormInput(event) {
    applyAuthValidity(event.currentTarget, { creating });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const formEl = event.currentTarget;
    applyAuthValidity(formEl, { creating });
    if (!formEl.checkValidity()) {
      formEl.reportValidity();
      return;
    }

    const saved = await onSubmit({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
    });
    if (saved) setForm(emptyForm);
  }

  return (
    <form
      ref={formRef}
      className="card auth-form"
      action={creating ? '/api/auth/register' : '/api/auth/login'}
      method="POST"
      aria-labelledby="auth-heading"
      onInput={onFormInput}
      onSubmit={handleSubmit}
    >
      <h2 id="auth-heading">{creating ? 'Create account' : 'Sign in'}</h2>
      <p className="hint">Fields marked * are required.</p>

      {creating ? (
        <Field
          id="name"
          name="name"
          label="Name"
          hint="Required. 80 characters or fewer."
          error={nameError(form.name) || 'Enter a name.'}
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
          autoComplete="name"
          enterKeyHint="next"
          maxLength={80}
          required
        />
      ) : null}

      <Field
        id="email"
        name="email"
        label="Email"
        hint="Required."
        error={emailError(form.email) || 'Enter an email address.'}
        value={form.email}
        onChange={(event) => updateField('email', event.target.value)}
        type="email"
        autoComplete="username"
        enterKeyHint="next"
        required
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
      />

      <PasswordField
        id="password"
        label="Password"
        hint={creating ? 'Required. 8 characters or more.' : 'Required.'}
        error={
          passwordError(form.password, { creating }) ||
          (creating ? 'Use 8 characters or more.' : 'Enter a password.')
        }
        value={form.password}
        onChange={(event) => updateField('password', event.target.value)}
        autoComplete={creating ? 'new-password' : 'current-password'}
        enterKeyHint="done"
        minLength={creating ? 8 : undefined}
      />

      <div className="actions">
        <button type="submit" disabled={saving}>
          {creating ? 'Create account' : 'Sign in'}
        </button>
        <button
          type="button"
          onClick={() => onModeChange(creating ? 'signin' : 'signup')}
        >
          {creating ? 'Sign in' : 'Create account'}
        </button>
      </div>
    </form>
  );
}
