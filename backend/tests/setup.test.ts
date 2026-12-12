import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { app } from '../src/app.js'

describe('test setup', () => {
  it('can send requests to the Express app', async () => {
    const response = await request(app).get('/unknown-route')

    expect(response.status).toBe(404)
  })

  it('uses the test database', () => {
    expect(process.env.DATABASE_URL).toBe('file:./test.db')
  })
})
