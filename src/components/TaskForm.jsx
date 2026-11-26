import { useState } from 'react'
import { PlusIcon, SlidersIcon } from './Icons'
import TaskFields from './TaskFields'

const EMPTY = { title: '', notes: '', priority: 'media', dueDate: '', category: '' }

export default function TaskForm({ onAdd, categories, inputRef }) {
  const [values, setValues] = useState(EMPTY)
  const [expanded, setExpanded] = useState(false)

  const update = (changes) => setValues((v) => ({ ...v, ...changes }))
  const canSubmit = values.title.trim().length > 0

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!canSubmit) return
    onAdd(values)
    // Conserva categoría y prioridad para capturar varias tareas parecidas seguidas
    setValues((v) => ({ ...EMPTY, priority: v.priority, category: v.category }))
    inputRef?.current?.focus()
  }

  return (
    <form className="card task-form" onSubmit={handleSubmit} aria-label="Nueva tarea">
      <div className="task-form__row">
        <label htmlFor="new-task" className="sr-only">
          Nueva tarea
        </label>
        <input
          id="new-task"
          ref={inputRef}
          className="input task-form__input"
          type="text"
          placeholder="¿Qué necesitas hacer?"
          autoComplete="off"
          maxLength={120}
          value={values.title}
          onChange={(e) => update({ title: e.target.value })}
        />
        <button
          type="button"
          className={`icon-button ${expanded ? 'is-active' : ''}`}
          onClick={() => setExpanded((x) => !x)}
          aria-expanded={expanded}
          aria-controls="task-form-details"
          aria-label="Más opciones"
          title="Más opciones"
        >
          <SlidersIcon />
        </button>
        <button type="submit" className="button button--primary" disabled={!canSubmit}>
          <PlusIcon size={18} />
          <span>Agregar</span>
        </button>
      </div>

      {expanded && (
        <div id="task-form-details" className="task-form__details">
          <TaskFields values={values} onChange={update} categories={categories} />
        </div>
      )}
    </form>
  )
}
