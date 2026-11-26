function Icon({ children, size = 18, strokeWidth = 2, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

export const PlusIcon = (p) => (
  <Icon {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
)

export const CheckIcon = (p) => (
  <Icon {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Icon>
)

export const TrashIcon = (p) => (
  <Icon {...p}>
    <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    <path d="M10 11v6M14 11v6" />
  </Icon>
)

export const SearchIcon = (p) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </Icon>
)

export const SunIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </Icon>
)

export const MoonIcon = (p) => (
  <Icon {...p}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
  </Icon>
)

export const CalendarIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </Icon>
)

export const XIcon = (p) => (
  <Icon {...p}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Icon>
)

export const BoardIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M9 3v18M15 3v12" />
  </Icon>
)

export const ListIcon = (p) => (
  <Icon {...p}>
    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
  </Icon>
)

export const ChevronDownIcon = (p) => (
  <Icon {...p}>
    <path d="m6 9 6 6 6-6" />
  </Icon>
)

export const ArrowUpDownIcon = (p) => (
  <Icon {...p}>
    <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
  </Icon>
)

export const UserIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Icon>
)

export const KeyboardIcon = (p) => (
  <Icon {...p}>
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M18 13h.01M8 16h8" />
  </Icon>
)

/* Íconos de tipo de incidencia: cuadros de color con símbolo blanco */
export function IssueTypeIcon({ type, size = 16, title }) {
  const shapes = {
    tarea: (
      <>
        <rect width="16" height="16" rx="3" fill="#4bade8" />
        <path d="M4.5 8.2 7 10.6l4.6-5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    historia: (
      <>
        <rect width="16" height="16" rx="3" fill="#63ba3c" />
        <path d="M5.2 3.8h5.6v8.6L8 10.3l-2.8 2.1Z" fill="#fff" />
      </>
    ),
    bug: (
      <>
        <rect width="16" height="16" rx="3" fill="#e5493a" />
        <circle cx="8" cy="8" r="3.2" fill="#fff" />
      </>
    ),
  }
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : 'true'}>
      {title && <title>{title}</title>}
      {shapes[type] ?? shapes.tarea}
    </svg>
  )
}

/* Íconos de prioridad: flechas y barras al estilo de los gestores de incidencias */
export function PriorityIcon({ priority, size = 16, title }) {
  const red = '#e2483d'
  const orange = '#e97f33'
  const yellow = '#d97008'
  const blue = '#0065ff'
  const shapes = {
    'mas-alta': (
      <path d="M3 9.5 8 5l5 4.5M3 13 8 8.5l5 4.5" stroke={red} />
    ),
    alta: <path d="M3 10.5 8 6l5 4.5" stroke={orange} />,
    media: <path d="M3 6.5h10M3 10.5h10" stroke={yellow} />,
    baja: <path d="M3 6 8 10.5 13 6" stroke={blue} />,
    'mas-baja': <path d="M3 3.5 8 8l5-4.5M3 7 8 11.5 13 7" stroke={blue} />,
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : 'true'}
    >
      {title && <title>{title}</title>}
      {shapes[priority] ?? shapes.media}
    </svg>
  )
}
