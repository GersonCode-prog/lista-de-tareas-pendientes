function ProgressRing({ percent }) {
  const radius = 34
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percent / 100) * circumference

  return (
    <div
      className="ring"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-label="Progreso de tareas completadas"
    >
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle className="ring__track" cx="40" cy="40" r={radius} />
        <circle
          className="ring__value"
          cx="40"
          cy="40"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="ring__label">{percent}%</span>
    </div>
  )
}

function progressMessage({ total, pending, percent }) {
  if (total === 0) return 'Agrega tu primera tarea para empezar.'
  if (pending === 0) return '¡Todo listo! No tienes pendientes.'
  if (percent >= 75) return 'Ya casi terminas, ¡sigue así!'
  if (percent >= 40) return 'Vas a buen ritmo.'
  return `Tienes ${pending} ${pending === 1 ? 'tarea pendiente' : 'tareas pendientes'}.`
}

export default function StatsPanel({ stats }) {
  const items = [
    { label: 'Pendientes', value: stats.pending, tone: 'primary' },
    { label: 'Completadas', value: stats.completed, tone: 'success' },
    { label: 'Para hoy', value: stats.dueToday, tone: 'warning' },
    { label: 'Vencidas', value: stats.overdue, tone: 'danger' },
  ]

  return (
    <section className="card stats" aria-label="Resumen">
      <div className="stats__progress">
        <ProgressRing percent={stats.percent} />
        <div>
          <p className="stats__headline">
            {stats.completed} de {stats.total} completadas
          </p>
          <p className="stats__message">{progressMessage(stats)}</p>
        </div>
      </div>

      <dl className="stats__grid">
        {items.map((item) => (
          <div key={item.label} className={`stat stat--${item.tone}`}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
