import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import MockAdapter from 'axios-mock-adapter'
import { api } from './lib/axios'
import { AuthProvider } from './providers/authProvider'
import { BagProvider } from './providers/bagProvider'
import { Products } from './Products'

let mock: MockAdapter

describe('Products', () => {
  beforeEach(() => {
    localStorage.setItem('authToken', 'token-da-loja')
    vi.spyOn(console, 'log').mockImplementation(() => {})
    mock = new MockAdapter(api)
    mock.onGet('/bags').reply(200, [])
  })

  afterEach(() => {
    mock.restore()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('shows the translated error without the success modal when creating fails', async () => {
    mock.onPost('/products').reply(400, { message: 'Validation error.', issues: {} })
    render(
      <AuthProvider>
        <BagProvider>
          <MemoryRouter>
            <Products />
          </MemoryRouter>
        </BagProvider>
      </AuthProvider>,
    )
    const user = userEvent.setup()

    await user.type(screen.getByLabelText('Descrição do Produto'), 'Blusa de linho')
    await user.type(screen.getByLabelText('Preço do Produto'), '30')
    await user.type(screen.getByLabelText('Custo do Produto'), '10')
    await user.click(screen.getByLabelText('Único'))
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Dados inválidos. Confira os campos e tente novamente.',
    )
    expect(screen.queryByText('Produto cadastrado com sucesso!')).not.toBeInTheDocument()
  })
})
