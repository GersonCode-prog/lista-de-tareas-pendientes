import { formatLongDate } from '../utils/dates'
import { CheckIcon, MoonIcon, SunIcon } from './Icons'

export default function Header({ theme, onToggleTheme }) {
  const isDark = theme === 'dark'

  return (
    <header className="header">
      <div className="brand">
        <span className="brand__logo">
          <CheckIcon size={20} strokeWidth={3} />
        </span>
        <div>
          <h1 className="brand__title">Mis tareas</h1>
          <p className="brand__date">{formatLongDate()}</p>
        </div>
      </div>

      <button
        type="button"
        className="icon-button"
        onClick={onToggleTheme}
        aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
        title={isDark ? 'Tema claro' : 'Tema oscuro'}
      >
        {isDark ? <SunIcon /> : <MoonIcon />}
      </button>
    </header>
  )
}
