import { useEffect, useRef } from 'react'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** Diálogo modal accesible: Esc para cerrar, foco atrapado y devuelto al cerrar. */
export default function Modal({ labelledBy, onClose, size = 'md', children, initialFocusRef }) {
  const dialogRef = useRef(null)
  useEffect(() => {
    const previous = document.activeElement
    const dialog = dialogRef.current
    const target = initialFocusRef?.current ?? dialog.querySelector(FOCUSABLE) ?? dialog
    target.focus()
    document.body.classList.add('has-modal')

    return () => {
      document.body.classList.remove('has-modal')
      previous?.focus?.()
    }
  }, [initialFocusRef])

  // onKeyDown de React (no nativo) para que los campos internos puedan
  // detener la propagación de Esc antes de cerrar el modal
  const handleKeyDown = (event) => {
    const dialog = dialogRef.current
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose()
      return
    }
    if (event.key !== 'Tab') return
    const items = [...dialog.querySelectorAll(FOCUSABLE)]
    if (items.length === 0) return
    const first = items[0]
    const last = items[items.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        className={`modal modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        {children}
      </div>
    </div>
  )
}
