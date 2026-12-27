import { useState } from 'react';
import { Field } from './Field.jsx';

export function PasswordField({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  autoComplete,
  enterKeyHint,
  minLength,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-field">
      <Field
        id={id}
        name="password"
        label={label}
        hint={hint}
        error={error}
        value={value}
        onChange={onChange}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        enterKeyHint={enterKeyHint}
        minLength={minLength}
        maxLength={128}
        required
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
      />
      <button
        type="button"
        className="password-field__toggle"
        aria-pressed={visible}
        aria-controls={id}
        onClick={() => setVisible((current) => !current)}
      >
        {visible ? 'Hide password' : 'Show password'}
      </button>
    </div>
  );
}
