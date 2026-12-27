export function Pager({ currentPage, pageCount, onPrevious, onNext }) {
  return (
    <nav className="pager" aria-label="Task pages">
      <button type="button" onClick={onPrevious} disabled={currentPage === 1}>
        Previous
      </button>
      <p className="pager__status">
        Page {currentPage} of {pageCount}
      </p>
      <button
        type="button"
        onClick={onNext}
        disabled={currentPage === pageCount}
      >
        Next
      </button>
    </nav>
  );
}
