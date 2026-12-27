export function Field({
  id,
  label,
  hint,
  error,
  required = false,
  multiline = false,
  count = null,
  inputRef,
  describedBy = [],
  ...inputProps
}) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const countId = `${id}-count`;
  const described = [hintId, ...describedBy, count !== null ? countId : null]
    .filter(Boolean)
    .join(' ');
  const shared = {
    id,
    name: inputProps.name,
    value: inputProps.value,
    onChange: inputProps.onChange,
    onInput: inputProps.onInput,
    required,
    minLength: inputProps.minLength,
    maxLength: inputProps.maxLength,
    autoComplete: inputProps.autoComplete,
    autoCapitalize: inputProps.autoCapitalize,
    autoCorrect: inputProps.autoCorrect,
    enterKeyHint: inputProps.enterKeyHint,
    spellCheck: inputProps.spellCheck,
    placeholder: inputProps.placeholder,
    'aria-describedby': described,
    'data-error': errorId,
    'aria-invalid': 'false',
  };

  return (
    <div className="text-field">
      <label className="text-field__label" htmlFor={id}>
        {label}{' '}
        {required ? (
          <span className="text-field__mark" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      <span id={hintId} className="text-field__hint">
        {hint}
      </span>
      {multiline ? (
        <textarea
          {...shared}
          ref={inputRef}
          className="text-field__input text-field__input--multiline"
          rows={4}
        />
      ) : (
        <input
          {...shared}
          ref={inputRef}
          className="text-field__input"
          type={inputProps.type || 'text'}
          inputMode={inputProps.inputMode}
        />
      )}
      {count !== null ? (
        <p
          id={countId}
          className={
            count.over
              ? 'text-field__count text-field__count--over'
              : 'text-field__count'
          }
        >
          {count.value} of {count.max} characters
        </p>
      ) : null}
      <div id={errorId} className="text-field__error">
        {error}
      </div>
    </div>
  );
}
