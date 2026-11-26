import { useId, useRef, useState } from 'react'
import { ISSUE_TYPE_IDS, ISSUE_TYPES, PRIORITIES, PRIORITY_IDS, PROJECT, STATUSES } from '../data/constants'
import { IssueTypeIcon, PriorityIcon, XIcon } from './Icons'
import Modal from './Modal'

const EMPTY = {
  type: 'tarea',
  status: 'por-hacer',
  title: '',
  description: '',
  assignee: '',
  priority: 'media',
  points: '',
  dueDate: '',
  label: '',
}

export default function CreateIssueModal({ initialStatus, assignees, labels, onCreate, onClose }) {
  const id = useId()
  const titleRef = useRef(null)
  const [values, setValues] = useState({ ...EMPTY, status: initialStatus ?? EMPTY.status })
  const [createAnother, setCreateAnother] = useState(false)
  const [touched, setTouched] = useState(false)

  const set = (field) => (event) => setValues((v) => ({ ...v, [field]: event.target.value }))
  const titleMissing = !values.title.trim()

  const handleSubmit = (event) => {
    event.preventDefault()
    setTouched(true)
    if (titleMissing) {
      titleRef.current?.focus()
      return
    }
    onCreate(values)
    if (createAnother) {
      setValues((v) => ({ ...EMPTY, type: v.type, status: v.status, assignee: v.assignee, label: v.label }))
      setTouched(false)
      titleRef.current?.focus()
    } else {
      onClose()
    }
  }

  return (
    <Modal labelledBy={`${id}-title`} onClose={onClose} initialFocusRef={titleRef}>
      <form className="create-form" onSubmit={handleSubmit} noValidate>
        <header className="modal__header">
          <h2 id={`${id}-title`} className="modal__title">
            Crear incidencia
          </h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Cerrar">
            <XIcon />
          </button>
        </header>

        <div className="modal__body">
          <p className="form-hint">
            Los campos obligatorios están marcados con un asterisco <span className="required">*</span>
          </p>

          <div className="form-field">
            <span className="form-label">Proyecto</span>
            <div className="readonly-field">
              <span className="project-avatar project-avatar--sm" aria-hidden="true">
                {PROJECT.key[0]}
              </span>
              {PROJECT.name} ({PROJECT.key})
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor={`${id}-type`}>
                Tipo de incidencia <span className="required">*</span>
              </label>
              <div className="select-with-icon">
                <IssueTypeIcon type={values.type} />
                <select id={`${id}-type`} className="control" value={values.type} onChange={set('type')}>
                  {ISSUE_TYPE_IDS.map((t) => (
                    <option key={t} value={t}>
                      {ISSUE_TYPES[t].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor={`${id}-status`}>
                Estado
              </label>
              <select id={`${id}-status`} className="control" value={values.status} onChange={set('status')}>
                {STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor={`${id}-summary`}>
              Resumen <span className="required">*</span>
            </label>
            <input
              id={`${id}-summary`}
              ref={titleRef}
              className={`control ${touched && titleMissing ? 'is-invalid' : ''}`}
              value={values.title}
              maxLength={255}
              onChange={set('title')}
              aria-invalid={touched && titleMissing}
              aria-describedby={touched && titleMissing ? `${id}-summary-error` : undefined}
              autoComplete="off"
            />
            {touched && titleMissing && (
              <p id={`${id}-summary-error`} className="field-error">
                El resumen es obligatorio.
              </p>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor={`${id}-description`}>
              Descripción
            </label>
            <textarea
              id={`${id}-description`}
              className="control control--textarea"
              rows={4}
              value={values.description}
              onChange={set('description')}
              placeholder="Agrega más detalles, pasos para reproducir o criterios de aceptación"
            />
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor={`${id}-assignee`}>
                Persona asignada
              </label>
              <input
                id={`${id}-assignee`}
                className="control"
                value={values.assignee}
                onChange={set('assignee')}
                list={`${id}-people`}
                placeholder="Sin asignar"
                maxLength={60}
                autoComplete="off"
              />
              <datalist id={`${id}-people`}>
                {assignees.map((a) => (
                  <option key={a} value={a} />
                ))}
              </datalist>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor={`${id}-priority`}>
                Prioridad
              </label>
              <div className="select-with-icon">
                <PriorityIcon priority={values.priority} />
                <select id={`${id}-priority`} className="control" value={values.priority} onChange={set('priority')}>
                  {PRIORITY_IDS.map((p) => (
                    <option key={p} value={p}>
                      {PRIORITIES[p].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="form-row form-row--3">
            <div className="form-field">
              <label className="form-label" htmlFor={`${id}-points`}>
                Puntos de historia
              </label>
              <input
                id={`${id}-points`}
                className="control"
                type="number"
                min="0"
                max="999"
                inputMode="numeric"
                value={values.points}
                onChange={set('points')}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor={`${id}-due`}>
                Fecha de vencimiento
              </label>
              <input id={`${id}-due`} className="control" type="date" value={values.dueDate} onChange={set('dueDate')} />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor={`${id}-label`}>
                Etiqueta
              </label>
              <input
                id={`${id}-label`}
                className="control"
                value={values.label}
                onChange={set('label')}
                list={`${id}-labels`}
                maxLength={30}
                autoComplete="off"
              />
              <datalist id={`${id}-labels`}>
                {labels.map((l) => (
                  <option key={l} value={l} />
                ))}
              </datalist>
            </div>
          </div>
        </div>

        <footer className="modal__footer">
          <label className="checkbox">
            <input type="checkbox" checked={createAnother} onChange={(e) => setCreateAnother(e.target.checked)} />
            Crear otra
          </label>
          <button type="button" className="button button--subtle" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="button button--primary">
            Crear
          </button>
        </footer>
      </form>
    </Modal>
  )
}
