import { XIcon } from './Icons'

export default function Toast({ toast, onDismiss }) {
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <div className="toast" key={toast.id}>
          <span>{toast.message}</span>
          {toast.actionLabel && (
            <button
              type="button"
              className="toast__action"
              onClick={() => {
                toast.onAction?.()
                onDismiss()
              }}
            >
              {toast.actionLabel}
            </button>
          )}
          <button type="button" className="toast__close" onClick={onDismiss} aria-label="Cerrar aviso">
            <XIcon size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
