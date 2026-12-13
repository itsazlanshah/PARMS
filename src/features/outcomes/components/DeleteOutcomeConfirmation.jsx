function DeleteOutcomeConfirmation({ onCancel, onConfirm, row }) {
  return (
    <div className="outcome-confirmation-backdrop">
      <section
        aria-labelledby="delete-outcome-heading"
        aria-modal="true"
        className="outcome-confirmation-dialog"
        role="dialog"
      >
        <h2 id="delete-outcome-heading">Delete review outcome?</h2>
        <p>
          The outcome for {row.review.reviewId} will be archived and removed from the active
          outcomes list. Its history will be preserved.
        </p>
        <div className="outcome-confirmation-actions">
          <button className="secondary-button" onClick={onCancel} type="button">Cancel</button>
          <button className="danger-button" onClick={onConfirm} type="button">
            Delete Outcome
          </button>
        </div>
      </section>
    </div>
  )
}

export default DeleteOutcomeConfirmation
