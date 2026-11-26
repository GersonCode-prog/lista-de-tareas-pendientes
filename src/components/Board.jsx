import { useState } from 'react'
import { DONE_STATUS, STATUSES } from '../data/constants'
import { groupByStatus, sumPoints } from '../utils/issues'
import { CheckIcon } from './Icons'
import InlineCreate from './InlineCreate'
import IssueCard from './IssueCard'

const NO_DROP = { status: null, beforeId: null }

export default function Board({ issues, onOpen, onMove, onCreate }) {
  const [dragId, setDragId] = useState(null)
  const [drop, setDrop] = useState(NO_DROP)
  const columns = groupByStatus(issues)

  const updateDrop = (status, beforeId) => {
    if (drop.status !== status || drop.beforeId !== beforeId) setDrop({ status, beforeId })
  }

  const reset = () => {
    setDragId(null)
    setDrop(NO_DROP)
  }

  const cardDragProps = (issue, columnIssues, index) => ({
    onDragStart: (event) => {
      setDragId(issue.id)
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', issue.key)
    },
    onDragEnd: reset,
    onDragOver: (event) => {
      if (!dragId) return
      event.preventDefault()
      event.stopPropagation()
      const rect = event.currentTarget.getBoundingClientRect()
      const before = event.clientY < rect.top + rect.height / 2
      const beforeId = before ? issue.id : (columnIssues[index + 1]?.id ?? null)
      updateDrop(issue.status, beforeId)
    },
  })

  const columnDropProps = (status) => ({
    onDragOver: (event) => {
      if (!dragId) return
      event.preventDefault()
      event.dataTransfer.dropEffect = 'move'
      updateDrop(status, null)
    },
    onDrop: (event) => {
      event.preventDefault()
      // Soltar sobre la misma tarjeta no cambia nada
      if (dragId && drop.status && drop.beforeId !== dragId) onMove(dragId, drop.status, drop.beforeId)
      reset()
    },
    onDragLeave: (event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setDrop(NO_DROP)
    },
  })

  const indicator = <div className="drop-indicator" aria-hidden="true" />

  return (
    <div className="board" aria-label="Tablero">
      {STATUSES.map((status) => {
        const columnIssues = columns[status.id]
        const isTarget = drop.status === status.id
        const points = sumPoints(columnIssues)

        return (
          <section
            key={status.id}
            className={`column ${isTarget ? 'is-drop-target' : ''}`}
            aria-labelledby={`col-${status.id}`}
            {...columnDropProps(status.id)}
          >
            <header className="column__header">
              <h2 id={`col-${status.id}`} className="column__title">
                {status.label}
              </h2>
              <span className="column__count" title={`${columnIssues.length} incidencias`}>
                {columnIssues.length}
              </span>
              {status.id === DONE_STATUS && <CheckIcon size={14} strokeWidth={3} className="column__done" />}
              {points > 0 && (
                <span className="column__points" title={`${points} puntos de historia`}>
                  {points} pts
                </span>
              )}
            </header>

            <div className="column__body">
              {columnIssues.map((issue, index) => (
                <div key={issue.id} className="column__item">
                  {isTarget && drop.beforeId === issue.id && issue.id !== dragId && indicator}
                  <IssueCard
                    issue={issue}
                    onOpen={onOpen}
                    isDragging={dragId === issue.id}
                    dragProps={cardDragProps(issue, columnIssues, index)}
                  />
                </div>
              ))}
              {isTarget && drop.beforeId === null && indicator}

              {columnIssues.length === 0 && !isTarget && (
                <p className="column__empty">Arrastra incidencias aquí</p>
              )}

              <InlineCreate status={status.id} statusLabel={status.label} onCreate={onCreate} />
            </div>
          </section>
        )
      })}
    </div>
  )
}
