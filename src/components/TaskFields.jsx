import { useId } from 'react'
import PriorityPicker from './PriorityPicker'

/** Campos secundarios compartidos entre el formulario de creación y la edición. */
export default function TaskFields({ values, onChange, categories = [] }) {
  const id = useId()
  const set = (field) => (event) => onChange({ [field]: event.target.value })

  return (
    <div className="task-fields">
      <PriorityPicker value={values.priority} onChange={(priority) => onChange({ priority })} />

      <div className="field">
        <label className="field__label" htmlFor={`${id}-date`}>
          Fecha límite
        </label>
        <input
          id={`${id}-date`}
          type="date"
          className="input"
          value={values.dueDate}
          onChange={set('dueDate')}
        />
      </div>

      <div className="field">
        <label className="field__label" htmlFor={`${id}-category`}>
          Categoría
        </label>
        <input
          id={`${id}-category`}
          type="text"
          className="input"
          placeholder="Ej. Trabajo, Casa…"
          maxLength={30}
          list={`${id}-categories`}
          value={values.category}
          onChange={set('category')}
        />
        <datalist id={`${id}-categories`}>
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>

      <div className="field field--full">
        <label className="field__label" htmlFor={`${id}-notes`}>
          Notas
        </label>
        <textarea
          id={`${id}-notes`}
          className="input textarea"
          rows={2}
          maxLength={500}
          placeholder="Detalles opcionales"
          value={values.notes}
          onChange={set('notes')}
        />
      </div>
    </div>
  )
}
