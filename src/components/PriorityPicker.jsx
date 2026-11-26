import { useId } from 'react'
import { PRIORITIES, PRIORITY_IDS } from '../utils/tasks'

export default function PriorityPicker({ value, onChange, label = 'Prioridad' }) {
  const name = useId()

  return (
    <fieldset className="field priority-picker">
      <legend className="field__label">{label}</legend>
      <div className="segmented">
        {PRIORITY_IDS.map((id) => (
          <label key={id} className={`segmented__option segmented__option--${id}`}>
            <input
              type="radio"
              name={name}
              value={id}
              checked={value === id}
              onChange={() => onChange(id)}
            />
            <span>{PRIORITIES[id].label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
