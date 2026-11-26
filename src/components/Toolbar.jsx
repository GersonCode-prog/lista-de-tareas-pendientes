import { SORT_OPTIONS, STATUS_FILTERS } from '../utils/tasks'
import { SearchIcon, XIcon } from './Icons'

export default function Toolbar({
  status,
  onStatusChange,
  counts,
  query,
  onQueryChange,
  searchRef,
  category,
  onCategoryChange,
  categories,
  sortBy,
  onSortChange,
}) {
  return (
    <section className="toolbar" aria-label="Filtros">
      <div className="search">
        <SearchIcon className="search__icon" />
        <label htmlFor="search" className="sr-only">
          Buscar tareas
        </label>
        <input
          id="search"
          ref={searchRef}
          type="search"
          className="input search__input"
          placeholder="Buscar tareas…"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && onQueryChange('')}
        />
        {query ? (
          <button
            type="button"
            className="search__clear"
            onClick={() => onQueryChange('')}
            aria-label="Limpiar búsqueda"
          >
            <XIcon size={16} />
          </button>
        ) : (
          <kbd className="search__kbd" aria-hidden="true">
            /
          </kbd>
        )}
      </div>

      <div className="toolbar__row">
        <div className="tabs" role="group" aria-label="Filtrar por estado">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={status === f.id}
              className={`tabs__tab ${status === f.id ? 'is-active' : ''}`}
              onClick={() => onStatusChange(f.id)}
            >
              {f.label}
              <span className="tabs__count">{counts[f.id]}</span>
            </button>
          ))}
        </div>

        <div className="toolbar__selects">
          {categories.length > 0 && (
            <select
              className="select"
              value={category}
              onChange={(e) => onCategoryChange(e.target.value)}
              aria-label="Filtrar por categoría"
            >
              <option value="">Categorías</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
          <select
            className="select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Ordenar por"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  )
}
