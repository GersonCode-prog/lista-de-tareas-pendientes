import { describe, expect, it } from 'vitest'
import { describeDueDate, daysUntil, toISODate } from './dates'
import {
  createTask,
  filterTasks,
  getCategories,
  getStats,
  sanitizeTasks,
  sortTasks,
  tasksReducer,
} from './tasks'

const today = new Date(2026, 10, 26) // 26 nov 2026

function make(fields) {
  return createTask({ priority: 'media', ...fields })
}

describe('createTask', () => {
  it('limpia espacios y aplica valores por defecto', () => {
    const t = createTask({ title: '  Comprar pan  ', priority: 'inventada', dueDate: 'no-es-fecha' })
    expect(t.title).toBe('Comprar pan')
    expect(t.priority).toBe('media')
    expect(t.dueDate).toBe('')
    expect(t.completed).toBe(false)
    expect(t.id).toBeTruthy()
  })
})

describe('tasksReducer', () => {
  const a = make({ title: 'A' })
  const b = make({ title: 'B' })
  const c = make({ title: 'C' })

  it('agrega al inicio e ignora tareas sin título', () => {
    expect(tasksReducer([a], { type: 'add', task: b })).toEqual([b, a])
    expect(tasksReducer([a], { type: 'add', task: { ...b, title: '' } })).toEqual([a])
  })

  it('marca y desmarca como completada', () => {
    const [done] = tasksReducer([a], { type: 'toggle', id: a.id, now: today })
    expect(done.completed).toBe(true)
    expect(done.completedAt).toBe(today.toISOString())
    const [undone] = tasksReducer([done], { type: 'toggle', id: a.id })
    expect(undone.completed).toBe(false)
    expect(undone.completedAt).toBeNull()
  })

  it('no permite dejar el título vacío al editar', () => {
    const [edited] = tasksReducer([a], { type: 'update', id: a.id, changes: { title: '  ', notes: 'x' } })
    expect(edited.title).toBe('A')
    expect(edited.notes).toBe('x')
  })

  it('elimina y restaura en la posición original', () => {
    const state = [a, b, c]
    const deleted = tasksReducer(state, { type: 'delete', id: b.id })
    expect(deleted).toEqual([a, c])
    expect(tasksReducer(deleted, { type: 'restore', items: [{ task: b, index: 1 }] })).toEqual(state)
  })

  it('restaura varias tareas sin duplicar', () => {
    const state = [a, { ...b, completed: true }, { ...c, completed: true }]
    const cleared = tasksReducer(state, { type: 'clearCompleted' })
    expect(cleared).toEqual([a])
    const items = [
      { task: state[2], index: 2 },
      { task: state[1], index: 1 },
    ]
    const restored = tasksReducer(cleared, { type: 'restore', items })
    expect(restored).toEqual(state)
    expect(tasksReducer(restored, { type: 'restore', items })).toEqual(state)
  })

  it('reordena moviendo una tarea a la posición de otra', () => {
    expect(tasksReducer([a, b, c], { type: 'reorder', sourceId: c.id, targetId: a.id })).toEqual([c, a, b])
    expect(tasksReducer([a, b, c], { type: 'reorder', sourceId: a.id, targetId: c.id })).toEqual([b, c, a])
  })
})

describe('filterTasks', () => {
  const tasks = [
    make({ title: 'Revisar planilla', category: 'Trabajo' }),
    { ...make({ title: 'Lavar el carro', notes: 'Usar jabón' }), completed: true },
    make({ title: 'Llamar a mamá', category: 'Casa' }),
  ]

  it('filtra por estado', () => {
    expect(filterTasks(tasks, { status: 'pendientes' })).toHaveLength(2)
    expect(filterTasks(tasks, { status: 'completadas' })).toHaveLength(1)
  })

  it('busca sin importar acentos ni mayúsculas, también en notas', () => {
    expect(filterTasks(tasks, { query: 'MAMA' })[0].title).toBe('Llamar a mamá')
    expect(filterTasks(tasks, { query: 'jabon' })[0].title).toBe('Lavar el carro')
  })

  it('filtra por categoría', () => {
    expect(filterTasks(tasks, { category: 'Trabajo' })).toHaveLength(1)
  })
})

describe('sortTasks', () => {
  const t1 = make({ title: '1', priority: 'baja', dueDate: '2026-11-27' })
  const t2 = make({ title: '2', priority: 'alta', dueDate: '' })
  const t3 = make({ title: '3', priority: 'media', dueDate: '2026-11-20' })
  const t4 = { ...make({ title: '4', priority: 'alta', dueDate: '2026-11-01' }), completed: true }

  it('mantiene el orden manual', () => {
    const list = [t1, t2, t3]
    expect(sortTasks(list, 'manual')).toBe(list)
  })

  it('ordena por fecha límite con las completadas al final', () => {
    expect(sortTasks([t1, t2, t3, t4], 'vencimiento').map((t) => t.title)).toEqual(['3', '1', '2', '4'])
  })

  it('ordena por prioridad', () => {
    expect(sortTasks([t1, t2, t3], 'prioridad').map((t) => t.title)).toEqual(['2', '3', '1'])
  })
})

describe('estadísticas y fechas', () => {
  it('calcula pendientes, vencidas y porcentaje', () => {
    const tasks = [
      make({ title: 'a', dueDate: '2026-11-25' }),
      make({ title: 'b', dueDate: '2026-11-26' }),
      { ...make({ title: 'c', dueDate: '2026-11-01' }), completed: true },
      make({ title: 'd' }),
    ]
    expect(getStats(tasks, today)).toEqual({
      total: 4,
      completed: 1,
      pending: 3,
      overdue: 1,
      dueToday: 1,
      percent: 25,
    })
  })

  it('describe la fecha límite', () => {
    expect(describeDueDate('2026-11-26', false, today)).toEqual({ label: 'Vence hoy', tone: 'warning' })
    expect(describeDueDate('2026-11-24', false, today)).toEqual({ label: 'Venció hace 2 días', tone: 'danger' })
    expect(describeDueDate('2026-11-30', false, today).tone).toBe('info')
    expect(describeDueDate('', false, today)).toBeNull()
    expect(daysUntil(toISODate(today), today)).toBe(0)
  })

  it('lista categorías únicas ordenadas', () => {
    const tasks = [make({ title: 'x', category: 'Trabajo' }), make({ title: 'y', category: 'Casa' }), make({ title: 'z', category: 'Trabajo' })]
    expect(getCategories(tasks)).toEqual(['Casa', 'Trabajo'])
  })

  it('descarta datos corruptos de localStorage', () => {
    expect(sanitizeTasks('basura')).toEqual([])
    expect(sanitizeTasks([null, { id: 'x' }, { id: 'y', title: 'Válida', priority: '???' }])).toEqual([
      expect.objectContaining({ id: 'y', title: 'Válida', priority: 'media' }),
    ])
  })
})
