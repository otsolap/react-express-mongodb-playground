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
    autoComplete: inputProps.autoComplete,
    enterKeyHint: inputProps.enterKeyHint,
    spellCheck: inputProps.spellCheck,
    placeholder: inputProps.placeholder,
    'aria-describedby': described,
    'data-error': errorId,
    'aria-invalid': 'false',
  };

  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {required ? <span aria-hidden="true">*</span> : null}
      </label>
      <span id={hintId} className="hint">
        {hint}
      </span>
      {multiline ? (
        <textarea {...shared} ref={inputRef} rows={4} />
      ) : (
        <input
          {...shared}
          ref={inputRef}
          type={inputProps.type || 'text'}
          inputMode={inputProps.inputMode}
        />
      )}
      {count !== null ? (
        <p
          id={countId}
          className={count.over ? 'count count-over' : 'count'}
        >
          {count.value} of {count.max} characters
        </p>
      ) : null}
      <div id={errorId} className="error-msg">
        {error}
      </div>
    </div>
  );
}
