import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import MockAdapter from 'axios-mock-adapter'
import { api } from './lib/axios'
import { AuthProvider } from './providers/authProvider'
import { SignUp } from './SignUp'

let mock: MockAdapter

function LoginProbe() {
  const location = useLocation()
  return (
    <div>
      <p>tela de login</p>
      <p data-testid="login-state">{JSON.stringify(location.state)}</p>
    </div>
  )
}

function renderSignUp() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/signup']}>
        <Routes>
          <Route path="/" element={<LoginProbe />} />
          <Route path="/signup" element={<SignUp />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}

interface Fields {
  name?: string
  email?: string
  password?: string
  confirmation?: string
}

async function fillAndSubmit({
  name = 'Giovanna',
  email = 'giovanna@example.com',
  password = 'senha-secreta',
  confirmation = password,
}: Fields = {}) {
  const user = userEvent.setup()
  if (name) await user.type(screen.getByLabelText('Nome'), name)
  if (email) await user.type(screen.getByLabelText('Email'), email)
  if (password) await user.type(screen.getByLabelText('Senha'), password)
  if (confirmation) await user.type(screen.getByLabelText('Confirmar senha'), confirmation)
  await user.click(screen.getByRole('button', { name: 'Criar conta' }))
}

describe('SignUp', () => {
  beforeEach(() => {
    localStorage.clear()
    mock = new MockAdapter(api)
  })

  afterEach(() => {
    mock.restore()
  })

  it('opens the login screen from the existing account link', async () => {
    renderSignUp()

    await userEvent.setup().click(screen.getByRole('link', { name: 'Já tenho conta' }))

    expect(screen.getByText('tela de login')).toBeInTheDocument()
  })

  it('shows name, email, password, password confirmation and the create account button', () => {
    renderSignUp()

    expect(screen.getByLabelText('Nome')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password')
    expect(screen.getByLabelText('Confirmar senha')).toHaveAttribute('type', 'password')
    expect(screen.getByRole('button', { name: 'Criar conta' })).toBeInTheDocument()
  })

  it('requires the name without calling the api', async () => {
    renderSignUp()

    await fillAndSubmit({ name: '' })

    expect(await screen.findByText('Nome é obrigatório')).toBeInTheDocument()
    expect(mock.history.post).toHaveLength(0)
  })

  it('requires the email without calling the api', async () => {
    renderSignUp()

    await fillAndSubmit({ email: '' })

    expect(await screen.findByText('Email é obrigatório')).toBeInTheDocument()
    expect(mock.history.post).toHaveLength(0)
  })

  it('rejects a malformed email without calling the api', async () => {
    renderSignUp()

    await fillAndSubmit({ email: 'giovanna-sem-arroba' })

    expect(await screen.findByText('Email inválido')).toBeInTheDocument()
    expect(mock.history.post).toHaveLength(0)
  })

  it('rejects a password shorter than 6 characters without calling the api', async () => {
    renderSignUp()

    await fillAndSubmit({ password: '12345' })

    expect(
      await screen.findByText('A senha deve ter pelo menos 6 caracteres'),
    ).toBeInTheDocument()
    expect(mock.history.post).toHaveLength(0)
  })

  it('rejects a password confirmation that does not match without calling the api', async () => {
    renderSignUp()

    await fillAndSubmit({ password: 'senha-secreta', confirmation: 'senha-errada' })

    expect(await screen.findByText('As senhas não conferem')).toBeInTheDocument()
    expect(mock.history.post).toHaveLength(0)
  })

  it('goes back to the login screen after the account is created without authenticating', async () => {
    mock.onPost('/users').reply(201)
    mock.onPost('/authenticate').reply(200, { authToken: 'nao-deveria-ser-usado' })
    renderSignUp()

    await fillAndSubmit({ email: 'giovanna@example.com' })

    expect(await screen.findByText('tela de login')).toBeInTheDocument()
    expect(JSON.parse(screen.getByTestId('login-state').textContent ?? 'null')).toEqual({
      signedUpEmail: 'giovanna@example.com',
    })
    expect(mock.history.post.map((request) => request.url)).toEqual(['/users'])
    expect(localStorage.getItem('authToken')).toBeNull()
  })

  it('shows the email already registered message and keeps the fields on 409', async () => {
    mock.onPost('/users').reply(409, { message: 'Email already exists' })
    renderSignUp()

    await fillAndSubmit({ name: 'Giovanna', email: 'giovanna@example.com' })

    expect(await screen.findByRole('alert')).toHaveTextContent('Este e-mail já está cadastrado.')
    expect(screen.getByLabelText('Nome')).toHaveValue('Giovanna')
    expect(screen.getByLabelText('Email')).toHaveValue('giovanna@example.com')
    expect(screen.queryByText('tela de login')).not.toBeInTheDocument()
  })

  it.each([
    [{ message: 'Validation error.', issues: {} }],
    [{ message: 'body must be object' }],
  ])('shows the invalid data message on 400 (%o)', async (body) => {
    mock.onPost('/users').reply(400, body)
    renderSignUp()

    await fillAndSubmit()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Dados inválidos. Confira os campos e tente novamente.',
    )
  })

  it.each(['no response', 'status 500'])(
    'shows the generic sign up failure message on a network error or another status (%s)',
    async (failure) => {
      if (failure === 'no response') {
        mock.onPost('/users').networkError()
      } else {
        mock.onPost('/users').reply(500, { message: 'Internal Server Error' })
      }
      renderSignUp()

      await fillAndSubmit()

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Não foi possível criar a conta. Tente novamente.',
      )
    },
  )

  it('disables the create account button while submitting', async () => {
    let release: () => void = () => {}
    mock.onPost('/users').reply(
      () => new Promise((resolve) => { release = () => resolve([201]) }),
    )
    renderSignUp()

    await fillAndSubmit()

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Criar conta' })).toBeDisabled(),
    )
    expect(mock.history.post).toHaveLength(1)

    release()
    expect(await screen.findByText('tela de login')).toBeInTheDocument()
  })
})
