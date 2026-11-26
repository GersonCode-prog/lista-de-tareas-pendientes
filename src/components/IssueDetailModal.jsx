import { useId, useState } from 'react'
import {
  DONE_STATUS,
  ISSUE_TYPE_IDS,
  ISSUE_TYPES,
  PRIORITIES,
  PRIORITY_IDS,
  PROJECT,
  STATUS_BY_ID,
  STATUSES,
} from '../data/constants'
import { formatRelative } from '../utils/dates'
import { IssueTypeIcon, PriorityIcon, TrashIcon, XIcon } from './Icons'
import Modal from './Modal'
import { Avatar, DueDate } from './ui'

/** Devuelve el foco al diálogo (dispara el blur que guarda) para que Esc y Tab sigan funcionando. */
const focusDialog = (element) => element.closest('[role="dialog"]')?.focus()

/** Texto editable en línea: se guarda al salir del campo o con Enter; Esc revierte. */
function InlineText({ value, onSave, multiline = false, className = '', placeholder, label, required = false }) {
  const [draft, setDraft] = useState(value)
  const [editing, setEditing] = useState(false)

  // Si el valor cambia desde fuera (otra pestaña), se refleja mientras no se edita
  const shown = editing ? draft : value

  const commit = () => {
    setEditing(false)
    const next = draft.trim()
    if (required && !next) {
      setDraft(value)
      return
    }
    if (next !== value) onSave(next)
  }

  const props = {
    className: `inline-edit ${className}`,
    value: shown,
    placeholder,
    'aria-label': label,
    onFocus: () => {
      setDraft(value)
      setEditing(true)
    },
    onChange: (e) => setDraft(e.target.value),
    onBlur: commit,
    onKeyDown: (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setDraft(value)
        setEditing(false)
        focusDialog(e.currentTarget)
      } else if (e.key === 'Enter' && (!multiline || e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        focusDialog(e.currentTarget)
      }
    },
  }

  if (multiline) return <textarea rows={5} {...props} />
  // El resumen usa textarea para poder mostrar títulos largos en varias líneas
  return <textarea rows={1} {...props} onChange={(e) => setDraft(e.target.value.replace(/\n/g, ' '))} />
}

