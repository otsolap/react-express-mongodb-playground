export function StatusMessages({ message, error }) {
  return (
    <>
      <p className="status" role="status" aria-live="polite" aria-atomic="true">
        {message}
      </p>
      {error ? (
        <p className="banner" role="alert">
          {error}
        </p>
      ) : null}
    </>
  );
}
