import { useId } from 'react'
import { XIcon } from './Icons'
import Modal from './Modal'

const SHORTCUTS = [
  ['C', 'Crear incidencia'],
  ['/', 'Buscar en el tablero'],
  ['B', 'Ir al tablero'],
  ['L', 'Ir a la lista'],
  ['?', 'Ver los atajos'],
  ['Esc', 'Cerrar ventana o cancelar edición'],
  ['Enter', 'Abrir la tarjeta enfocada / guardar el campo'],
]

export default function ShortcutsModal({ onClose }) {
  const id = useId()
  return (
    <Modal labelledBy={id} onClose={onClose} size="sm">
      <header className="modal__header">
        <h2 id={id} className="modal__title">
          Atajos de teclado
        </h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Cerrar">
          <XIcon />
        </button>
      </header>
      <div className="modal__body">
        <dl className="shortcuts">
          {SHORTCUTS.map(([key, label]) => (
            <div key={key} className="shortcuts__row">
              <dt>
                <kbd>{key}</kbd>
              </dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Modal>
  )
}