export default function IssueDetailModal({ issue, assignees, labels, onUpdate, onDelete, onClose }) {
  const id = useId()
  const [confirming, setConfirming] = useState(false)
  const update = (changes) => onUpdate(issue.id, changes)
  const done = issue.status === DONE_STATUS
  const statusMeta = STATUS_BY_ID[issue.status]

  return (
    <Modal labelledBy={`${id}-title`} onClose={onClose} size="lg">
      <header className="modal__header detail__header">
        <nav className="breadcrumbs" aria-label="Ruta">
          <span className="project-avatar project-avatar--sm" aria-hidden="true">
            {PROJECT.key[0]}
          </span>
          <span>{PROJECT.name}</span>
          <span aria-hidden="true">/</span>
          <span className="inline-meta">
            <IssueTypeIcon type={issue.type} />
            <span className={done ? 'key key--done' : 'key'}>{issue.key}</span>
          </span>
        </nav>
        <div className="detail__header-actions">
          <button
            type="button"
            className="icon-button"
            onClick={() => setConfirming(true)}
            aria-label={`Eliminar ${issue.key}`}
            title="Eliminar"
          >
            <TrashIcon size={18} />
          </button>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Cerrar">
            <XIcon />
          </button>
        </div>
      </header>

      {confirming && (
        <div className="confirm" role="alertdialog" aria-labelledby={`${id}-confirm`}>
          <div>
            <p id={`${id}-confirm`} className="confirm__title">
              ¿Eliminar {issue.key}?
            </p>
            <p className="confirm__text">La incidencia se eliminará del tablero. Podrás deshacerlo unos segundos.</p>
          </div>
          <div className="confirm__actions">
            <button type="button" className="button button--subtle" onClick={() => setConfirming(false)}>
              Cancelar
            </button>
            <button type="button" className="button button--danger" onClick={() => onDelete(issue.id)} autoFocus>
              Eliminar
            </button>
          </div>
        </div>
      )}

      <div className="detail">
        <div className="detail__main">
          <h2 id={`${id}-title`} className="sr-only">
            {issue.key}: {issue.title}
          </h2>
          <InlineText
            key={`title-${issue.id}`}
            value={issue.title}
            onSave={(title) => update({ title })}
            className="detail__title"
            label="Resumen"
            required
          />

          <section className="detail__section">
            <h3 className="detail__label">Descripción</h3>
            <InlineText
              key={`desc-${issue.id}`}
              value={issue.description}
              onSave={(description) => update({ description })}
              multiline
              className="detail__description"
              placeholder="Agregar una descripción…"
              label="Descripción"
            />
          </section>

          <section className="detail__section">
            <h3 className="detail__label">Actividad</h3>
            <ul className="activity">
              <li>
                <span className="activity__dot" />
                Creada {formatRelative(issue.createdAt)}
              </li>
              {issue.updatedAt !== issue.createdAt && (
                <li>
                  <span className="activity__dot" />
                  Actualizada {formatRelative(issue.updatedAt)}
                </li>
              )}
              {issue.resolvedAt && (
                <li>
                  <span className="activity__dot activity__dot--success" />
                  Resuelta {formatRelative(issue.resolvedAt)}
                </li>
              )}
            </ul>
          </section>
        </div>

        <aside className="detail__side">
          <label className="sr-only" htmlFor={`${id}-status`}>
            Estado
          </label>
          <div className={`status-select lozenge--${statusMeta.tone}`}>
            <select id={`${id}-status`} value={issue.status} onChange={(e) => update({ status: e.target.value })}>
              {STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="details-panel">
            <h3 className="details-panel__title">Detalles</h3>
            <dl className="details-grid">
              <dt>
                <label htmlFor={`${id}-assignee`}>Persona asignada</label>
              </dt>
              <dd className="with-avatar">
                <Avatar name={issue.assignee} size={24} />
                <input
                  key={`assignee-${issue.id}-${issue.assignee}`}
                  id={`${id}-assignee`}
                  className="control control--compact"
                  defaultValue={issue.assignee}
                  placeholder="Sin asignar"
                  list={`${id}-people`}
                  maxLength={60}
                  autoComplete="off"
                  onBlur={(e) => e.target.value.trim() !== issue.assignee && update({ assignee: e.target.value })}
                  onKeyDown={(e) => e.key === 'Enter' && focusDialog(e.currentTarget)}
                />
                <datalist id={`${id}-people`}>
                  {assignees.map((a) => (
                    <option key={a} value={a} />
                  ))}
                </datalist>
              </dd>

              <dt>
                <label htmlFor={`${id}-priority`}>Prioridad</label>
              </dt>
              <dd className="select-with-icon">
                <PriorityIcon priority={issue.priority} />
                <select
                  id={`${id}-priority`}
                  className="control control--compact"
                  value={issue.priority}
                  onChange={(e) => update({ priority: e.target.value })}
                >
                  {PRIORITY_IDS.map((p) => (
                    <option key={p} value={p}>
                      {PRIORITIES[p].label}
                    </option>
                  ))}
                </select>
              </dd>

              <dt>
                <label htmlFor={`${id}-type`}>Tipo</label>
              </dt>
              <dd className="select-with-icon">
                <IssueTypeIcon type={issue.type} />
                <select
                  id={`${id}-type`}
                  className="control control--compact"
                  value={issue.type}
                  onChange={(e) => update({ type: e.target.value })}
                >
                  {ISSUE_TYPE_IDS.map((t) => (
                    <option key={t} value={t}>
                      {ISSUE_TYPES[t].label}
                    </option>
                  ))}
                </select>
              </dd>

              <dt>
                <label htmlFor={`${id}-points`}>Puntos de historia</label>
              </dt>
              <dd>
                <input
                  key={`points-${issue.id}-${issue.points}`}
                  id={`${id}-points`}
                  className="control control--compact"
                  type="number"
                  min="0"
                  max="999"
                  defaultValue={issue.points ?? ''}
                  placeholder="Ninguno"
                  onBlur={(e) => e.target.value !== String(issue.points ?? '') && update({ points: e.target.value })}
                  onKeyDown={(e) => e.key === 'Enter' && focusDialog(e.currentTarget)}
                />
              </dd>

              <dt>
                <label htmlFor={`${id}-label`}>Etiqueta</label>
              </dt>
              <dd>
                <input
                  key={`label-${issue.id}-${issue.label}`}
                  id={`${id}-label`}
                  className="control control--compact"
                  defaultValue={issue.label}
                  placeholder="Ninguna"
                  list={`${id}-labels`}
                  maxLength={30}
                  autoComplete="off"
                  onBlur={(e) => e.target.value.trim() !== issue.label && update({ label: e.target.value })}
                  onKeyDown={(e) => e.key === 'Enter' && focusDialog(e.currentTarget)}
                />
                <datalist id={`${id}-labels`}>
                  {labels.map((l) => (
                    <option key={l} value={l} />
                  ))}
                </datalist>
              </dd>

              <dt>
                <label htmlFor={`${id}-due`}>Vencimiento</label>
              </dt>
              <dd className="stack-sm">
                <input
                  id={`${id}-due`}
                  className="control control--compact"
                  type="date"
                  value={issue.dueDate}
                  onChange={(e) => update({ dueDate: e.target.value })}
                />
                <DueDate date={issue.dueDate} done={done} />
              </dd>
            </dl>
          </div>
        </aside>
      </div>
    </Modal>
  )
}
