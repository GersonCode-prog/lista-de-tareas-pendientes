import { useEffect, useMemo, useRef, useState } from 'react'
import Board from './components/Board'
import CreateIssueModal from './components/CreateIssueModal'
import FilterBar from './components/FilterBar'
import { PlusIcon } from './components/Icons'
import IssueDetailModal from './components/IssueDetailModal'
import ListView from './components/ListView'
import ShortcutsModal from './components/ShortcutsModal'
import Sidebar from './components/Sidebar'
import Toast from './components/Toast'
import { PROJECT, UNASSIGNED } from './data/constants'
import { useIssues } from './hooks/useIssues'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useTheme } from './hooks/useTheme'
import { useToast } from './hooks/useToast'
import { filterIssues, getAssignees, getLabels } from './utils/issues'

const NO_FILTERS = { query: '', assignees: [], types: [] }
const VIEWS = ['tablero', 'lista']

function isTypingTarget(element) {
  if (!element) return false
  const tag = element.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || element.isContentEditable
}

export default function App() {
  const {
    issues,
    seq,
    sample,
    createIssue,
    updateIssue,
    moveIssue,
    deleteIssue,
    restoreIssue,
    dismissSample,
    clearBoard,
  } = useIssues()
  const [theme, toggleTheme] = useTheme()
  const { toast, showToast, dismissToast } = useToast()

  const [storedView, setView] = useLocalStorage('tablero:vista', 'tablero')
  const view = VIEWS.includes(storedView) ? storedView : 'tablero'
  const [filters, setFilters] = useState(NO_FILTERS)
  const [selectedId, setSelectedId] = useState(null)
  const [createFor, setCreateFor] = useState(null) // { status } cuando el modal de creación está abierto
  const [showShortcuts, setShowShortcuts] = useState(false)
  const searchRef = useRef(null)

  const assignees = useMemo(() => getAssignees(issues), [issues])
  const labels = useMemo(() => getLabels(issues), [issues])
  const hasUnassigned = issues.some((i) => !i.assignee)

  // Ignora filtros de personas que ya no tienen incidencias
  const activeFilters = useMemo(
    () => ({
      ...filters,
      assignees: filters.assignees.filter((a) => (a === UNASSIGNED ? hasUnassigned : assignees.includes(a))),
    }),
    [filters, assignees, hasUnassigned],
  )
  const visibleIssues = useMemo(() => filterIssues(issues, activeFilters), [issues, activeFilters])
  const selectedIssue = issues.find((i) => i.id === selectedId) ?? null
  const modalOpen = Boolean(selectedIssue || createFor || showShortcuts)

  useEffect(() => {
    const onKeyDown = (event) => {
      if (modalOpen || event.ctrlKey || event.metaKey || event.altKey) return
      if (isTypingTarget(document.activeElement)) return
      const key = event.key.toLowerCase()
      const actions = {
        c: () => setCreateFor({ status: 'por-hacer' }),
        '/': () => searchRef.current?.focus(),
        b: () => setView('tablero'),
        l: () => setView('lista'),
        '?': () => setShowShortcuts(true),
      }
      if (actions[key]) {
        event.preventDefault()
        actions[key]()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [modalOpen, setView])

  const handleCreate = (fields) => {
    createIssue(fields)
    showToast({ message: `Se creó ${PROJECT.key}-${seq + 1}` })
  }

  const handleDelete = (id) => {
    const index = issues.findIndex((i) => i.id === id)
    if (index === -1) return
    const issue = issues[index]
    deleteIssue(id)
    setSelectedId(null)
    showToast({
      message: `Se eliminó ${issue.key}`,
      actionLabel: 'Deshacer',
      onAction: () => restoreIssue(issue, index),
    })
  }

  return (
    <div className="layout">
      <a href="#contenido" className="skip-link">
        Ir al contenido
      </a>

      <Sidebar
        view={view}
        onViewChange={setView}
        theme={theme}
        onToggleTheme={toggleTheme}
        onShowShortcuts={() => setShowShortcuts(true)}
      />

      <main id="contenido" className="page">
        <header className="page__header">
          <nav className="breadcrumbs" aria-label="Ruta">
            <span>Proyectos</span>
            <span aria-hidden="true">/</span>
            <span>{PROJECT.name}</span>
          </nav>
          <div className="page__title-row">
            <h1 className="page__title">{view === 'tablero' ? `Tablero ${PROJECT.key}` : 'Lista'}</h1>
            <button type="button" className="button button--primary" onClick={() => setCreateFor({ status: 'por-hacer' })}>
              <PlusIcon size={16} />
              Crear
            </button>
          </div>
        </header>

        {sample && issues.length > 0 && (
          <div className="banner" role="note">
            <p>
              <strong>Estás viendo datos de ejemplo.</strong> Explora el tablero o empieza con uno vacío.
            </p>
            <div className="banner__actions">
              <button type="button" className="button button--subtle button--sm" onClick={dismissSample}>
                Conservar
              </button>
              <button type="button" className="button button--default button--sm" onClick={clearBoard}>
                Vaciar tablero
              </button>
            </div>
          </div>
        )}

        <FilterBar
          filters={filters}
          onChange={setFilters}
          assignees={assignees}
          hasUnassigned={hasUnassigned}
          searchRef={searchRef}
          resultCount={visibleIssues.length}
          total={issues.length}
        />

        {view === 'tablero' ? (
          <Board issues={visibleIssues} onOpen={setSelectedId} onMove={moveIssue} onCreate={handleCreate} />
        ) : visibleIssues.length > 0 ? (
          <ListView issues={visibleIssues} onOpen={setSelectedId} />
        ) : (
          <div className="empty">
            <p className="empty__title">{issues.length ? 'Ninguna incidencia coincide con los filtros' : 'Aún no hay incidencias'}</p>
            <p className="empty__text">
              {issues.length ? 'Prueba con otra búsqueda o limpia los filtros.' : 'Crea la primera para empezar a planificar.'}
            </p>
            {issues.length ? (
              <button type="button" className="button button--default" onClick={() => setFilters(NO_FILTERS)}>
                Limpiar filtros
              </button>
            ) : (
              <button type="button" className="button button--primary" onClick={() => setCreateFor({ status: 'por-hacer' })}>
                Crear incidencia
              </button>
            )}
          </div>
        )}
      </main>

      {createFor && (
        <CreateIssueModal
          initialStatus={createFor.status}
          assignees={assignees}
          labels={labels}
          onCreate={handleCreate}
          onClose={() => setCreateFor(null)}
        />
      )}

      {selectedIssue && (
        <IssueDetailModal
          key={selectedIssue.id}
          issue={selectedIssue}
          assignees={assignees}
          labels={labels}
          onUpdate={updateIssue}
          onDelete={handleDelete}
          onClose={() => setSelectedId(null)}
        />
      )}

      {showShortcuts && <ShortcutsModal onClose={() => setShowShortcuts(false)} />}

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  )
}
