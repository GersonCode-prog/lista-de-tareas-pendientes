import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
import { STORAGE_KEY } from './hooks/useIssues'

function startEmpty() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ issues: [], seq: 0, sample: false }))
}

const saved = () => JSON.parse(localStorage.getItem(STORAGE_KEY))
const column = (name) => screen.getByRole('region', { name })

describe('App', () => {
  it('muestra datos de ejemplo en la primera visita y permite vaciar el tablero', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(screen.getByText(/Estás viendo datos de ejemplo/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^TAR-1:/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Vaciar tablero' }))
    expect(screen.queryByRole('button', { name: /^TAR-1:/ })).not.toBeInTheDocument()
    expect(saved().issues).toHaveLength(0)
  })

  it('crea una incidencia desde el modal con el atajo C', async () => {
    startEmpty()
    const user = userEvent.setup()
    render(<App />)

    await user.keyboard('c')
    const dialog = screen.getByRole('dialog', { name: 'Crear incidencia' })
    await user.click(within(dialog).getByRole('button', { name: 'Crear' }))
    expect(within(dialog).getByText('El resumen es obligatorio.')).toBeInTheDocument()

    await user.type(within(dialog).getByLabelText(/Resumen/), 'Arreglar login')
    await user.selectOptions(within(dialog).getByLabelText(/Tipo de incidencia/), 'bug')
    await user.selectOptions(within(dialog).getByLabelText('Estado'), 'en-curso')
    await user.type(within(dialog).getByLabelText('Persona asignada'), 'Ana López')
    await user.click(within(dialog).getByRole('button', { name: 'Crear' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(within(column('En curso')).getByRole('button', { name: /^TAR-1: Arreglar login\. Error, asignada a Ana López/ })).toBeInTheDocument()
    expect(saved().issues[0]).toMatchObject({ key: 'TAR-1', type: 'bug', status: 'en-curso' })
  })

  it('crea en línea al pie de una columna', async () => {
    startEmpty()
    const user = userEvent.setup()
    render(<App />)

    await user.click(within(column('En revisión')).getByRole('button', { name: /Crear/ }))
    await user.type(screen.getByLabelText(/Resumen de la nueva incidencia en En revisión/), 'Revisar PR{Enter}')

    expect(within(column('En revisión')).getByText('Revisar PR')).toBeInTheDocument()
    expect(saved().issues[0].status).toBe('revision')
  })

  it('abre el detalle, cambia el estado y edita el resumen', async () => {
    startEmpty()
    const user = userEvent.setup()
    render(<App />)
    await user.click(within(column('Por hacer')).getByRole('button', { name: /Crear/ }))
    await user.type(screen.getByLabelText(/Resumen de la nueva incidencia/), 'Borrador{Enter}')

    await user.click(screen.getByRole('button', { name: /^TAR-1:/ }))
    const dialog = screen.getByRole('dialog')
    await user.selectOptions(within(dialog).getByLabelText('Estado'), 'hecho')

    const title = within(dialog).getByLabelText('Resumen')
    await user.clear(title)
    await user.type(title, 'Versión final{Enter}')
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(within(column('Hecho')).getByText('Versión final')).toBeInTheDocument()
    expect(saved().issues[0]).toMatchObject({ title: 'Versión final', status: 'hecho' })
  })

  it('elimina con confirmación y permite deshacer', async () => {
    startEmpty()
    const user = userEvent.setup()
    render(<App />)
    await user.click(within(column('Por hacer')).getByRole('button', { name: /Crear/ }))
    await user.type(screen.getByLabelText(/Resumen de la nueva incidencia/), 'Temporal{Enter}')

    await user.click(screen.getByRole('button', { name: /^TAR-1:/ }))
    await user.click(screen.getByRole('button', { name: 'Eliminar TAR-1' }))
    await user.click(screen.getByRole('button', { name: 'Eliminar' }))
    expect(screen.queryByText('Temporal')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Deshacer' }))
    expect(screen.getByText('Temporal')).toBeInTheDocument()
  })

  it('filtra por tipo y búsqueda, y muestra la vista de lista', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Error', pressed: false }))
    expect(screen.queryByRole('button', { name: /^TAR-1:/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^TAR-2:/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    await user.type(screen.getByLabelText('Buscar en el tablero'), 'github')
    expect(screen.getAllByRole('button', { name: /^TAR-\d+:/ })).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Lista' }))
    expect(screen.getByRole('heading', { name: 'Lista' })).toBeInTheDocument()
    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('row')).toHaveLength(2)
  })
})
