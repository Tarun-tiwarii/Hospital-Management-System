export default function StatusAlert({ alert, onClose }) {
  if (!alert || !alert.message) return null;

  return (
    <div
      className={`alert ${
        alert.type === 'error' ? 'alert-error' : 'alert-success'
      }`}
      role="alert"
    >
      <span>{alert.message}</span>
      {onClose && (
        <button
          type="button"
          className="alert-close"
          onClick={onClose}
          aria-label="Dismiss message"
        >
          &times;
        </button>
      )}
    </div>
  );
}
