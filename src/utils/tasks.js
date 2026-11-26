import { daysUntil, parseISODate } from './dates'

export const PRIORITIES = {
  alta: { label: 'Alta', weight: 0 },
  media: { label: 'Media', weight: 1 },
  baja: { label: 'Baja', weight: 2 },
}

export const PRIORITY_IDS = Object.keys(PRIORITIES)

export const STATUS_FILTERS = [
  { id: 'todas', label: 'Todas' },
  { id: 'pendientes', label: 'Pendientes' },
  { id: 'completadas', label: 'Completadas' },
]

export const SORT_OPTIONS = [
  { id: 'manual', label: 'Orden manual' },
  { id: 'vencimiento', label: 'Por fecha límite' },
  { id: 'prioridad', label: 'Por prioridad' },
  { id: 'recientes', label: 'Más recientes' },
]

export function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function cleanFields(fields) {
  const clean = {}
  if ('title' in fields) clean.title = String(fields.title ?? '').trim()
  if ('notes' in fields) clean.notes = String(fields.notes ?? '').trim()
  if ('category' in fields) clean.category = String(fields.category ?? '').trim()
  if ('dueDate' in fields) clean.dueDate = parseISODate(fields.dueDate) ? fields.dueDate : ''
  if ('priority' in fields) {
    clean.priority = PRIORITIES[fields.priority] ? fields.priority : 'media'
  }
  return clean
}

export function createTask(fields, now = new Date()) {
  return {
    id: createId(),
    title: '',
    notes: '',
    priority: 'media',
    dueDate: '',
    category: '',
    completed: false,
    createdAt: now.toISOString(),
    completedAt: null,
    ...cleanFields(fields),
  }
}

/** Valida datos leídos de localStorage para no romper la app con datos corruptos. */
export function sanitizeTasks(value) {
  if (!Array.isArray(value)) return []
  return value
    .filter((t) => t && typeof t === 'object' && typeof t.id === 'string' && t.title)
    .map((t) => ({
      ...createTask(t),
      id: t.id,
      completed: Boolean(t.completed),
      createdAt: t.createdAt || new Date().toISOString(),
      completedAt: t.completed ? t.completedAt || null : null,
    }))
}

export function tasksReducer(state, action) {
  switch (action.type) {
    case 'add': {
      if (!action.task?.title) return state
      return [action.task, ...state]
    }
    case 'update': {
      const changes = cleanFields(action.changes)
      if ('title' in changes && !changes.title) delete changes.title
      return state.map((t) => (t.id === action.id ? { ...t, ...changes } : t))
    }
    case 'toggle':
      return state.map((t) =>
        t.id === action.id
          ? {
              ...t,
              completed: !t.completed,
              completedAt: t.completed ? null : (action.now ?? new Date()).toISOString(),
            }
          : t,
      )
    case 'delete':
      return state.filter((t) => t.id !== action.id)
    case 'replace':
      return Array.isArray(action.tasks) ? action.tasks : state
    case 'clearCompleted':
      return state.filter((t) => !t.completed)
    case 'restore': {
      // items: [{ task, index }] — reinserta en su posición original (para "Deshacer")
      const next = [...state]
      const existing = new Set(state.map((t) => t.id))
      ;[...action.items]
        .sort((a, b) => a.index - b.index)
        .forEach(({ task, index }) => {
          if (existing.has(task.id)) return
          next.splice(Math.min(index, next.length), 0, task)
        })
      return next
    }
    case 'reorder': {
      const from = state.findIndex((t) => t.id === action.sourceId)
      const to = state.findIndex((t) => t.id === action.targetId)
      if (from === -1 || to === -1 || from === to) return state
      const next = [...state]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return next
    }
    default:
      return state
  }
}

export function normalizeText(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

export function filterTasks(tasks, { status = 'todas', query = '', category = '' } = {}) {
  const q = normalizeText(query)
  return tasks.filter((t) => {
    if (status === 'pendientes' && t.completed) return false
    if (status === 'completadas' && !t.completed) return false
    if (category && t.category !== category) return false
    if (q) {
      const haystack = normalizeText(`${t.title} ${t.notes} ${t.category}`)
      if (!haystack.includes(q)) return false
    }
    return true
  })
}

const byPriority = (a, b) => PRIORITIES[a.priority].weight - PRIORITIES[b.priority].weight

const byDueDate = (a, b) => {
  if (a.dueDate === b.dueDate) return 0
  if (!a.dueDate) return 1
  if (!b.dueDate) return -1
  return a.dueDate < b.dueDate ? -1 : 1
}

const byNewest = (a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0)

export function sortTasks(tasks, sortBy = 'manual') {
  if (sortBy === 'manual') return tasks
  const comparators = {
    vencimiento: [byDueDate, byPriority],
    prioridad: [byPriority, byDueDate],
    recientes: [byNewest],
  }
  const chain = comparators[sortBy] ?? []
  return [...tasks].sort((a, b) => {
    // Las completadas siempre al final en los ordenamientos automáticos
    if (a.completed !== b.completed) return a.completed ? 1 : -1
    for (const compare of chain) {
      const result = compare(a, b)
      if (result !== 0) return result
    }
    return 0
  })
}

export function getStats(tasks, today = new Date()) {
  const total = tasks.length
  const completed = tasks.filter((t) => t.completed).length
  const pendingTasks = tasks.filter((t) => !t.completed)
  const overdue = pendingTasks.filter((t) => t.dueDate && daysUntil(t.dueDate, today) < 0).length
  const dueToday = pendingTasks.filter((t) => t.dueDate && daysUntil(t.dueDate, today) === 0).length
  return {
    total,
    completed,
    pending: pendingTasks.length,
    overdue,
    dueToday,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  }
}

export function getCategories(tasks) {
  return [...new Set(tasks.map((t) => t.category).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'es'),
  )
}
