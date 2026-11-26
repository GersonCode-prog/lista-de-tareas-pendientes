const DAY_MS = 24 * 60 * 60 * 1000

/** Convierte una fecha a 'YYYY-MM-DD' usando la hora local (no UTC). */
export function toISODate(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Interpreta 'YYYY-MM-DD' como fecha local a medianoche. */
export function parseISODate(iso) {
  if (!iso || typeof iso !== 'string') return null
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

/** Días que faltan para la fecha (negativo si ya pasó). */
export function daysUntil(iso, today = new Date()) {
  const due = parseISODate(iso)
  if (!due) return null
  return Math.round((due - startOfDay(today)) / DAY_MS)
}

export function formatDate(iso, today = new Date()) {
  const date = parseISODate(iso)
  if (!date) return ''
  const options = { day: 'numeric', month: 'short' }
  if (date.getFullYear() !== today.getFullYear()) options.year = 'numeric'
  return new Intl.DateTimeFormat('es', options).format(date).replace('.', '')
}

export function formatLongDate(date = new Date()) {
  const text = new Intl.DateTimeFormat('es', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * Etiqueta y tono para mostrar la fecha límite de una tarea.
 * tone: 'danger' | 'warning' | 'info' | 'neutral'
 */
export function describeDueDate(iso, completed = false, today = new Date()) {
  const diff = daysUntil(iso, today)
  if (diff === null) return null
  if (completed) return { label: formatDate(iso, today), tone: 'neutral' }
  if (diff < 0) {
    const n = Math.abs(diff)
    return { label: `Venció hace ${n} ${n === 1 ? 'día' : 'días'}`, tone: 'danger' }
  }
  if (diff === 0) return { label: 'Vence hoy', tone: 'warning' }
  if (diff === 1) return { label: 'Vence mañana', tone: 'warning' }
  if (diff <= 7) return { label: `En ${diff} días`, tone: 'info' }
  return { label: formatDate(iso, today), tone: 'neutral' }
}

const relative = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })

/** "hace 5 minutos", "ayer", "hace 3 días"… */
export function formatRelative(isoDateTime, now = new Date()) {
  const date = new Date(isoDateTime)
  if (Number.isNaN(date.getTime())) return ''
  const seconds = Math.round((date - now) / 1000)
  const abs = Math.abs(seconds)
  if (abs < 45) return 'hace un momento'
  if (abs < 3600) return relative.format(Math.round(seconds / 60), 'minute')
  if (abs < 86400) return relative.format(Math.round(seconds / 3600), 'hour')
  if (abs < 86400 * 30) return relative.format(Math.round(seconds / 86400), 'day')
  return new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

export function addDays(date, days) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}
