import { PROJECT } from '../data/constants'
import { BoardIcon, KeyboardIcon, ListIcon, MoonIcon, SunIcon } from './Icons'

const VIEWS = [
  { id: 'tablero', label: 'Tablero', Icon: BoardIcon },
  { id: 'lista', label: 'Lista', Icon: ListIcon },
]

export default function Sidebar({ view, onViewChange, theme, onToggleTheme, onShowShortcuts }) {
  const isDark = theme === 'dark'

  return (
    <aside className="sidebar">
      <div className="sidebar__project">
        <span className="project-avatar" aria-hidden="true">
          {PROJECT.key[0]}
        </span>
        <div className="sidebar__project-text">
          <p className="sidebar__project-name">{PROJECT.name}</p>
          <p className="sidebar__project-kind">{PROJECT.kind}</p>
        </div>
      </div>

      <nav className="sidebar__nav" aria-label="Vistas del proyecto">
        <p className="sidebar__section">Planificación</p>
        {VIEWS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`nav-item ${view === id ? 'is-active' : ''}`}
            aria-current={view === id ? 'page' : undefined}
            onClick={() => onViewChange(id)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar__footer">
        <button type="button" className="nav-item" onClick={onShowShortcuts}>
          <KeyboardIcon size={18} />
          <span>Atajos de teclado</span>
        </button>
        <button type="button" className="nav-item" onClick={onToggleTheme}>
          {isDark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          <span>{isDark ? 'Tema claro' : 'Tema oscuro'}</span>
        </button>
      </div>
    </aside>
  )
}
