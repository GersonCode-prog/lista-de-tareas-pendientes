import { ISSUE_TYPES, PRIORITIES, STATUS_BY_ID } from '../data/constants'
import { avatarColor, initials } from '../utils/avatar'
import { describeDueDate } from '../utils/dates'
import { CalendarIcon, IssueTypeIcon, PriorityIcon, UserIcon } from './Icons'

export function Avatar({ name, size = 24, showTitle = true }) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) }
  if (!name) {
    return (
      <span className="avatar avatar--empty" style={style} title={showTitle ? 'Sin asignar' : undefined}>
        <UserIcon size={Math.round(size * 0.6)} />
        <span className="sr-only">Sin asignar</span>
      </span>
    )
  }
  return (
    <span
      className="avatar"
      style={{ ...style, background: avatarColor(name) }}
      title={showTitle ? name : undefined}
    >
      <span aria-hidden="true">{initials(name)}</span>
      <span className="sr-only">{name}</span>
    </span>
  )
}

export function StatusLozenge({ status }) {
  const meta = STATUS_BY_ID[status]
  return <span className={`lozenge lozenge--${meta.tone}`}>{meta.label}</span>
}

export function TypeBadge({ type, withLabel = false }) {
  const label = ISSUE_TYPES[type]?.label
  return (
    <span className="inline-meta">
      <IssueTypeIcon type={type} title={withLabel ? undefined : label} />
      {withLabel && <span>{label}</span>}
    </span>
  )
}

export function PriorityBadge({ priority, withLabel = false }) {
  const label = `Prioridad: ${PRIORITIES[priority]?.label}`
  return (
    <span className="inline-meta">
      <PriorityIcon priority={priority} title={withLabel ? undefined : label} />
      {withLabel && <span>{PRIORITIES[priority]?.label}</span>}
    </span>
  )
}

export function DueDate({ date, done }) {
  const due = describeDueDate(date, done)
  if (!due) return null
  return (
    <span className={`due due--${due.tone}`} title="Fecha de vencimiento">
      <CalendarIcon size={12} />
      {due.label}
    </span>
  )
}

export function PointsBadge({ points }) {
  if (points === null || points === undefined) return null
  return (
    <span className="points" title={`${points} puntos de historia`}>
      {points}
    </span>
  )
}
