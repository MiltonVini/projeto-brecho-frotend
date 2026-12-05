import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { ReactNode } from 'react'
import MockAdapter from 'axios-mock-adapter'
import { api } from '../lib/axios'
import { BagProvider } from './bagProvider'
import { UseBag } from '../hooks/bagHooks'

let mock: MockAdapter

const client = { id: 'client-1', name: 'Ana', instagram_name: '@ana', email: 'ana@example.com' }
const product = { id: 'product-1', description: 'Blusa', price: 30, cost: 10 }
const bag = { id: 'bag-1', client_id: 'client-1', is_delivered: false, created_at: '2026-12-01', client }

function renderBagProvider() {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <BagProvider>{children}</BagProvider>
  )
  return renderHook(() => UseBag(), { wrapper })
}

describe('bagProvider', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    mock = new MockAdapter(api)
  })

  afterEach(() => {
    mock.restore()
    vi.restoreAllMocks()
  })

  it('clears every piece of store data on reset', async () => {
    mock.onGet('/bags').reply(200, [bag])
    mock.onGet('/bags/bag-1').reply(200, { ...bag, total_amount: 30, bagProducts: [] })
    mock.onGet('/clients/client-1').reply(200, client)
    mock.onGet('/clients').reply(200, [client])
    mock.onGet('/products').reply(200, [product])
    mock.onGet('/sales/bag-1').reply(200, [{ id: 1, product }])
    mock.onGet('clients/client-1/active-bag').reply(200, bag)

    const { result } = renderBagProvider()

    await act(async () => {
      await result.current.fecthBagDetails('bag-1')
      await result.current.fecthClientInfo('client-1')
      await result.current.fetchAllClients()
      await result.current.fetchAllProducts()
      await result.current.fecthSalesByBag('bag-1')
      await result.current.fetchClientActiveBag('client-1')
      result.current.setFilters({ is_delivered: false })
      result.current.setSearchTerm('@ana')
    })

    await waitFor(() => expect(result.current.bags).toHaveLength(1))
    expect(result.current.bagDetails).not.toBeNull()
    expect(result.current.client).not.toBeNull()
    expect(result.current.clients).toHaveLength(1)
    expect(result.current.products).toHaveLength(1)
    expect(result.current.bagSales).toHaveLength(1)
    expect(result.current.clientActiveBag).not.toBeNull()

    act(() => {
      result.current.resetBagState()
    })

    expect(result.current.bags).toEqual([])
    expect(result.current.bagDetails).toBeNull()
    expect(result.current.client).toBeNull()
    expect(result.current.clients).toEqual([])
    expect(result.current.products).toEqual([])
    expect(result.current.bagSales).toEqual([])
    expect(result.current.clientActiveBag).toBeNull()
    expect(result.current.filters).toEqual({})
    expect(result.current.searchTerm).toBe('')
  })

  it('never sends user_id in a request body', async () => {
    mock.onGet('/bags').reply(200, [])
    mock.onGet('clients/client-1/active-bag').reply(200, bag)
    mock.onPost().reply(201)

    const { result } = renderBagProvider()
    // um user_id vindo do formulário não pode chegar à API: o tenant vem do token
    const withUserId = <T,>(data: T) => ({ ...data, user_id: 'outra-loja' }) as T

    await act(async () => {
      await result.current.onRegisterClientFormSubmit(
        withUserId({ name: 'Ana', instagram_user: '@ana', email: 'ana@example.com' }),
      )
      await result.current.onCreateProductFormSubmit(
        withUserId({ description: 'Blusa', price: 30, cost: 10, stock_type: 'single' as const }),
      )
      await result.current.handleCreateBag('client-1')
      await result.current.insertSalesFormSubmit(
        withUserId({ client_id: 'client-1', product_id: ['product-1'], bag_id: 'bag-1' }),
      )
    })

    expect(mock.history.post.map((request) => request.url)).toEqual([
      '/clients',
      '/products',
      '/bags',
      '/sales',
    ])
    for (const request of mock.history.post) {
      expect(JSON.parse(request.data)).not.toHaveProperty('user_id')
    }
  })
})
