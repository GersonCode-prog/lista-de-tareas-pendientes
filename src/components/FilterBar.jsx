import { ISSUE_TYPE_IDS, ISSUE_TYPES, UNASSIGNED } from '../data/constants'
import { IssueTypeIcon, SearchIcon, XIcon } from './Icons'
import { Avatar } from './ui'

const toggle = (list, value) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value])

export default function FilterBar({ filters, onChange, assignees, hasUnassigned, searchRef, resultCount, total }) {
  const active = filters.query || filters.assignees.length > 0 || filters.types.length > 0
  const people = [...assignees, ...(hasUnassigned ? [UNASSIGNED] : [])]

  return (
    <div className="filter-bar" role="search">
      <div className="search">
        <SearchIcon size={16} className="search__icon" />
        <label htmlFor="search" className="sr-only">
          Buscar en el tablero
        </label>
        <input
          id="search"
          ref={searchRef}
          type="search"
          className="control search__input"
          placeholder="Buscar en el tablero"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          onKeyDown={(e) => e.key === 'Escape' && onChange({ ...filters, query: '' })}
        />
        {filters.query && (
          <button
            type="button"
            className="search__clear"
            onClick={() => onChange({ ...filters, query: '' })}
            aria-label="Limpiar búsqueda"
          >
            <XIcon size={14} />
          </button>
        )}
      </div>

      {people.length > 0 && (
        <div className="avatar-filter" role="group" aria-label="Filtrar por persona asignada">
          {people.map((person) => {
            const selected = filters.assignees.includes(person)
            const name = person === UNASSIGNED ? '' : person
            return (
              <button
                key={person}
                type="button"
                className={`avatar-filter__item ${selected ? 'is-selected' : ''}`}
                aria-pressed={selected}
                title={name || 'Sin asignar'}
                onClick={() => onChange({ ...filters, assignees: toggle(filters.assignees, person) })}
              >
                <Avatar name={name} size={32} showTitle={false} />
              </button>
            )
          })}
        </div>
      )}

      <div className="type-filter" role="group" aria-label="Filtrar por tipo">
        {ISSUE_TYPE_IDS.map((type) => {
          const selected = filters.types.includes(type)
          return (
            <button
              key={type}
              type="button"
              className={`chip-button ${selected ? 'is-selected' : ''}`}
              aria-pressed={selected}
              onClick={() => onChange({ ...filters, types: toggle(filters.types, type) })}
            >
              <IssueTypeIcon type={type} size={14} />
              {ISSUE_TYPES[type].label}
            </button>
          )
        })}
      </div>

      {active && (
        <div className="filter-bar__status">
          <span>
            {resultCount} de {total}
          </span>
          <button type="button" className="link-button" onClick={() => onChange({ query: '', assignees: [], types: [] })}>
            Limpiar filtros
          </button>
        </div>
      )}
    </div>
  )
}
