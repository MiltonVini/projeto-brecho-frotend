import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import MockAdapter from 'axios-mock-adapter'
import { api } from './lib/axios'
import { AuthProvider } from './providers/authProvider'
import { BagProvider } from './providers/bagProvider'
import { Clients } from './Clients'

let mock: MockAdapter

describe('Clients', () => {
  beforeEach(() => {
    localStorage.setItem('authToken', 'token-da-loja')
    vi.spyOn(console, 'error').mockImplementation(() => {})
    mock = new MockAdapter(api)
    mock.onGet('/bags').reply(200, [])
  })

  afterEach(() => {
    mock.restore()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('shows the duplicated client message without the success modal', async () => {
    mock.onPost('/clients').reply(409, { message: 'Client already exists' })
    render(
      <AuthProvider>
        <BagProvider>
          <MemoryRouter>
            <Clients />
          </MemoryRouter>
        </BagProvider>
      </AuthProvider>,
    )
    const user = userEvent.setup()

    await user.type(screen.getByLabelText('Nome'), 'Ana')
    await user.type(screen.getByLabelText('Instagram'), '@ana')
    await user.type(screen.getByLabelText('Email'), 'ana@example.com')
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Já existe um cliente com este e-mail na sua loja.',
    )
    expect(screen.queryByText('Cliente cadastrado com sucesso!')).not.toBeInTheDocument()
  })
})
