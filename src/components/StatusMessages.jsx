export function StatusMessages({ message, error }) {
  return (
    <>
      <p
        className="status-message"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {message}
      </p>
      {error ? (
        <p className="status-message status-message--error" role="alert">
          {error}
        </p>
      ) : null}
    </>
  );
}
