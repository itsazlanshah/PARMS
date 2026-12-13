function DeactivateUserConfirmation({ onCancel, onConfirm, user }) {
  return (
    <div className="user-dialog-backdrop">
      <section
        aria-labelledby="deactivate-user-heading"
        aria-modal="true"
        className="user-confirm-dialog"
        role="alertdialog"
      >
        <h2 id="deactivate-user-heading">Deactivate this account?</h2>
        <p><strong>{user.name}</strong> ({user.email}) will no longer be able to log in.</p>
        <p>The account and any associated review assignments and feedback will be preserved.</p>
        <div className="user-form-actions">
          <button autoFocus className="secondary-button" onClick={onCancel} type="button">
            Cancel
          </button>
          <button className="danger-button" onClick={onConfirm} type="button">
            Deactivate Account
          </button>
        </div>
      </section>
    </div>
  )
}

export default DeactivateUserConfirmation
