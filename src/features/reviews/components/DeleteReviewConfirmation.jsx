function DeleteReviewConfirmation({ onCancel, onConfirm, review }) {
  return (
    <div className="review-dialog-backdrop">
      <section
        aria-labelledby="delete-review-heading"
        aria-modal="true"
        className="review-delete-dialog"
        role="alertdialog"
      >
        <h2 id="delete-review-heading">Delete review?</h2>
        <p>
          This will permanently delete {review.reviewId} ({review.reviewType}) scheduled for{' '}
          {review.scheduledDate || 'an unspecified date'}.
        </p>
        <div className="review-form-actions">
          <button autoFocus className="secondary-button" onClick={onCancel} type="button">
            Cancel
          </button>
          <button className="danger-button" onClick={onConfirm} type="button">
            Delete Review
          </button>
        </div>
      </section>
    </div>
  )
}

export default DeleteReviewConfirmation
