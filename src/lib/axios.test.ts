import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import MockAdapter from 'axios-mock-adapter'

const originalLocation = window.location

describe('api interceptor', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: originalLocation,
    })
  })

  it('removes the stored token on a 401 response', async () => {
    const { api } = await import('./axios')
    const mock = new MockAdapter(api)
    mock.onGet('/bags').reply(401, { message: 'Invalid token' })

    localStorage.setItem('authToken', 'um-token-qualquer')

    await expect(api.get('/bags')).rejects.toBeTruthy()

    expect(localStorage.getItem('authToken')).toBeNull()
    mock.restore()
  })

  it('redirects to the login screen on a 401 response', async () => {
    const { api } = await import('./axios')
    const mock = new MockAdapter(api)
    mock.onGet('/bags').reply(401, { message: 'Invalid token' })

    const assign = vi.fn()
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { pathname: '/bags', assign },
    })

    await expect(api.get('/bags')).rejects.toBeTruthy()

    expect(assign).toHaveBeenCalledWith('/')
    mock.restore()
  })

  it('keeps the token on a response that is not 401', async () => {
    const { api } = await import('./axios')
    const mock = new MockAdapter(api)
    mock.onGet('/bags').reply(500, { message: 'Internal server error.' })

    localStorage.setItem('authToken', 'um-token-qualquer')

    await expect(api.get('/bags')).rejects.toBeTruthy()

    expect(localStorage.getItem('authToken')).toBe('um-token-qualquer')
    mock.restore()
  })
})
