import { useEffect, useMemo, useReducer } from 'react'
import { createSampleState } from '../data/sample'
import { createId, EMPTY_STATE, issuesReducer, sanitizeState } from '../utils/issues'
import { readStorage, writeStorage } from './useLocalStorage'

export const STORAGE_KEY = 'tablero:v1'

function loadState() {
  const saved = readStorage(STORAGE_KEY, null)
  if (saved === null) return createSampleState()
  return sanitizeState(saved) ?? EMPTY_STATE
}

export function useIssues() {
  const [state, dispatch] = useReducer(issuesReducer, undefined, loadState)

  useEffect(() => {
    writeStorage(STORAGE_KEY, state)
  }, [state])

  // Sincroniza cambios hechos en otra pestaña
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY) {
        dispatch({ type: 'replace', state: sanitizeState(readStorage(STORAGE_KEY, null)) ?? EMPTY_STATE })
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const actions = useMemo(
    () => ({
      createIssue: (fields) => dispatch({ type: 'create', id: createId(), fields }),
      updateIssue: (id, changes) => dispatch({ type: 'update', id, changes }),
      moveIssue: (id, status, beforeId = null) => dispatch({ type: 'move', id, status, beforeId }),
      deleteIssue: (id) => dispatch({ type: 'delete', id }),
      restoreIssue: (issue, index) => dispatch({ type: 'restore', issue, index }),
      dismissSample: () => dispatch({ type: 'dismissSample' }),
      clearBoard: () => dispatch({ type: 'replace', state: { ...EMPTY_STATE } }),
    }),
    [],
  )

  return { ...state, ...actions }
}
