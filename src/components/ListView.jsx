import { useState } from 'react'
import { DONE_STATUS } from '../data/constants'
import { sortIssues } from '../utils/issues'
import { ArrowUpDownIcon, ChevronDownIcon } from './Icons'
import { Avatar, DueDate, PointsBadge, PriorityBadge, StatusLozenge, TypeBadge } from './ui'

const COLUMNS = [
  { field: 'type', label: 'Tipo', className: 'col-type' },
  { field: 'key', label: 'Clave', className: 'col-key' },
  { field: 'title', label: 'Resumen', className: 'col-title' },
  { field: 'status', label: 'Estado', className: 'col-status' },
  { field: 'assignee', label: 'Persona asignada', className: 'col-assignee' },
  { field: 'priority', label: 'Prioridad', className: 'col-priority' },
  { field: 'points', label: 'Puntos', className: 'col-points' },
  { field: 'dueDate', label: 'Vencimiento', className: 'col-due' },
]

export default function ListView({ issues, onOpen }) {
  const [sort, setSort] = useState({ field: 'key', direction: 'desc' })
  const rows = sortIssues(issues, sort)

  const changeSort = (field) =>
    setSort((s) => ({ field, direction: s.field === field && s.direction === 'asc' ? 'desc' : 'asc' }))

  return (
    <div className="list-view scroll">
      <table className="issue-table">
        <thead>
          <tr>
            {COLUMNS.map((col) => {
              const active = sort.field === col.field
              return (
                <th
                  key={col.field}
                  className={col.className}
                  aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
                >
                  <button type="button" className="th-button" onClick={() => changeSort(col.field)}>
                    {col.label}
                    {active ? (
                      <ChevronDownIcon size={14} className={sort.direction === 'asc' ? 'is-asc' : ''} />
                    ) : (
                      <ArrowUpDownIcon size={12} className="th-button__idle" />
                    )}
                  </button>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((issue) => {
            const done = issue.status === DONE_STATUS
            return (
              <tr key={issue.id} onClick={() => onOpen(issue.id)}>
                <td className="col-type">
                  <TypeBadge type={issue.type} />
                </td>
                <td className="col-key">
                  <button
                    type="button"
                    className={`key-link ${done ? 'key--done' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      onOpen(issue.id)
                    }}
                  >
                    {issue.key}
                  </button>
                </td>
                <td className="col-title">
                  <span className="cell-title">
                    <span className="table-title" title={issue.title}>
                      {issue.title}
                    </span>
                    {issue.label && <span className="label-lozenge">{issue.label}</span>}
                  </span>
                </td>
                <td className="col-status">
                  <StatusLozenge status={issue.status} />
                </td>
                <td className="col-assignee">
                  <span className="with-avatar">
                    <Avatar name={issue.assignee} size={24} />
                    <span className={issue.assignee ? '' : 'muted'}>{issue.assignee || 'Sin asignar'}</span>
                  </span>
                </td>
                <td className="col-priority">
                  <PriorityBadge priority={issue.priority} withLabel />
                </td>
                <td className="col-points">
                  <PointsBadge points={issue.points} />
                </td>
                <td className="col-due">
                  <DueDate date={issue.dueDate} done={done} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
