import { useEffect, useMemo, useRef, useState } from 'react'
import EmptyState from './components/EmptyState'
import Header from './components/Header'
import StatsPanel from './components/StatsPanel'
import TaskForm from './components/TaskForm'
import TaskList from './components/TaskList'
import Toast from './components/Toast'
import Toolbar from './components/Toolbar'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useTasks } from './hooks/useTasks'
import { useTheme } from './hooks/useTheme'
import { useToast } from './hooks/useToast'
import { filterTasks, getCategories, getStats, SORT_OPTIONS, sortTasks } from './utils/tasks'

function isTypingTarget(element) {
  if (!element) return false
  const tag = element.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || element.isContentEditable
}

export default function App() {
  const { tasks, addTask, updateTask, toggleTask, deleteTask, clearCompleted, restoreTasks, reorderTasks } =
    useTasks()
  const [theme, toggleTheme] = useTheme()
  const { toast, showToast, dismissToast } = useToast()

  const [status, setStatus] = useState('todas')
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [storedSort, setSortBy] = useLocalStorage('tareas:orden', 'manual')
  const sortBy = SORT_OPTIONS.some((o) => o.id === storedSort) ? storedSort : 'manual'

  const newTaskRef = useRef(null)
  const searchRef = useRef(null)

  const categories = useMemo(() => getCategories(tasks), [tasks])
  const stats = useMemo(() => getStats(tasks), [tasks])
  // Si la categoría filtrada ya no existe (se borraron sus tareas), se ignora el filtro
  const category = categories.includes(categoryFilter) ? categoryFilter : ''

  const visibleTasks = useMemo(
    () => sortTasks(filterTasks(tasks, { status, query, category }), sortBy),
    [tasks, status, query, category, sortBy],
  )

  const counts = { todas: stats.total, pendientes: stats.pending, completadas: stats.completed }
  const reorderable = sortBy === 'manual' && !query

  // Atajos de teclado: N = nueva tarea, / = buscar
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(document.activeElement)) return
      if (event.key === 'n' || event.key === 'N') {
        event.preventDefault()
        newTaskRef.current?.focus()
      } else if (event.key === '/') {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const handleAdd = (fields) => {
    addTask(fields)
    // Si estaba viendo solo completadas, cambia a "todas" para que vea la nueva tarea
    if (status === 'completadas') setStatus('todas')
  }

  const handleToggle = (id) => {
    const task = tasks.find((t) => t.id === id)
    toggleTask(id)
    if (task && !task.completed && stats.pending === 1) {
      showToast({ message: '¡Completaste todas tus tareas! 🎉' })
    }
  }

  const handleDelete = (id) => {
    const index = tasks.findIndex((t) => t.id === id)
    if (index === -1) return
    const task = tasks[index]
    deleteTask(id)
    showToast({
      message: 'Tarea eliminada',
      actionLabel: 'Deshacer',
      onAction: () => restoreTasks([{ task, index }]),
    })
  }

  const handleClearCompleted = () => {
    const removed = tasks.map((task, index) => ({ task, index })).filter(({ task }) => task.completed)
    if (removed.length === 0) return
    clearCompleted()
    showToast({
      message: `${removed.length} ${removed.length === 1 ? 'tarea eliminada' : 'tareas eliminadas'}`,
      actionLabel: 'Deshacer',
      onAction: () => restoreTasks(removed),
    })
  }

  const clearFilters = () => {
    setQuery('')
    setCategoryFilter('')
    setStatus('todas')
  }

  return (
    <div className="app">
      <a href="#new-task" className="skip-link">
        Ir a nueva tarea
      </a>

      <Header theme={theme} onToggleTheme={toggleTheme} />

      <main className="main">
        <StatsPanel stats={stats} />

        <TaskForm onAdd={handleAdd} categories={categories} inputRef={newTaskRef} />

        <section className="card list-card" aria-label="Tareas">
          <Toolbar
            status={status}
            onStatusChange={setStatus}
            counts={counts}
            query={query}
            onQueryChange={setQuery}
            searchRef={searchRef}
            category={category}
            onCategoryChange={setCategoryFilter}
            categories={categories}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />

          {visibleTasks.length > 0 ? (
            <TaskList
              tasks={visibleTasks}
              categories={categories}
              reorderable={reorderable}
              onToggle={handleToggle}
              onUpdate={updateTask}
              onDelete={handleDelete}
              onReorder={reorderTasks}
            />
          ) : (
            <EmptyState hasTasks={tasks.length > 0} status={status} onClearFilters={clearFilters} />
          )}

          {tasks.length > 0 && (
            <footer className="list-card__footer">
              <span>
                {visibleTasks.length} de {tasks.length} {tasks.length === 1 ? 'tarea' : 'tareas'}
                {reorderable && visibleTasks.length > 1 && ' · arrastra para reordenar'}
              </span>
              {stats.completed > 0 && (
                <button type="button" className="link-button" onClick={handleClearCompleted}>
                  Limpiar completadas
                </button>
              )}
            </footer>
          )}
        </section>
      </main>

      <footer className="app-footer">
        <p>
          Atajos: <kbd>N</kbd> nueva tarea · <kbd>/</kbd> buscar · doble clic para editar
        </p>
        <p>Tus tareas se guardan en este navegador.</p>
      </footer>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  )
}
