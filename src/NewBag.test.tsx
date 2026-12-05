import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import MockAdapter from 'axios-mock-adapter'
import { api } from './lib/axios'
import { AuthProvider } from './providers/authProvider'
import { BagProvider } from './providers/bagProvider'
import { UseBag } from './hooks/bagHooks'
import { NewBag } from './NewBag'

let mock: MockAdapter

const clients = [
  { id: 'client-1', name: 'Ana', instagram_name: '@ana.brecho', email: 'ana@example.com' },
  { id: 'client-2', name: 'Bia', instagram_name: '@bia.vintage', email: 'bia@example.com' },
]

function RefreshProbe() {
  const { shouldRefreshBags } = UseBag()
  return <p data-testid="refresh">{String(shouldRefreshBags)}</p>
}

function renderNewBag() {
  return render(
    <AuthProvider>
      <BagProvider>
        <MemoryRouter initialEntries={['/bags/new']}>
          <Routes>
            <Route path="/bags/new" element={<><NewBag /><RefreshProbe /></>} />
            <Route path="/clients" element={<p>tela de clientes</p>} />
          </Routes>
        </MemoryRouter>
      </BagProvider>
    </AuthProvider>,
  )
}

async function selectClient(instagramName: string) {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('combobox', { name: 'Cliente' }))
  await user.click(await screen.findByText(instagramName))
  return user
}

describe('NewBag', () => {
  beforeEach(() => {
    localStorage.setItem('authToken', 'token-da-loja')
    vi.spyOn(console, 'log').mockImplementation(() => {})
    mock = new MockAdapter(api)
    mock.onGet('/bags').reply(200, [])
    mock.onGet('clients/client-1/active-bag').reply(200, null)
  })

  afterEach(() => {
    vi.useRealTimers()
    mock.restore()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('lists the clients by instagram name', async () => {
    mock.onGet('/clients').reply(200, clients)
    renderNewBag()

    await userEvent.setup().click(await screen.findByRole('combobox', { name: 'Cliente' }))

    expect(await screen.findByText('@ana.brecho')).toBeInTheDocument()
    expect(screen.getByText('@bia.vintage')).toBeInTheDocument()
  })

  it('shows the no clients notice with a link to the clients screen', async () => {
    mock.onGet('/clients').reply(200, [])
    renderNewBag()

    expect(
      await screen.findByText(
        'Nenhum cliente cadastrado. Cadastre um cliente antes de criar uma sacolinha.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cadastrar' })).not.toBeInTheDocument()

    await userEvent.setup().click(
      within(screen.getByRole('main')).getByRole('link', { name: 'Cadastrar cliente' }),
    )
    expect(screen.getByText('tela de clientes')).toBeInTheDocument()
  })

  it('requires a client without calling the api', async () => {
    mock.onGet('/clients').reply(200, clients)
    renderNewBag()

    await userEvent.setup().click(await screen.findByRole('button', { name: 'Cadastrar' }))

    expect(await screen.findByText('Cliente é obrigatório')).toBeInTheDocument()
    expect(mock.history.post).toHaveLength(0)
  })

  it('creates the bag with exactly the selected client id', async () => {
    mock.onGet('/clients').reply(200, clients)
    mock.onPost('/bags').reply(201)
    renderNewBag()

    const user = await selectClient('@ana.brecho')
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }))

    await waitFor(() => expect(mock.history.post).toHaveLength(1))
    expect(mock.history.post[0].url).toBe('/bags')
    expect(JSON.parse(mock.history.post[0].data)).toEqual({ client_id: 'client-1' })
  })

  it('shows the success modal and clears the client after creating the bag', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    mock.onGet('/clients').reply(200, clients)
    mock.onPost('/bags').reply(201)
    renderNewBag()

    const user = await selectClient('@ana.brecho')
    expect(screen.getByText('@ana.brecho')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }))

    expect(await screen.findByText('Sacolinha cadastrada com sucesso!')).toBeInTheDocument()
    expect(screen.queryByText('@ana.brecho')).not.toBeInTheDocument()
    expect(screen.getByText('Selecione ou pesquise o cliente')).toBeInTheDocument()
    expect(screen.getByTestId('refresh')).toHaveTextContent('true')

    // o modal fica 3000 ms na tela (folga de 100 ms para o tempo real que o relógio falso acompanha)
    await act(() => vi.advanceTimersByTimeAsync(2900))
    expect(screen.getByText('Sacolinha cadastrada com sucesso!')).toBeInTheDocument()
    await act(() => vi.advanceTimersByTimeAsync(200))
    expect(screen.queryByText('Sacolinha cadastrada com sucesso!')).not.toBeInTheDocument()

    vi.useRealTimers()
  })

  it('shows the active bag message without the success modal on 409', async () => {
    mock.onGet('/clients').reply(200, clients)
    mock.onPost('/bags').reply(409, {
      message: 'Client already have a active bag, can not create a new one.',
    })
    renderNewBag()

    const user = await selectClient('@ana.brecho')
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Este cliente já tem uma sacolinha ativa.',
    )
    expect(screen.queryByText('Sacolinha cadastrada com sucesso!')).not.toBeInTheDocument()
  })

  it('shows the client not found message without the success modal on 404', async () => {
    mock.onGet('/clients').reply(200, clients)
    mock.onPost('/bags').reply(404, { message: 'Client not found' })
    renderNewBag()

    const user = await selectClient('@ana.brecho')
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Cliente não encontrado.')
    expect(screen.queryByText('Sacolinha cadastrada com sucesso!')).not.toBeInTheDocument()
  })

  it('disables the register button while submitting', async () => {
    let release: () => void = () => {}
    mock.onGet('/clients').reply(200, clients)
    mock.onPost('/bags').reply(
      () => new Promise((resolve) => { release = () => resolve([201]) }),
    )
    renderNewBag()

    const user = await selectClient('@ana.brecho')
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }))

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Cadastrar' })).toBeDisabled(),
    )
    expect(mock.history.post).toHaveLength(1)

    release()
    expect(await screen.findByText('Sacolinha cadastrada com sucesso!')).toBeInTheDocument()
  })
})
