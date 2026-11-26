import {
  DONE_STATUS,
  ISSUE_TYPES,
  PRIORITIES,
  PROJECT,
  STATUS_BY_ID,
  STATUS_IDS,
  UNASSIGNED,
} from '../data/constants'
import { parseISODate } from './dates'

export const EMPTY_STATE = { issues: [], seq: 0, sample: false }

export function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

const text = (value, max) => String(value ?? '').trim().slice(0, max)

/** Normaliza y valida los campos editables de una incidencia. */
export function cleanFields(fields = {}) {
  const clean = {}
  if ('title' in fields) clean.title = text(fields.title, 255)
  if ('description' in fields) clean.description = text(fields.description, 5000)
  if ('assignee' in fields) clean.assignee = text(fields.assignee, 60)
  if ('label' in fields) clean.label = text(fields.label, 30)
  if ('type' in fields) clean.type = ISSUE_TYPES[fields.type] ? fields.type : 'tarea'
  if ('status' in fields) clean.status = STATUS_BY_ID[fields.status] ? fields.status : STATUS_IDS[0]
  if ('priority' in fields) clean.priority = PRIORITIES[fields.priority] ? fields.priority : 'media'
  if ('dueDate' in fields) clean.dueDate = parseISODate(fields.dueDate) ? fields.dueDate : ''
  if ('points' in fields) {
    const n = Number.parseInt(fields.points, 10)
    clean.points = Number.isFinite(n) && n >= 0 ? Math.min(n, 999) : null
  }
  return clean
}

export function buildIssue({ id, number, fields, now = new Date() }) {
  const stamp = now.toISOString()
  const issue = {
    id,
    key: `${PROJECT.key}-${number}`,
    title: '',
    description: '',
    type: 'tarea',
    status: STATUS_IDS[0],
    priority: 'media',
    assignee: '',
    points: null,
    dueDate: '',
    label: '',
    createdAt: stamp,
    updatedAt: stamp,
    resolvedAt: null,
    ...cleanFields(fields),
  }
  if (issue.status === DONE_STATUS) issue.resolvedAt = stamp
  return issue
}

/** Valida lo leído de localStorage para que datos corruptos no rompan la app. */
export function sanitizeState(value) {
  if (!value || typeof value !== 'object' || !Array.isArray(value.issues)) return null
  const issues = value.issues
    .filter((i) => i && typeof i === 'object' && typeof i.id === 'string' && typeof i.key === 'string' && i.title)
    .map((i) => ({
      ...buildIssue({ id: i.id, number: 0, fields: i }),
      key: i.key,
      createdAt: i.createdAt || new Date().toISOString(),
      updatedAt: i.updatedAt || i.createdAt || new Date().toISOString(),
      resolvedAt: i.status === DONE_STATUS ? i.resolvedAt || null : null,
    }))
  const maxNumber = issues.reduce((max, i) => Math.max(max, Number(i.key.split('-').pop()) || 0), 0)
  const seq = Math.max(Number(value.seq) || 0, maxNumber)
  return { issues, seq, sample: Boolean(value.sample) }
}

function applyChanges(issue, changes, now) {
  const next = { ...issue, ...changes, updatedAt: now.toISOString() }
  if (changes.status && changes.status !== issue.status) {
    next.resolvedAt = changes.status === DONE_STATUS ? now.toISOString() : null
  }
  return next
}

/** Inserta la incidencia antes de `beforeId`, o al final de su columna si es null. */
function insertInColumn(issues, issue, beforeId) {
  const next = [...issues]
  let index = beforeId ? next.findIndex((i) => i.id === beforeId) : -1
  if (index === -1) {
    const lastInColumn = next.findLastIndex((i) => i.status === issue.status)
    index = lastInColumn === -1 ? next.length : lastInColumn + 1
  }
  next.splice(index, 0, issue)
  return next
}

