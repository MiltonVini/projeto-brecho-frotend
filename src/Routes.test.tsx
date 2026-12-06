import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AppRoutesTable } from './Routes'
import { ProtectedRoute } from './components/protectedRoute'

describe('AppRoutes', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it.each(['/bags', '/bag/abc', '/sales', '/clients', '/products'])(
    'shows the login screen for a protected route without a token',
    (path) => {
      render(
        <MemoryRouter initialEntries={[path]}>
          <AppRoutesTable />
        </MemoryRouter>,
      )

      expect(
        screen.getByRole('heading', { name: 'Projeto Brechó' }),
      ).toBeInTheDocument()
    },
  )

  it('shows the login screen at the new bag route without a token', () => {
    render(
      <MemoryRouter initialEntries={['/bags/new']}>
        <AppRoutesTable />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Projeto Brechó' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Cadastrar Sacolinha' })).not.toBeInTheDocument()
  })

  it('renders the guarded content when a token is stored', () => {
    localStorage.setItem('authToken', 'um-token-qualquer')

    render(
      <MemoryRouter initialEntries={['/protegida']}>
        <Routes>
          <Route
            path="/protegida"
            element={
              <ProtectedRoute>
                <h1>Conteudo protegido</h1>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText('Conteudo protegido')).toBeInTheDocument()
  })
})
