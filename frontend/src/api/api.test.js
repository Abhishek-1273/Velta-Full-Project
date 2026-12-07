import { describe, it, expect } from 'vitest'
import api from './api.js'

const failWith = (cfg) => (config) => Promise.reject(Object.assign(new Error('x'), cfg(config)))

async function userMessage(adapter) {
  api.defaults.adapter = adapter
  try {
    await api.get('/x')
  } catch (e) {
    return e.userMessage
  }
  return null
}

describe('api error normalisation', () => {
  it('uses withCredentials and a long cold-start timeout', () => {
    expect(api.defaults.withCredentials).toBe(true)
    expect(api.defaults.timeout).toBe(60000)
  })
  it('explains a timeout', async () => {
    expect(await userMessage(failWith(() => ({ code: 'ECONNABORTED' })))).toMatch(/timed out/i)
  })
  it('explains an unreachable server', async () => {
    expect(await userMessage(failWith(() => ({})))).toMatch(/cannot reach the server/i)
  })
  it('prefers the server message', async () => {
    expect(await userMessage(failWith((config) => ({ response: { status: 422, data: { message: 'Email invalid' }, config } })))).toBe('Email invalid')
  })
  it('falls back to a status message', async () => {
    expect(await userMessage(failWith((config) => ({ response: { status: 500, data: {}, config } })))).toMatch(/500/)
  })
})