export function issuesReducer(state, action) {
  const now = action.now ?? new Date()

  switch (action.type) {
    case 'create': {
      const fields = cleanFields(action.fields)
      if (!fields.title) return state
      const seq = state.seq + 1
      const issue = buildIssue({ id: action.id, number: seq, fields, now })
      return { ...state, seq, issues: insertInColumn(state.issues, issue, null) }
    }

    case 'update': {
      const changes = cleanFields(action.changes)
      if ('title' in changes && !changes.title) delete changes.title
      if (Object.keys(changes).length === 0) return state
      return {
        ...state,
        issues: state.issues.map((i) => (i.id === action.id ? applyChanges(i, changes, now) : i)),
      }
    }

    case 'move': {
      const current = state.issues.find((i) => i.id === action.id)
      if (!current || !STATUS_BY_ID[action.status] || action.beforeId === action.id) return state
      const rest = state.issues.filter((i) => i.id !== action.id)
      const moved =
        current.status === action.status ? current : applyChanges(current, { status: action.status }, now)
      return { ...state, issues: insertInColumn(rest, moved, action.beforeId ?? null) }
    }

    case 'delete':
      return { ...state, issues: state.issues.filter((i) => i.id !== action.id) }

    case 'restore': {
      if (state.issues.some((i) => i.id === action.issue.id)) return state
      const issues = [...state.issues]
      issues.splice(Math.min(action.index, issues.length), 0, action.issue)
      return { ...state, issues }
    }

    case 'dismissSample':
      return { ...state, sample: false }

    case 'replace':
      return action.state

    default:
      return state
  }
}

export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

export function filterIssues(issues, { query = '', assignees = [], types = [] } = {}) {
  const q = normalizeText(query)
  return issues.filter((i) => {
    if (assignees.length && !assignees.includes(i.assignee || UNASSIGNED)) return false
    if (types.length && !types.includes(i.type)) return false
    if (q && !normalizeText(`${i.key} ${i.title} ${i.description} ${i.label} ${i.assignee}`).includes(q)) {
      return false
    }
    return true
  })
}

const keyNumber = (i) => Number(i.key.split('-').pop()) || 0

const SORTERS = {
  key: (a, b) => keyNumber(a) - keyNumber(b),
  title: (a, b) => a.title.localeCompare(b.title, 'es'),
  type: (a, b) => ISSUE_TYPES[a.type].label.localeCompare(ISSUE_TYPES[b.type].label, 'es'),
  status: (a, b) => STATUS_IDS.indexOf(a.status) - STATUS_IDS.indexOf(b.status),
  priority: (a, b) => PRIORITIES[a.priority].weight - PRIORITIES[b.priority].weight,
  assignee: (a, b) => {
    if (a.assignee === b.assignee) return 0
    if (!a.assignee) return 1
    if (!b.assignee) return -1
    return a.assignee.localeCompare(b.assignee, 'es')
  },
  points: (a, b) => (a.points ?? -1) - (b.points ?? -1),
  dueDate: (a, b) => {
    if (a.dueDate === b.dueDate) return 0
    if (!a.dueDate) return 1
    if (!b.dueDate) return -1
    return a.dueDate < b.dueDate ? -1 : 1
  },
}

export function sortIssues(issues, { field = 'key', direction = 'asc' } = {}) {
  const compare = SORTERS[field] ?? SORTERS.key
  const sign = direction === 'desc' ? -1 : 1
  return [...issues].sort((a, b) => sign * compare(a, b) || keyNumber(a) - keyNumber(b))
}

export function groupByStatus(issues) {
  const groups = Object.fromEntries(STATUS_IDS.map((id) => [id, []]))
  for (const issue of issues) groups[issue.status]?.push(issue)
  return groups
}

export function getAssignees(issues) {
  return [...new Set(issues.map((i) => i.assignee).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'))
}

export function getLabels(issues) {
  return [...new Set(issues.map((i) => i.label).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'))
}

export function sumPoints(issues) {
  return issues.reduce((total, i) => total + (i.points ?? 0), 0)
}
