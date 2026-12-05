import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import MockAdapter from 'axios-mock-adapter'
import { api } from './lib/axios'
import { AuthProvider } from './providers/authProvider'
import { EmailProvider } from './providers/emailProvider'
import { BagProvider } from './providers/bagProvider'
import { BagDetails } from './BagDetails'

let mock: MockAdapter

describe('BagDetails', () => {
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

  it('shows bag not found on 404', async () => {
    mock.onGet('/bags/bag-de-outra-loja').reply(404, { message: 'Bag not found' })

    render(
      <AuthProvider>
        <EmailProvider>
          <BagProvider>
            <MemoryRouter initialEntries={['/bag/bag-de-outra-loja']}>
              <Routes>
                <Route path="/bag/:id" element={<BagDetails />} />
              </Routes>
            </MemoryRouter>
          </BagProvider>
        </EmailProvider>
      </AuthProvider>,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent('Sacolinha não encontrada.')
    expect(screen.queryByText('Situação')).not.toBeInTheDocument()
  })
})
