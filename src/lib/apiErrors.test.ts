import { describe, it, expect } from 'vitest'
import { AxiosError, AxiosHeaders } from 'axios'
import { getApiErrorMessage } from './apiErrors'

function responseError(status: number, message?: string) {
  const config = { headers: new AxiosHeaders() }
  return new AxiosError('Request failed', String(status), config, null, {
    status,
    statusText: '',
    headers: {},
    config,
    data: message === undefined ? {} : { message },
  })
}

const GENERIC = 'Não foi possível concluir a operação. Tente novamente.'

describe('getApiErrorMessage', () => {
  it.each([
    [409, 'Email already exists', 'Este e-mail já está cadastrado.'],
    [409, 'Client already exists', 'Já existe um cliente com este e-mail na sua loja.'],
    [409, 'Client already have a active bag, can not create a new one.', 'Este cliente já tem uma sacolinha ativa.'],
    [404, 'Client not found', 'Cliente não encontrado.'],
    [404, 'Product not found', 'Produto não encontrado.'],
    [404, 'Bag not found', 'Sacolinha não encontrada.'],
    [409, 'Can not associate a product that hasnt been sold with a bag.', 'Este produto ainda não foi vendido.'],
    [400, 'Validation error.', 'Dados inválidos. Confira os campos e tente novamente.'],
    [401, 'Invalid Credentials Error', 'Email ou senha inválidos.'],
  ])('translates every contract message (%i %s)', (status, message, expected) => {
    expect(getApiErrorMessage(responseError(status, message))).toBe(expected)
  })

  it('falls back to the generic message for an unknown message', () => {
    expect(getApiErrorMessage(responseError(500, 'Internal Server Error'))).toBe(GENERIC)
  })

  it('uses the given fallback when the request got no response', () => {
    const networkError = new AxiosError('Network Error', 'ERR_NETWORK')

    expect(getApiErrorMessage(networkError, 'Falhou aqui.')).toBe('Falhou aqui.')
    expect(getApiErrorMessage(networkError)).toBe(GENERIC)
  })
})
