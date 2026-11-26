import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
import { STORAGE_KEY } from './hooks/useTasks'

async function addTask(user, title) {
  await user.type(screen.getByLabelText('Nueva tarea', { selector: 'input' }), `${title}{Enter}`)
}

describe('App', () => {
  it('muestra el estado vacío al iniciar', () => {
    render(<App />)
    expect(screen.getByText('Tu lista está vacía')).toBeInTheDocument()
  })

  it('agrega, completa y guarda tareas en localStorage', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addTask(user, 'Preparar informe')
    const list = screen.getByRole('list', { name: 'Lista de tareas' })
    expect(within(list).getByText('Preparar informe')).toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: /Preparar informe/ }))
    expect(screen.getByRole('checkbox', { name: /Preparar informe/ })).toHaveAttribute('aria-checked', 'true')

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    expect(saved).toHaveLength(1)
    expect(saved[0]).toMatchObject({ title: 'Preparar informe', completed: true })
  })

  it('elimina una tarea y permite deshacer', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addTask(user, 'Tarea temporal')
    await user.click(screen.getByRole('button', { name: 'Eliminar "Tarea temporal"' }))
    expect(screen.queryByText('Tarea temporal')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Deshacer' }))
    expect(screen.getByText('Tarea temporal')).toBeInTheDocument()
  })

  it('edita una tarea en línea', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addTask(user, 'Borrador')
    await user.click(screen.getByRole('button', { name: 'Editar "Borrador"' }))
    const input = screen.getByLabelText('Título de la tarea')
    await user.clear(input)
    await user.type(input, 'Versión final')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(screen.getByText('Versión final')).toBeInTheDocument()
    expect(screen.queryByText('Borrador')).not.toBeInTheDocument()
  })

  it('filtra por búsqueda y estado', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addTask(user, 'Comprar café')
    await addTask(user, 'Pagar luz')
    await user.click(screen.getByRole('checkbox', { name: /Pagar luz/ }))

    await user.click(screen.getByRole('button', { name: /Pendientes/ }))
    expect(screen.getByText('Comprar café')).toBeInTheDocument()
    expect(screen.queryByText('Pagar luz')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Todas/ }))
    await user.type(screen.getByLabelText('Buscar tareas'), 'cafe')
    expect(screen.getByText('Comprar café')).toBeInTheDocument()
    expect(screen.queryByText('Pagar luz')).not.toBeInTheDocument()
  })
})
