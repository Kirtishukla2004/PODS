import { useState } from 'react'
import { Boxes, ChevronRight, ShieldCheck } from 'lucide-react'
import { DEMO_CREDENTIALS } from '../../domain/auth.js'
import { Brand } from '../../components/layout/Brand.jsx'

export function LoginPage({ onLogin }) {
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isPasswordVisible, setPasswordVisible] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    if (userId === DEMO_CREDENTIALS.userId && password === DEMO_CREDENTIALS.password) onLogin()
    else setError('The user ID or password is incorrect.')
  }

  return (
    <main className="login-shell">
      <div className="login-top"><Brand /><span className="secure-label"><ShieldCheck size={15} /> SECURE WORKSPACE</span></div>
      <div className="login-center">
        <section className="login-card">
          <div className="login-icon"><Boxes size={22} /></div>
          <div className="eyebrow">PURCHASE ORDER DETECTION SYSTEM</div>
          <h1>Welcome back</h1>
          <p className="muted login-intro">Sign in to review and manage your processed purchase orders.</p>
          <form onSubmit={handleSubmit} className="login-form">
            <label htmlFor="userId">User ID</label>
            <input id="userId" autoComplete="username" placeholder="Enter your user ID" value={userId} onChange={(event) => { setUserId(event.target.value); setError('') }} />
            <div className="password-label"><label htmlFor="password">Password</label></div>
            <div className="password-wrap">
              <input id="password" autoComplete="current-password" type={isPasswordVisible ? 'text' : 'password'} placeholder="Enter your password" value={password} onChange={(event) => { setPassword(event.target.value); setError('') }} />
              <button type="button" className="text-button" onClick={() => setPasswordVisible((visible) => !visible)}>{isPasswordVisible ? 'Hide' : 'Show'}</button>
            </div>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="primary-button login-submit" type="submit">Sign in <ChevronRight size={16} /></button>
          </form>
          <div className="login-note"><ShieldCheck size={15} /> Access is limited to authorized team members.</div>
        </section>
        <div className="login-footer">PODS · Purchase order operations, made clear.</div>
      </div>
    </main>
  )
}
