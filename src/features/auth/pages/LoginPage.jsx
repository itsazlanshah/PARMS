import { useState } from 'react'
import { Eye, EyeOff, LogIn, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useAuth } from '../../../hooks/useAuth.js'
import '../styles/login.css'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')

    const normalizedEmail = email.trim()
    if (!normalizedEmail || !password) {
      setErrorMessage('Enter both your email address and password.')
      return
    }

    if (!emailPattern.test(normalizedEmail)) {
      setErrorMessage('Enter a valid email address.')
      return
    }

    try {
      const result = login(normalizedEmail, password)
      if (!result.success) {
        setErrorMessage(result.message)
        return
      }

      navigate('/dashboard', { replace: true })
    } catch {
      setErrorMessage('Unable to save your demo session. Check that browser storage is available.')
    }
  }

  return (
    <main className="login-page">
      <section aria-labelledby="login-heading" className="login-card">
        <div className="login-brand">
          <span className="login-brand-mark">
            <ShieldCheck aria-hidden="true" size={24} strokeWidth={1.8} />
          </span>
          <span>
            <span className="login-brand-name">PARMS</span>
            <span className="login-brand-subtitle">Academic Progress. Structured Reviews.</span>
          </span>
        </div>

        <div className="login-intro">
          <p className="login-eyebrow">Postgraduate Academic Review Management System</p>
          <h1 id="login-heading">Sign in to PARMS</h1>
        </div>

        <form className="login-form" noValidate onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email address</label>
          <input
            autoComplete="username"
            id="login-email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            type="email"
            value={email}
          />

          <label htmlFor="login-password">Password</label>
          <div className="login-password-field">
            <input
              autoComplete="current-password"
              id="login-password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              type={isPasswordVisible ? 'text' : 'password'}
              value={password}
            />
            <button
              aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
              className="login-password-toggle"
              onClick={() => setIsPasswordVisible((visible) => !visible)}
              type="button"
            >
              {isPasswordVisible ? (
                <EyeOff aria-hidden="true" size={18} />
              ) : (
                <Eye aria-hidden="true" size={18} />
              )}
            </button>
          </div>

          {errorMessage ? (
            <p className="login-error" role="alert">
              {errorMessage}
            </p>
          ) : null}

          <button className="login-submit" type="submit">
            <LogIn aria-hidden="true" size={17} />
            Sign in
          </button>
        </form>
      </section>
    </main>
  )
}

export default LoginPage
