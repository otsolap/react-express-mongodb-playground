export function TodoSearch({ value, onChange }) {
  return (
    <search className="search-field">
      <form
        className="text-field"
        action="/api/todos"
        method="GET"
        aria-label="Search tasks"
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="text-field__label" htmlFor="todo-search">
          Search
        </label>
        <input
          id="todo-search"
          className="text-field__input"
          name="q"
          type="search"
          value={value}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck="false"
          enterKeyHint="search"
          onChange={(event) => onChange(event.target.value)}
        />
      </form>
    </search>
  );
}
