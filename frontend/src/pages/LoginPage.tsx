import { Link, useLocation } from 'react-router'
import { postJson } from '../api.ts'
import { useAuth } from '../auth/AuthContext.ts'
import type { Session } from '../auth/session.ts'
import { AuthForm } from '../components/AuthForm.tsx'
import { TextField } from '../components/TextField.tsx'

const linkStyle = 'font-medium text-black underline'

export function LoginPage() {
  const { logIn } = useAuth()
  const { state } = useLocation()

  return (
    <AuthForm
      title="Log in"
      submitLabel="Log in"
      notice={state?.notice}
      // GuestsOnly moves on to the events page as soon as the user is set.
      onSubmit={async (values) =>
        logIn(await postJson<Session>('/auth/login', values))
      }
      footer={
        <>
          New here?{' '}
          <Link to="/register" className={linkStyle}>
            Register
          </Link>
        </>
      }
    >
      <TextField label="Email" name="email" type="email" autoComplete="email" required />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
    </AuthForm>
  )
}
