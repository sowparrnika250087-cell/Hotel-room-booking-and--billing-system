import { useState } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react'
import { DEMO_ACCOUNTS } from '../utils/auth.js'

const INDIAN_STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal']

function AuthShell({ children, eyebrow = 'NAMMA STAY ACCOUNT' }) {
  return <main className="auth-page"><section className="auth-visual"><div className="auth-visual-image" /><div className="auth-visual-copy"><span className="eyebrow eyebrow-gold">{eyebrow}</span><h1>India, a little<br /><em>closer.</em></h1><p>Thoughtful stays and local experiences, brought together in one place.</p><div className="auth-visual-foot"><span>JAIPUR · RAJASTHAN</span><span>26°55' N &nbsp; 75°49' E</span></div></div></section><section className="auth-panel"><a className="auth-brand" href="#home"><span className="brand-mark">N</span><span><strong>NAMMA STAY</strong><small>STAYS · EXPERIENCES · INDIA</small></span></a>{children}</section></main>
}

export function AuthPage({ mode, navigate, onLogin, onRegister, onReset, notify }) {
  const [values, setValues] = useState({ identifier: '', password: '', confirm: '', name: '', email: '', phone: '', city: '', state: 'Rajasthan', remember: true, terms: false })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }))

  async function submit(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    try {
      if (mode === 'login') await onLogin(values.identifier, values.password, values.remember)
      if (mode === 'register') {
        if (values.password.length < 8) throw new Error('Use at least 8 characters for your password.')
        if (values.password !== values.confirm) throw new Error('Your passwords do not match.')
        if (!values.terms) throw new Error('Please accept the terms to create an account.')
        await onRegister(values)
      }
      if (mode === 'forgot') {
        if (values.password.length < 8) throw new Error('Use at least 8 characters for your new password.')
        if (values.password !== values.confirm) throw new Error('Your passwords do not match.')
        await onReset(values.identifier, values.password)
        setMessage('Password updated for this browser demo. You can now sign in.')
      }
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setBusy(false)
    }
  }

  const isRegister = mode === 'register'
  const isForgot = mode === 'forgot'
  return <AuthShell eyebrow={isRegister ? 'JOIN NAMMA STAY' : isForgot ? 'ACCOUNT RECOVERY' : 'WELCOME BACK'}><div className="auth-form-wrap">
    <button className="auth-back" onClick={() => navigate(isRegister || isForgot ? 'login' : 'home')}><ArrowLeft size={15} /> {isRegister || isForgot ? 'Back to sign in' : 'Back to website'}</button>
    <span className="eyebrow">{isRegister ? 'A GOOD PLACE TO BEGIN' : isForgot ? 'RESET YOUR PASSWORD' : 'YOUR INDIA, YOUR WAY'}</span>
    <h2>{isRegister ? 'Create your account.' : isForgot ? 'Set a new password.' : 'Sign in to Namma Stay.'}</h2>
    <p className="auth-intro">{isRegister ? 'Save your stays and keep every experience close.' : isForgot ? 'For this demo, reset happens locally in this browser; no email is sent.' : 'Your stays, experiences, and plans are all here.'}</p>
    {isRegister && <div className="auth-role-note"><UserRound size={15} /> Customer accounts can book stays and experiences.</div>}
    <form className="auth-form" onSubmit={submit}>
      {isRegister && <label className="field">Full name<input autoComplete="name" value={values.name} onChange={(event) => set('name', event.target.value)} placeholder="Your full name" required /></label>}
      {!isRegister && <label className="field">Email or mobile number<input autoComplete="username" value={values.identifier} onChange={(event) => set('identifier', event.target.value)} placeholder="name@email.com or +91 mobile" required /></label>}
      {isRegister && <><label className="field">Email address<input type="email" autoComplete="email" value={values.email} onChange={(event) => set('email', event.target.value)} placeholder="you@example.com" required /></label><label className="field">Indian mobile number<input type="tel" autoComplete="tel-national" value={values.phone} onChange={(event) => set('phone', event.target.value)} placeholder="+91 98765 43210" pattern="(?:\+91\s?)?[6-9]\d{9}" title="Enter a valid 10-digit Indian mobile number" required /></label><div className="field-grid"><label className="field">City<input autoComplete="address-level2" value={values.city} onChange={(event) => set('city', event.target.value)} placeholder="City" required /></label><label className="field">State<select value={values.state} onChange={(event) => set('state', event.target.value)}>{INDIAN_STATES.map((state) => <option key={state}>{state}</option>)}</select></label></div></>}
      <label className="field">{isForgot ? 'New password' : 'Password'}<span className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : isForgot ? 'new-password' : 'current-password'} value={values.password} onChange={(event) => set('password', event.target.value)} placeholder={isForgot ? 'At least 8 characters' : 'Enter your password'} minLength="8" required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span></label>
      {(isRegister || isForgot) && <label className="field">Confirm password<input type="password" autoComplete="new-password" value={values.confirm} onChange={(event) => set('confirm', event.target.value)} placeholder="Enter password again" minLength="8" required /></label>}
      {mode === 'login' && <div className="auth-options"><label className="check-label"><input type="checkbox" checked={values.remember} onChange={(event) => set('remember', event.target.checked)} /> Remember me</label><button type="button" className="inline-link" onClick={() => navigate('forgot')}>Forgot password?</button></div>}
      {isRegister && <label className="check-label terms-check"><input type="checkbox" checked={values.terms} onChange={(event) => set('terms', event.target.checked)} /> I agree to the <button type="button" className="inline-link" onClick={() => notify('Demo terms: bookings and profile data stay in this browser.')}>terms and privacy notice</button>.</label>}
      {error && <div className="auth-error" role="alert">{error}</div>}{message && <div className="auth-success" role="status">{message}</div>}
      <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : isForgot ? 'Update password' : 'Sign in'} <ArrowRight size={15} /></button>
    </form>
    {mode === 'login' && <><div className="auth-divider"><span>DEMO ACCOUNTS</span></div><div className="demo-accounts">{DEMO_ACCOUNTS.map((account) => <button key={account.id} className="demo-account" onClick={() => { set('identifier', account.email); set('password', account.password) }}><span className="demo-avatar">{account.name.slice(0, 1)}</span><span><strong>{account.role}</strong><small>{account.email}</small></span><KeyRound size={14} /></button>)}</div><p className="auth-security"><ShieldCheck size={14} /> Demo credentials only. Passwords are hashed in this browser. Not production authentication.</p></>}
    <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to Namma Stay?'} <button className="inline-link" onClick={() => navigate(isRegister ? 'login' : 'register')}>{isRegister ? 'Sign in' : 'Create an account'}</button></p>
  </div></AuthShell>
}

