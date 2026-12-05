import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import MockAdapter from 'axios-mock-adapter'
import { api } from '../lib/axios'
import { BagProvider } from '../providers/bagProvider'
import { Bags } from './bags'
import { BagsFilters } from './bagsFilters'

let mock: MockAdapter

const EMPTY_MESSAGE = 'Nenhuma sacolinha cadastrada ainda.'

function renderBagList() {
  return render(
    <BagProvider>
      <MemoryRouter>
        <BagsFilters />
        <Bags />
      </MemoryRouter>
    </BagProvider>,
  )
}

describe('Bags', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    mock = new MockAdapter(api)
  })

  afterEach(() => {
    mock.restore()
    vi.useRealTimers()
  })

  it('shows the empty list message when the store has no bags', async () => {
    mock.onGet('/bags').reply(200, [])
    renderBagList()

    await waitFor(() => expect(mock.history.get).toHaveLength(1))
    await vi.advanceTimersByTimeAsync(3000)

    expect(await screen.findByText(EMPTY_MESSAGE)).toBeInTheDocument()
  })

  it('does not show the empty list message when a status filter returns no bags', async () => {
    mock.onGet('/bags', { params: { is_delivered: true } }).reply(200, [])
    mock.onGet('/bags').reply(200, [
      {
        id: 'bag-1',
        client_id: 'client-1',
        is_delivered: false,
        created_at: '2026-12-01T10:00:00.000Z',
        delivered_at: null,
        client: { id: 'client-1', name: 'Ana', instagram_name: '@ana', email: 'ana@example.com' },
      },
    ])
    renderBagList()

    await waitFor(() => expect(mock.history.get).toHaveLength(1))
    await vi.advanceTimersByTimeAsync(3000)
    expect(await screen.findByText('@ana')).toBeInTheDocument()

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    await user.click(screen.getByRole('button', { name: 'Entregue' }))
    await waitFor(() => expect(mock.history.get).toHaveLength(2))
    await vi.advanceTimersByTimeAsync(3000)

    await waitFor(() => expect(screen.queryByText('@ana')).not.toBeInTheDocument())
    expect(screen.queryByText(EMPTY_MESSAGE)).not.toBeInTheDocument()
  })

  it('does not show the empty list message when loading the bags fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    mock.onGet('/bags').reply(500, { message: 'Internal Server Error' })
    renderBagList()

    await waitFor(() => expect(mock.history.get).toHaveLength(1))
    await vi.advanceTimersByTimeAsync(3000)

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Entregue' })).toBeInTheDocument(),
    )
    expect(screen.queryByText(EMPTY_MESSAGE)).not.toBeInTheDocument()
  })
})
