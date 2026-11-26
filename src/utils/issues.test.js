import { describe, expect, it } from 'vitest'
import { createSampleState } from '../data/sample'
import { describeDueDate, formatRelative } from './dates'
import { initials } from './avatar'
import {
  EMPTY_STATE,
  filterIssues,
  getAssignees,
  groupByStatus,
  issuesReducer,
  sanitizeState,
  sortIssues,
  sumPoints,
} from './issues'

const now = new Date(2026, 10, 26, 10, 0)

function create(state, fields, id = `id-${state.seq + 1}`) {
  return issuesReducer(state, { type: 'create', id, fields, now })
}

function seed() {
  let state = EMPTY_STATE
  state = create(state, { title: 'Uno', status: 'por-hacer', priority: 'alta', assignee: 'Ana', points: 3 })
  state = create(state, { title: 'Dos', status: 'por-hacer', type: 'bug', points: 2 })
  state = create(state, { title: 'Tres', status: 'en-curso', assignee: 'Beto', dueDate: '2026-11-30' })
  state = create(state, { title: 'Cuatro', status: 'hecho', priority: 'baja', description: 'Con acción pendiente' })
  return state
}

const keysOf = (issues) => issues.map((i) => i.key)

describe('crear incidencias', () => {
  it('asigna claves consecutivas con el prefijo del proyecto', () => {
    const state = seed()
    expect(keysOf(state.issues)).toEqual(['TAR-1', 'TAR-2', 'TAR-3', 'TAR-4'])
    expect(state.seq).toBe(4)
  })

  it('normaliza campos inválidos y no crea sin resumen', () => {
    const state = create(EMPTY_STATE, { title: '  Hola  ', type: '???', priority: 'x', points: '-3', dueDate: 'mal' })
    const [issue] = state.issues
    expect(issue).toMatchObject({ title: 'Hola', type: 'tarea', priority: 'media', points: null, dueDate: '' })
    expect(create(state, { title: '   ' })).toBe(state)
  })

  it('marca resolvedAt al crear directamente en Hecho', () => {
    const state = create(EMPTY_STATE, { title: 'Ya hecha', status: 'hecho' })
    expect(state.issues[0].resolvedAt).toBe(now.toISOString())
  })

  it('inserta la nueva incidencia al final de su columna', () => {
    const state = create(seed(), { title: 'Cinco', status: 'por-hacer' })
    expect(keysOf(groupByStatus(state.issues)['por-hacer'])).toEqual(['TAR-1', 'TAR-2', 'TAR-5'])
  })
})

describe('actualizar y mover', () => {
  it('actualiza campos y la fecha de modificación, sin permitir resumen vacío', () => {
    const later = new Date(now.getTime() + 60_000)
    const state = issuesReducer(seed(), {
      type: 'update',
      id: 'id-1',
      changes: { title: '', priority: 'mas-alta', points: '8' },
      now: later,
    })
    const issue = state.issues[0]
    expect(issue).toMatchObject({ title: 'Uno', priority: 'mas-alta', points: 8 })
    expect(issue.updatedAt).toBe(later.toISOString())
  })

  it('mueve a otra columna al final y registra la resolución', () => {
    const state = issuesReducer(seed(), { type: 'move', id: 'id-1', status: 'hecho', beforeId: null, now })
    const groups = groupByStatus(state.issues)
    expect(keysOf(groups.hecho)).toEqual(['TAR-4', 'TAR-1'])
    expect(groups.hecho[1].resolvedAt).toBe(now.toISOString())
  })

  it('mueve antes de una tarjeta concreta', () => {
    const state = issuesReducer(seed(), { type: 'move', id: 'id-2', status: 'en-curso', beforeId: 'id-3', now })
    expect(keysOf(groupByStatus(state.issues)['en-curso'])).toEqual(['TAR-2', 'TAR-3'])
  })

  it('reordena dentro de la misma columna', () => {
    const state = issuesReducer(seed(), { type: 'move', id: 'id-2', status: 'por-hacer', beforeId: 'id-1', now })
    expect(keysOf(groupByStatus(state.issues)['por-hacer'])).toEqual(['TAR-2', 'TAR-1'])
  })

  it('al reabrir una incidencia limpia resolvedAt', () => {
    const state = issuesReducer(seed(), { type: 'move', id: 'id-4', status: 'por-hacer', now })
    expect(state.issues.find((i) => i.id === 'id-4').resolvedAt).toBeNull()
  })

  it('elimina y restaura en la misma posición', () => {
    const original = seed()
    const issue = original.issues[1]
    const deleted = issuesReducer(original, { type: 'delete', id: issue.id })
    expect(keysOf(deleted.issues)).toEqual(['TAR-1', 'TAR-3', 'TAR-4'])
    const restored = issuesReducer(deleted, { type: 'restore', issue, index: 1 })
    expect(restored.issues).toEqual(original.issues)
    expect(issuesReducer(restored, { type: 'restore', issue, index: 1 })).toBe(restored)
  })
})

