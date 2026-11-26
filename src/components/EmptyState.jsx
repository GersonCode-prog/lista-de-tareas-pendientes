import { SearchIcon, SparklesIcon } from './Icons'

export default function EmptyState({ hasTasks, status, onClearFilters }) {
  if (!hasTasks) {
    return (
      <div className="empty">
        <span className="empty__icon">
          <SparklesIcon size={28} />
        </span>
        <h2 className="empty__title">Tu lista está vacía</h2>
        <p className="empty__text">
          Escribe tu primera tarea arriba. Presiona <kbd>N</kbd> en cualquier momento para crear una nueva.
        </p>
      </div>
    )
  }

  const message =
    status === 'completadas'
      ? 'Aún no has completado tareas con estos filtros.'
      : status === 'pendientes'
        ? 'No hay pendientes con estos filtros. ¡Buen trabajo!'
        : 'Ninguna tarea coincide con tu búsqueda.'

  return (
    <div className="empty">
      <span className="empty__icon">
        <SearchIcon size={28} />
      </span>
      <h2 className="empty__title">Sin resultados</h2>
      <p className="empty__text">{message}</p>
      <button type="button" className="button button--ghost" onClick={onClearFilters}>
        Limpiar filtros
      </button>
    </div>
  )
}
