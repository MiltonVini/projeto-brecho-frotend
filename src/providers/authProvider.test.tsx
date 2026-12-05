import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { ReactNode } from 'react'
import MockAdapter from 'axios-mock-adapter'
import { api } from '../lib/axios'
import { AuthProvider } from './authProvider'
import { useAuth } from '../hooks/authHooks'

let mock: MockAdapter

function renderAuth() {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AuthProvider>{children}</AuthProvider>
  )
  return renderHook(() => useAuth(), { wrapper })
}

describe('authProvider', () => {
  beforeEach(() => {
    localStorage.clear()
    mock = new MockAdapter(api)
  })

  afterEach(() => {
    mock.restore()
  })

  it('signs up with exactly name, trimmed email and password', async () => {
    mock.onPost('/users').reply(201)
    const { result } = renderAuth()

    await result.current.signUp({
      name: 'Giovanna',
      email: '  giovanna@example.com ',
      password: 'senha-secreta',
    })

    expect(mock.history.post).toHaveLength(1)
    expect(JSON.parse(mock.history.post[0].data)).toEqual({
      name: 'Giovanna',
      email: 'giovanna@example.com',
      password: 'senha-secreta',
    })
  })

  it('propagates the api error to the caller on sign up', async () => {
    mock.onPost('/users').reply(409, { message: 'Email already exists' })
    const { result } = renderAuth()

    await expect(
      result.current.signUp({ name: 'G', email: 'g@example.com', password: '123456' }),
    ).rejects.toMatchObject({ response: { status: 409 } })
  })

  it('removes the stored token on sign out', () => {
    localStorage.setItem('authToken', 'token-da-loja')
    const { result } = renderAuth()

    result.current.signOut()

    expect(localStorage.getItem('authToken')).toBeNull()
  })
})
