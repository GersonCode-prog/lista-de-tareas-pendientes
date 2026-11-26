import { memo } from 'react'
import { DONE_STATUS, ISSUE_TYPES } from '../data/constants'
import { CheckIcon } from './Icons'
import { Avatar, DueDate, PointsBadge, PriorityBadge, TypeBadge } from './ui'

function IssueCard({ issue, onOpen, isDragging, dragProps }) {
  const done = issue.status === DONE_STATUS

  return (
    <div
      className={`issue-card ${isDragging ? 'is-dragging' : ''}`}
      role="button"
      tabIndex={0}
      draggable
      data-issue-id={issue.id}
      aria-label={`${issue.key}: ${issue.title}. ${ISSUE_TYPES[issue.type].label}${issue.assignee ? `, asignada a ${issue.assignee}` : ', sin asignar'}`}
      onClick={() => onOpen(issue.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onOpen(issue.id)
        }
      }}
      {...dragProps}
    >
      <p className="issue-card__title">{issue.title}</p>

      {(issue.label || issue.dueDate) && (
        <div className="issue-card__tags">
          {issue.label && <span className="label-lozenge">{issue.label}</span>}
          <DueDate date={issue.dueDate} done={done} />
        </div>
      )}

      <div className="issue-card__footer">
        <div className="issue-card__id">
          <TypeBadge type={issue.type} />
          {done && (
            <span className="done-check" title="Resuelta">
              <CheckIcon size={12} strokeWidth={3} />
            </span>
          )}
          <span className={done ? 'key key--done' : 'key'}>{issue.key}</span>
        </div>
        <div className="issue-card__meta">
          <PointsBadge points={issue.points} />
          <PriorityBadge priority={issue.priority} />
          <Avatar name={issue.assignee} size={24} />
        </div>
      </div>
    </div>
  )
}

export default memo(IssueCard)
