import { Link, useNavigate } from 'react-router'
import { sendRequest } from '../api.ts'
import { AuthForm } from '../components/AuthForm.tsx'
import { TextField } from '../components/TextField.tsx'

const linkStyle = 'font-medium text-brand underline'

export function RegisterPage() {
  const navigate = useNavigate()

  return (
    <AuthForm
      title="Create an account"
      submitLabel="Register"
      onSubmit={async (values) => {
        await sendRequest('/auth/register', { method: 'POST', body: values })
        await navigate('/login', {
          state: { notice: 'Account created. You can log in now.' },
        })
      }}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className={linkStyle}>
            Log in
          </Link>
        </>
      }
    >
      <TextField label="Name" name="name" autoComplete="name" required />
      <TextField label="Email" name="email" type="email" autoComplete="email" required />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        hint="At least 8 characters."
        required
      />
    </AuthForm>
  )
}
