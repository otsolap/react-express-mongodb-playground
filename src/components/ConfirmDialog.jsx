export function ConfirmDialog({
  dialogRef,
  title,
  message,
  confirmLabel,
  onConfirm,
}) {
  function onSubmit(event) {
    const submitter = event.nativeEvent.submitter;
    if (submitter?.value === 'delete') {
      event.preventDefault();
      onConfirm();
    }
  }

  return (
    <dialog ref={dialogRef} className="dialog" aria-labelledby="delete-title">
      <h2 id="delete-title">{title}</h2>
      <p>{message}</p>
      <form method="dialog" className="actions" onSubmit={onSubmit}>
        <button value="cancel" autofocus="">
          Cancel
        </button>
        <button className="dialog__confirm" value="delete">
          {confirmLabel}
        </button>
      </form>
    </dialog>
  );
}