describe('filtros, orden y agregados', () => {
  const { issues } = seed()

  it('busca por clave, texto y sin acentos', () => {
    expect(keysOf(filterIssues(issues, { query: 'tar-3' }))).toEqual(['TAR-3'])
    expect(keysOf(filterIssues(issues, { query: 'ACCION' }))).toEqual(['TAR-4'])
  })

  it('filtra por persona (incluyendo sin asignar) y por tipo', () => {
    expect(keysOf(filterIssues(issues, { assignees: ['Ana', '__sin-asignar__'] }))).toEqual(['TAR-1', 'TAR-2', 'TAR-4'])
    expect(keysOf(filterIssues(issues, { types: ['bug'] }))).toEqual(['TAR-2'])
  })

  it('ordena por prioridad, persona y fecha', () => {
    expect(keysOf(sortIssues(issues, { field: 'priority' }))).toEqual(['TAR-1', 'TAR-2', 'TAR-3', 'TAR-4'])
    expect(keysOf(sortIssues(issues, { field: 'key', direction: 'desc' }))).toEqual(['TAR-4', 'TAR-3', 'TAR-2', 'TAR-1'])
    expect(sortIssues(issues, { field: 'assignee' })[0].assignee).toBe('Ana')
    expect(sortIssues(issues, { field: 'dueDate' })[0].key).toBe('TAR-3')
  })

  it('calcula personas y puntos', () => {
    expect(getAssignees(issues)).toEqual(['Ana', 'Beto'])
    expect(sumPoints(issues)).toBe(5)
  })
})

describe('persistencia', () => {
  it('descarta datos corruptos y recalcula el consecutivo', () => {
    expect(sanitizeState('basura')).toBeNull()
    const state = sanitizeState({
      seq: 1,
      issues: [null, { id: 'a' }, { id: 'b', key: 'TAR-7', title: 'Ok', status: 'inventado' }],
    })
    expect(state.issues).toHaveLength(1)
    expect(state.issues[0]).toMatchObject({ key: 'TAR-7', status: 'por-hacer' })
    expect(state.seq).toBe(7)
  })

  it('genera datos de ejemplo válidos', () => {
    const sample = createSampleState(now)
    expect(sample.sample).toBe(true)
    expect(sanitizeState(sample).issues).toHaveLength(sample.issues.length)
  })
})

describe('utilidades', () => {
  it('fechas de vencimiento y tiempo relativo', () => {
    expect(describeDueDate('2026-11-26', false, now)).toEqual({ label: 'Vence hoy', tone: 'warning' })
    expect(describeDueDate('2026-11-25', false, now).tone).toBe('danger')
    expect(formatRelative(new Date(now.getTime() - 5 * 60_000).toISOString(), now)).toBe('hace 5 minutos')
  })

  it('iniciales del avatar', () => {
    expect(initials('Ana López')).toBe('AL')
    expect(initials('María José García')).toBe('MG')
    expect(initials('Beto')).toBe('BE')
  })
})
