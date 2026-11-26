import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { createTask, sanitizeTasks, tasksReducer } from '../utils/tasks'
import { readStorage, writeStorage } from './useLocalStorage'

export const STORAGE_KEY = 'tareas:v1'

function loadTasks() {
  return sanitizeTasks(readStorage(STORAGE_KEY, []))
}

export function useTasks() {
  const [tasks, dispatch] = useReducer(tasksReducer, undefined, loadTasks)

  useEffect(() => {
    writeStorage(STORAGE_KEY, tasks)
  }, [tasks])

  // Sincroniza entre pestañas abiertas del mismo navegador
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY) {
        dispatch({ type: 'replace', tasks: loadTasks() })
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const addTask = useCallback((fields) => {
    const task = createTask(fields)
    dispatch({ type: 'add', task })
    return task
  }, [])

  const actions = useMemo(
    () => ({
      addTask,
      updateTask: (id, changes) => dispatch({ type: 'update', id, changes }),
      toggleTask: (id) => dispatch({ type: 'toggle', id }),
      deleteTask: (id) => dispatch({ type: 'delete', id }),
      clearCompleted: () => dispatch({ type: 'clearCompleted' }),
      restoreTasks: (items) => dispatch({ type: 'restore', items }),
      reorderTasks: (sourceId, targetId) => dispatch({ type: 'reorder', sourceId, targetId }),
    }),
    [addTask],
  )

  return { tasks, ...actions }
}
