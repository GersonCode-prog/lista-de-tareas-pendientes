import { memo, useState } from 'react'
import { describeDueDate } from '../utils/dates'
import { PRIORITIES } from '../utils/tasks'
import {
  CalendarIcon,
  CheckIcon,
  EditIcon,
  FlagIcon,
  GripIcon,
  TagIcon,
  TrashIcon,
} from './Icons'
import TaskFields from './TaskFields'

function TaskEditor({ task, categories, onSave, onCancel }) {
  const [draft, setDraft] = useState({
    title: task.title,
    notes: task.notes,
    priority: task.priority,
    dueDate: task.dueDate,
    category: task.category,
  })
  const update = (changes) => setDraft((d) => ({ ...d, ...changes }))
  const valid = draft.title.trim().length > 0

  const handleSubmit = (event) => {
    event.preventDefault()
    if (valid) onSave(draft)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') onCancel()
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && valid) onSave(draft)
  }

  return (
    <form className="task-editor" onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
      <label htmlFor={`edit-${task.id}`} className="sr-only">
        Título de la tarea
      </label>
      <input
        id={`edit-${task.id}`}
        className="input task-editor__title"
        value={draft.title}
        maxLength={120}
        onChange={(e) => update({ title: e.target.value })}
        autoFocus
      />
      <TaskFields values={draft} onChange={update} categories={categories} />
      <div className="task-editor__actions">
        <span className="hint">Ctrl + Enter para guardar · Esc para cancelar</span>
        <button type="button" className="button button--ghost" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="button button--primary" disabled={!valid}>
          Guardar
        </button>
      </div>
    </form>
  )
}

function TaskItem({
  task,
  categories,
  onToggle,
  onUpdate,
  onDelete,
  draggable,
  isDragging,
  isDragOver,
  dragHandlers,
}) {
  const [editing, setEditing] = useState(false)
  const due = describeDueDate(task.dueDate, task.completed)
  const priority = PRIORITIES[task.priority]

  const className = [
    'task',
    `task--${task.priority}`,
    task.completed && 'is-completed',
    isDragging && 'is-dragging',
    isDragOver && 'is-drag-over',
    editing && 'is-editing',
  ]
    .filter(Boolean)
    .join(' ')

  if (editing) {
    return (
      <li className={className}>
        <TaskEditor
          task={task}
          categories={categories}
          onCancel={() => setEditing(false)}
          onSave={(changes) => {
            onUpdate(task.id, changes)
            setEditing(false)
          }}
        />
      </li>
    )
  }

  return (
    <li className={className} draggable={draggable} {...(draggable ? dragHandlers : {})}>
      {draggable && (
        <span className="task__grip" title="Arrastra para reordenar" aria-hidden="true">
          <GripIcon size={16} />
        </span>
      )}

      <button
        type="button"
        role="checkbox"
        aria-checked={task.completed}
        aria-label={`Marcar "${task.title}" como ${task.completed ? 'pendiente' : 'completada'}`}
        className="task__check"
        onClick={() => onToggle(task.id)}
      >
        <CheckIcon size={14} strokeWidth={3} />
      </button>

      <div className="task__body" onDoubleClick={() => setEditing(true)}>
        <p className="task__title">{task.title}</p>
        {task.notes && <p className="task__notes">{task.notes}</p>}

        <div className="task__meta">
          <span className={`chip chip--priority-${task.priority}`}>
            <FlagIcon size={12} />
            {priority.label}
          </span>
          {due && (
            <span className={`chip chip--${due.tone}`}>
              <CalendarIcon size={12} />
              {due.label}
            </span>
          )}
          {task.category && (
            <span className="chip">
              <TagIcon size={12} />
              {task.category}
            </span>
          )}
        </div>
      </div>

      <div className="task__actions">
        <button
          type="button"
          className="icon-button icon-button--sm"
          onClick={() => setEditing(true)}
          aria-label={`Editar "${task.title}"`}
          title="Editar"
        >
          <EditIcon size={16} />
        </button>
        <button
          type="button"
          className="icon-button icon-button--sm icon-button--danger"
          onClick={() => onDelete(task.id)}
          aria-label={`Eliminar "${task.title}"`}
          title="Eliminar"
        >
          <TrashIcon size={16} />
        </button>
      </div>
    </li>
  )
}

export default memo(TaskItem)
