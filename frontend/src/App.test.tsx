import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.tsx'

const asha = { id: 1, name: 'Asha Rao', email: 'asha@example.com', role: 'USER' }
const password = 'correct-horse-1'

/** Builds a token the way the API does; the browser never checks its signature. */
const tokenExpiringIn = (seconds: number) => {
  const payload = { sub: '1', exp: Math.floor(Date.now() / 1000) + seconds }
  return `header.${btoa(JSON.stringify(payload))}.signature`
}

const openApp = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

const apiReplies = (status: number, body: object) =>
  vi.mocked(fetch).mockResolvedValueOnce(Response.json(body, { status }))

const expectRequest = (path: string, body: object) => {
  expect(fetch).toHaveBeenCalledExactlyOnceWith(
    path,
    expect.objectContaining({ method: 'POST' }),
  )
  const options = vi.mocked(fetch).mock.calls[0][1]
  expect(JSON.parse(String(options?.body))).toEqual(body)
}

const fillAndSubmit = async (fields: Record<string, string>, button: string) => {
  for (const [label, value] of Object.entries(fields)) {
    await userEvent.type(screen.getByLabelText(label), value)
  }
  await userEvent.click(screen.getByRole('button', { name: button }))
}

const logIn = async (secondsUntilExpiry = 3600) => {
  apiReplies(200, { token: tokenExpiringIn(secondsUntilExpiry), user: asha })
  await fillAndSubmit({ Email: asha.email, Password: password }, 'Log in')
  await screen.findByRole('heading', { name: 'Events' })
}

const findLoginPage = () => screen.findByRole('heading', { name: 'Log in' })

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('fetch', vi.fn())
})
afterEach(() => vi.unstubAllGlobals())

describe('protected pages', () => {
  it('sends someone who is not logged in to the login page', async () => {
    openApp('/')

    expect(await findLoginPage()).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Events' })).toBeNull()
  })

  it('keeps someone logged in after a page reload', async () => {
    const firstVisit = openApp()
    await logIn()
    firstVisit.unmount()

    openApp()

    expect(
      await screen.findByRole('heading', { name: 'Events' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Asha Rao')).toBeInTheDocument()
  })

  it('asks for a new login once the saved one has expired', async () => {
    const firstVisit = openApp()
    await logIn(-1)
    firstVisit.unmount()

    openApp()

    expect(await findLoginPage()).toBeInTheDocument()
  })

  it('locks the pages again after logging out', async () => {
    const firstVisit = openApp()
    await logIn()

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(await findLoginPage()).toBeInTheDocument()
    firstVisit.unmount()
    openApp()
    expect(await findLoginPage()).toBeInTheDocument()
  })
})

describe('login page', () => {
  it('logs in through the API and opens the events page', async () => {
    openApp('/login')

    await logIn()

    expectRequest('/api/auth/login', { email: asha.email, password })
    expect(screen.getByText('Asha Rao')).toBeInTheDocument()
  })

  it('shows the error from the API and stays on the page', async () => {
    openApp('/login')
    apiReplies(401, { error: 'Invalid email or password' })

    await fillAndSubmit({ Email: asha.email, Password: 'wrong-one' }, 'Log in')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid email or password',
    )
    expect(screen.getByLabelText('Email')).toHaveValue(asha.email)
  })

  it('explains when the server cannot be reached', async () => {
    openApp('/login')
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('Failed to fetch'))

    await fillAndSubmit({ Email: asha.email, Password: password }, 'Log in')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not reach the server. Please try again.',
    )
  })

  it('prevents a second submit while the first is running', async () => {
    openApp('/login')
    vi.mocked(fetch).mockReturnValueOnce(new Promise(() => {}))

    await fillAndSubmit({ Email: asha.email, Password: password }, 'Log in')

    expect(screen.getByRole('button', { name: 'Please wait…' })).toBeDisabled()
  })

  it('links to the register page', async () => {
    openApp('/login')

    await userEvent.click(screen.getByRole('link', { name: 'Register' }))

    expect(
      await screen.findByRole('heading', { name: 'Create an account' }),
    ).toBeInTheDocument()
  })

  it.each(['/login', '/register'])(
    'skips %s for someone already logged in',
    async (path) => {
      const firstVisit = openApp()
      await logIn()
      firstVisit.unmount()

      openApp(path)

      expect(
        await screen.findByRole('heading', { name: 'Events' }),
      ).toBeInTheDocument()
    },
  )
})

describe('register page', () => {
  const details = { Name: asha.name, Email: asha.email }

  it('creates the account, then asks the user to log in', async () => {
    openApp('/register')
    apiReplies(201, { user: asha })

    await fillAndSubmit({ ...details, Password: password }, 'Register')

    expect(await findLoginPage()).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Account created. You can log in now.',
    )
    expectRequest('/api/auth/register', {
      name: asha.name,
      email: asha.email,
      password,
    })
  })

  it('shows the error from the API', async () => {
    openApp('/register')
    apiReplies(409, { error: 'Email is already registered' })

    await fillAndSubmit({ ...details, Password: password }, 'Register')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email is already registered',
    )
  })

  // Browsers enforce this limit, but the simulated one in these tests doesn't.
  it('asks for a password of at least 8 characters', () => {
    openApp('/register')

    expect(screen.getByLabelText('Password')).toHaveAttribute('minlength', '8')
  })
})
