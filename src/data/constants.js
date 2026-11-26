export const PROJECT = {
  key: 'TAR',
  name: 'Lista de tareas',
  kind: 'Proyecto de software',
}

export const STATUSES = [
  { id: 'por-hacer', label: 'Por hacer', tone: 'default' },
  { id: 'en-curso', label: 'En curso', tone: 'progress' },
  { id: 'revision', label: 'En revisión', tone: 'review' },
  { id: 'hecho', label: 'Hecho', tone: 'success' },
]

export const STATUS_IDS = STATUSES.map((s) => s.id)
export const DONE_STATUS = 'hecho'

export const STATUS_BY_ID = Object.fromEntries(STATUSES.map((s) => [s.id, s]))

export const ISSUE_TYPES = {
  tarea: { label: 'Tarea' },
  historia: { label: 'Historia' },
  bug: { label: 'Error' },
}

export const ISSUE_TYPE_IDS = Object.keys(ISSUE_TYPES)

export const PRIORITIES = {
  'mas-alta': { label: 'Más alta', weight: 0 },
  alta: { label: 'Alta', weight: 1 },
  media: { label: 'Media', weight: 2 },
  baja: { label: 'Baja', weight: 3 },
  'mas-baja': { label: 'Más baja', weight: 4 },
}

export const PRIORITY_IDS = Object.keys(PRIORITIES)

export const UNASSIGNED = '__sin-asignar__'
