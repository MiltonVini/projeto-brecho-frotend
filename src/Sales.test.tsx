import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import MockAdapter from 'axios-mock-adapter'
import { api } from './lib/axios'
import { AuthProvider } from './providers/authProvider'
import { BagProvider } from './providers/bagProvider'
import { Sales } from './Sales'

let mock: MockAdapter

const client = { id: 'client-1', name: 'Ana', instagram_name: '@ana.brecho', email: 'ana@example.com' }
const activeBag = { id: 'bag-1', client_id: 'client-1', is_delivered: false, created_at: '2026-12-01' }

function renderSales() {
  return render(
    <AuthProvider>
      <BagProvider>
        <MemoryRouter>
          <Sales />
        </MemoryRouter>
      </BagProvider>
    </AuthProvider>,
  )
}

async function selectClient() {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('combobox', { name: 'Cliente' }))
  await user.click(await screen.findByText('@ana.brecho'))
  return user
}

describe('Sales', () => {
  beforeEach(() => {
    localStorage.setItem('authToken', 'token-da-loja')
    vi.spyOn(console, 'log').mockImplementation(() => {})
    mock = new MockAdapter(api)
    mock.onGet('/bags').reply(200, [])
    mock.onGet('/clients').reply(200, [client])
    mock.onGet('/products').reply(200, [])
  })

  afterEach(() => {
    mock.restore()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('shows the active bag message when creating a bag fails with 409', async () => {
    mock.onGet('clients/client-1/active-bag').reply(200, null)
    mock.onPost('/bags').reply(409, {
      message: 'Client already have a active bag, can not create a new one.',
    })
    renderSales()

    const user = await selectClient()
    await user.click(await screen.findByRole('button', { name: 'Criar Sacolinha' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Este cliente já tem uma sacolinha ativa.',
    )
  })

  it.each(['creating the bag', 'inserting the sale'])(
    'shows client not found without the success modal (%s)',
    async (operation) => {
      if (operation === 'creating the bag') {
        mock.onGet('clients/client-1/active-bag').reply(200, null)
        mock.onPost('/bags').reply(404, { message: 'Client not found' })
      } else {
        mock.onGet('clients/client-1/active-bag').reply(200, activeBag)
        mock.onPost('/sales').reply(404, { message: 'Client not found' })
      }
      renderSales()

      const user = await selectClient()
      if (operation === 'creating the bag') {
        await user.click(await screen.findByRole('button', { name: 'Criar Sacolinha' }))
      } else {
        await screen.findByText('Este cliente já possui uma sacolinha ativa.')
        await user.click(screen.getByRole('button', { name: 'Inserir' }))
      }

      expect(await screen.findByRole('alert')).toHaveTextContent('Cliente não encontrado.')
      expect(screen.queryByText('Venda inserida com sucesso!')).not.toBeInTheDocument()
    },
  )

  it.each([
    ['Product not found', 'Produto não encontrado.'],
    ['Bag not found', 'Sacolinha não encontrada.'],
  ])(
    'shows product or bag not found without the success modal (%s)',
    async (apiMessage, expected) => {
      mock.onGet('clients/client-1/active-bag').reply(200, activeBag)
      mock.onPost('/sales').reply(404, { message: apiMessage })
      renderSales()

      const user = await selectClient()
      await screen.findByText('Este cliente já possui uma sacolinha ativa.')
      await user.click(screen.getByRole('button', { name: 'Inserir' }))

      expect(await screen.findByRole('alert')).toHaveTextContent(expected)
      expect(screen.queryByText('Venda inserida com sucesso!')).not.toBeInTheDocument()
    },
  )

  it('clears the previous error when another client is selected', async () => {
    const otherClient = { id: 'client-2', name: 'Bia', instagram_name: '@bia.vintage', email: 'bia@example.com' }
    mock.onGet('/clients').reply(200, [client, otherClient])
    mock.onGet('clients/client-1/active-bag').reply(200, null)
    mock.onGet('clients/client-2/active-bag').reply(200, activeBag)
    mock.onPost('/bags').reply(409, {
      message: 'Client already have a active bag, can not create a new one.',
    })
    renderSales()

    const user = await selectClient()
    await user.click(await screen.findByRole('button', { name: 'Criar Sacolinha' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Este cliente já tem uma sacolinha ativa.',
    )

    await user.click(screen.getByRole('combobox', { name: 'Cliente' }))
    await user.click(await screen.findByText('@bia.vintage'))

    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })
})
