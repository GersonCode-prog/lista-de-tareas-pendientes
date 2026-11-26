import { addDays, toISODate } from '../utils/dates'
import { buildIssue, createId } from '../utils/issues'

const SAMPLE = [
  { type: 'historia', status: 'en-curso', priority: 'alta', title: 'Como usuario quiero arrastrar tarjetas entre columnas', assignee: 'Ana López', points: 5, label: 'Tablero', description: 'Al soltar una tarjeta en otra columna debe cambiar su estado y conservar el orden.' },
  { type: 'bug', status: 'revision', priority: 'media', title: 'La búsqueda no encuentra textos con acentos', assignee: 'Carlos Méndez', points: 2, label: 'Búsqueda' },
  { type: 'tarea', status: 'hecho', priority: 'baja', title: 'Configurar despliegue automático en GitHub Pages', assignee: 'María García', points: 1, label: 'DevOps', ageDays: 6 },
  { type: 'tarea', status: 'por-hacer', priority: 'media', title: 'Diseñar el modo oscuro', points: 3, label: 'UI' },
  { type: 'historia', status: 'por-hacer', priority: 'alta', title: 'Ver las incidencias en formato de lista', assignee: 'Ana López', points: 3, label: 'Tablero' },
  { type: 'bug', status: 'por-hacer', priority: 'mas-alta', title: 'El modal no se cierra con la tecla Escape', assignee: 'Carlos Méndez', points: 1, due: 1, description: 'Pasos para reproducir:\n1. Abrir una incidencia\n2. Presionar Esc\n\nResultado esperado: el modal se cierra.' },
  { type: 'tarea', status: 'en-curso', priority: 'media', title: 'Escribir pruebas del reducer de incidencias', assignee: 'María García', points: 2, label: 'Calidad', due: 3 },
  { type: 'tarea', status: 'hecho', priority: 'mas-baja', title: 'Documentar los atajos de teclado en el README', points: 1, ageDays: 3 },
  { type: 'historia', status: 'revision', priority: 'alta', title: 'Filtrar el tablero por persona asignada', assignee: 'Ana López', points: 3, label: 'Tablero' },
  { type: 'tarea', status: 'por-hacer', priority: 'baja', title: 'Revisar el contraste de colores para accesibilidad', assignee: 'María García', points: 2, label: 'UI', due: -1 },
]

/** Datos de ejemplo para la primera visita, con fechas relativas a hoy. */
export function createSampleState(now = new Date()) {
  const issues = SAMPLE.map(({ due, ageDays = 1, ...fields }, index) =>
    buildIssue({
      id: createId(),
      number: index + 1,
      fields: { ...fields, dueDate: due === undefined ? '' : toISODate(addDays(now, due)) },
      now: addDays(now, -ageDays),
    }),
  )
  return { issues, seq: issues.length, sample: true }
}