export function ProfilePage({ user, onSave }) {
  const [values, setValues] = useState({ name: user.name, email: user.email, phone: user.phone.replace('+91', ''), city: user.city || '', state: user.state || 'Rajasthan' })
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  function submit(event) {
    event.preventDefault()
    setError('')
    try {
      onSave(values)
      setSaved(true)
    } catch (saveError) {
      setError(saveError.message)
    }
  }
  return <main className="page-shell account-shell"><div className="account-heading"><span className="eyebrow">YOUR ACCOUNT</span><h1>Your <em>profile.</em></h1><p>Keep your contact details up to date for your next stay.</p></div><div className="profile-layout"><aside className="profile-identity"><span className="profile-avatar">{user.name.slice(0, 1).toUpperCase()}</span><strong>{user.name}</strong><span>{user.role}</span><small>{user.email}</small><a href="#portal">Back to my dashboard <ArrowRight size={14} /></a></aside><form className="profile-form" onSubmit={submit}><span className="eyebrow">PERSONAL DETAILS</span><h2>Edit your details</h2><div className="field-grid"><label className="field field-wide">Full name<input autoComplete="name" value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} required /></label><label className="field">Email address<input type="email" autoComplete="email" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} required /></label><label className="field">Mobile number<span className="phone-prefix"><span>+91</span><input type="tel" autoComplete="tel-national" value={values.phone} onChange={(event) => setValues({ ...values, phone: event.target.value.replace(/\D/g, '').slice(-10) })} pattern="[6-9]\d{9}" required /></span></label><label className="field">City<input value={values.city} onChange={(event) => setValues({ ...values, city: event.target.value })} required /></label><label className="field">State<select value={values.state} onChange={(event) => setValues({ ...values, state: event.target.value })}>{INDIAN_STATES.map((state) => <option key={state}>{state}</option>)}</select></label></div>{error && <div className="auth-error" role="alert">{error}</div>}{saved && <div className="auth-success" role="status">Profile updated.</div>}<button className="button button-primary" type="submit">Save profile <ArrowRight size={15} /></button><div className="profile-security"><LockKeyhole size={15} /> Profile changes are saved in this browser only.</div></form></div></main>
}