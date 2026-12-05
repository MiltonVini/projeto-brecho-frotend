import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import MockAdapter from 'axios-mock-adapter'
import { api } from '../lib/axios'
import { AuthProvider } from '../providers/authProvider'
import { BagProvider } from '../providers/bagProvider'
import { Auth } from '../Auth'
import App from '../App'

let mock: MockAdapter

function bagOf(id: string, instagramName: string) {
  return {
    id,
    client_id: `client-${id}`,
    is_delivered: false,
    created_at: '2026-12-01T10:00:00.000Z',
    delivered_at: null,
    client: { id: `client-${id}`, name: instagramName, instagram_name: instagramName, email: `${id}@example.com` },
  }
}

const bagsByToken: Record<string, unknown[]> = {
  'token-loja-a': [bagOf('a1', '@cliente_da_loja_a')],
  'token-loja-b': [bagOf('b1', '@cliente_da_loja_b')],
}

function renderApp() {
  return render(
    <AuthProvider>
      <BagProvider>
        <MemoryRouter initialEntries={['/bags']}>
          <Routes>
            <Route path="/" element={<Auth />} />
            <Route path="/bags" element={<App />} />
            <Route path="/bags/new" element={<p>tela de cadastro de sacolinha</p>} />
          </Routes>
        </MemoryRouter>
      </BagProvider>
    </AuthProvider>,
  )
}

describe('Sidebar', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.spyOn(console, 'log').mockImplementation(() => {})
    mock = new MockAdapter(api)
    mock.onGet('/bags').reply((config) => {
      const token = String(config.headers?.Authorization ?? '').replace('Bearer ', '')
      return token in bagsByToken ? [200, bagsByToken[token]] : [401, { message: 'Invalid token' }]
    })
  })

  afterEach(() => {
    mock.restore()
    vi.restoreAllMocks()
  })

  it('removes the token and opens the login screen on sign out', async () => {
    localStorage.setItem('authToken', 'token-loja-a')
    renderApp()

    await userEvent.setup().click(screen.getByRole('button', { name: 'Sair' }))

    expect(localStorage.getItem('authToken')).toBeNull()
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('shows only the next account bags after signing out', async () => {
    localStorage.setItem('authToken', 'token-loja-a')
    mock.onPost('/authenticate').reply(200, { authToken: 'token-loja-b' })
    renderApp()
    const user = userEvent.setup()

    expect(
      await screen.findByText('@cliente_da_loja_a', {}, { timeout: 5000 }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Sair' }))
    await user.type(screen.getByLabelText('Email'), 'loja-b@example.com')
    await user.type(screen.getByLabelText('Senha'), 'senha-da-loja-b')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(
      await screen.findByText('@cliente_da_loja_b', {}, { timeout: 5000 }),
    ).toBeInTheDocument()
    expect(screen.queryByText('@cliente_da_loja_a')).not.toBeInTheDocument()
  }, 15000)

  it('opens the new bag screen from the register bag item', async () => {
    localStorage.setItem('authToken', 'token-loja-a')
    renderApp()

    await userEvent.setup().click(screen.getByRole('link', { name: 'Cadastrar Sacolinha' }))

    expect(screen.getByText('tela de cadastro de sacolinha')).toBeInTheDocument()
  })
})
