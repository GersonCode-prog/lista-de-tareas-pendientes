import { useState } from 'react'
import { ISSUE_TYPE_IDS, ISSUE_TYPES } from '../data/constants'
import { IssueTypeIcon, PlusIcon } from './Icons'

/** Creación rápida al pie de una columna, como en los tableros ágiles. */
export default function InlineCreate({ status, statusLabel, onCreate }) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [type, setType] = useState('tarea')

  const close = () => {
    setOpen(false)
    setTitle('')
  }

  const submit = () => {
    if (!title.trim()) return
    onCreate({ title, type, status })
    setTitle('')
  }

  if (!open) {
    return (
      <button type="button" className="inline-create__trigger" onClick={() => setOpen(true)}>
        <PlusIcon size={16} />
        Crear
        <span className="sr-only"> incidencia en {statusLabel}</span>
      </button>
    )
  }

  return (
    <div
      className="inline-create"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget) && !title.trim()) close()
      }}
    >
      <label className="sr-only" htmlFor={`inline-${status}`}>
        Resumen de la nueva incidencia en {statusLabel}
      </label>
      <textarea
        id={`inline-${status}`}
        className="inline-create__input"
        rows={2}
        maxLength={255}
        placeholder="¿Qué hay que hacer?"
        value={title}
        autoFocus
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            submit()
          } else if (e.key === 'Escape') {
            close()
          }
        }}
      />
      <div className="inline-create__bar">
        <div className="select-with-icon select-with-icon--mini">
          <IssueTypeIcon type={type} />
          <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Tipo de incidencia">
            {ISSUE_TYPE_IDS.map((t) => (
              <option key={t} value={t}>
                {ISSUE_TYPES[t].label}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="button button--primary button--sm" onClick={submit} disabled={!title.trim()}>
          Crear
        </button>
      </div>
    </div>
  )
}
