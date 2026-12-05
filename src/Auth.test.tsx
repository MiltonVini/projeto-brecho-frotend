import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import MockAdapter from 'axios-mock-adapter'
import { api } from './lib/axios'
import { Auth } from './Auth'
import { AppRoutesTable } from './Routes'
import { BagProvider } from './providers/bagProvider'

const navigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return { ...actual, useNavigate: () => navigate }
})

let mock: MockAdapter

function renderAuth() {
  return render(
    <MemoryRouter>
      <Auth />
    </MemoryRouter>,
    { wrapper: BagProvider },
  )
}

async function fillAndSubmit() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Email'), 'giovanna@example.com')
  await user.type(screen.getByLabelText('Senha'), 'senha-secreta')
  await user.click(screen.getByRole('button', { name: 'Entrar' }))
}

describe('Auth', () => {
  beforeEach(() => {
    localStorage.clear()
    navigate.mockClear()
    mock = new MockAdapter(api)
  })

  it('does not log the login form data to the console', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    mock.onPost('/authenticate').reply(200, { authToken: 'um-token' })

    renderAuth()
    await fillAndSubmit()

    const logged = log.mock.calls.flat().map((entry) => JSON.stringify(entry))
    expect(logged.some((entry) => entry.includes('senha-secreta'))).toBe(false)
    expect(log).not.toHaveBeenCalled()

    log.mockRestore()
  })

  it('navigates to the bag list right after a successful login', async () => {
    mock.onPost('/authenticate').reply(200, { authToken: 'um-token' })

    renderAuth()
    await fillAndSubmit()

    expect(localStorage.getItem('authToken')).toBe('um-token')
    expect(navigate).toHaveBeenCalledWith('/bags')
  })

  it('shows the message returned when the credentials are rejected', async () => {
    mock
      .onPost('/authenticate')
      .reply(400, { message: 'Invalid Credentials Error' })

    renderAuth()
    await fillAndSubmit()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email ou senha inválidos.',
    )
    expect(navigate).not.toHaveBeenCalled()
  })

  it('opens the sign up screen from the create account link', async () => {
    // tabela de rotas real e sem token: /signup não pode exigir autenticação
    expect(localStorage.getItem('authToken')).toBeNull()
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutesTable />
      </MemoryRouter>,
      { wrapper: BagProvider },
    )

    await userEvent.setup().click(screen.getByRole('link', { name: 'Criar conta' }))

    expect(screen.getByRole('heading', { name: 'Criar conta' })).toBeInTheDocument()
    expect(screen.getByLabelText('Confirmar senha')).toBeInTheDocument()
  })

  it('shows the account created notice with the email filled in after sign up', () => {
    render(
      <MemoryRouter
        initialEntries={[{ pathname: '/', state: { signedUpEmail: 'giovanna@example.com' } }]}
      >
        <Auth />
      </MemoryRouter>,
      { wrapper: BagProvider },
    )

    expect(
      screen.getByText('Conta criada. Entre com seu e-mail e senha.'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveValue('giovanna@example.com')
  })

  it('does not show the account created notice when the login is opened directly', () => {
    renderAuth()

    expect(
      screen.queryByText('Conta criada. Entre com seu e-mail e senha.'),
    ).not.toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveValue('')
  })
})
