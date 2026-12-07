import { describe, it, expect } from 'vitest'
import { spawnSync } from 'node:child_process'
import os from 'node:os'
import path from 'node:path'

const run = (env) =>
  spawnSync('node', [path.resolve('scripts/check-env.mjs')], { env: { PATH: process.env.PATH, ...env }, encoding: 'utf8', cwd: os.tmpdir() })

describe('check-env production guard', () => {
  it('fails when VITE_API_URL is missing', () => {
    // runs from a temp directory so a developer's local .env cannot influence the result
    expect(run({}).status).toBe(1)
  })
  it('fails when it points at localhost', () => {
    expect(run({ VITE_API_URL: 'http://localhost:5000' }).status).toBe(1)
  })
  it('allows localhost only with an explicit override', () => {
    expect(run({ VITE_API_URL: 'http://localhost:5000/api', ALLOW_LOCAL_API: '1' }).status).toBe(0)
  })
  it('accepts a real https API URL', () => {
    expect(run({ VITE_API_URL: 'https://api.example.com/api' }).status).toBe(0)
  })
})
