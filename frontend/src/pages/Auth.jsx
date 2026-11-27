import { useState } from 'react';
import { Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const EDU = ['High school', 'Diploma', 'B.Tech / B.E.', 'BCA / B.Sc', 'MCA / M.Tech', 'Other'];

export default function Auth() {
  const [params] = useSearchParams();
  const { state } = useLocation();
  const { user, login, register } = useAuth();
  const [mode, setMode] = useState(params.get('mode') === 'signup' ? 'signup' : 'login');
  const [f, setF] = useState({ name: '', email: '', password: '', education: EDU[2] });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (user) return <Navigate to={state?.from || '/dashboard'} replace />;

  async function submit(e) {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      mode === 'login' ? await login({ email: f.email, password: f.password }) : await register(f);
    } catch (ex) { setErr(ex.message); setBusy(false); }
  }

  return (
    <div className="container section auth">
      <div className="surface">
        <h1 className="h1-sm">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="muted">{mode === 'login' ? 'Log in to continue your career plan.' : 'Start checking careers against your skills.'}</p>
        <div className="row" role="group" aria-label="Choose log in or sign up">
          <button type="button" className="button" aria-pressed={mode === 'login'} onClick={() => { setMode('login'); setErr(''); }}>Log in</button>
          <button type="button" className="button" aria-pressed={mode === 'signup'} onClick={() => { setMode('signup'); setErr(''); }}>Sign up</button>
        </div>
        <form onSubmit={submit} className="stack" style={{ marginTop: '1.5rem' }} noValidate>
          {mode === 'signup' && (
            <div className="field"><label htmlFor="name">Full name</label><input id="name" value={f.name} onChange={set('name')} autoComplete="name" required /></div>
          )}
          <div className="field"><label htmlFor="email">Email</label><input id="email" type="email" value={f.email} onChange={set('email')} autoComplete="email" required /></div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="row row--tight">
              <input id="password" type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required style={{ flex: 1 }} />
              <button type="button" className="button button--sm" onClick={() => setShow(!show)} aria-pressed={show}>{show ? 'Hide' : 'Show'}</button>
            </div>
            {mode === 'signup' && <span className="muted hint">At least 8 characters.</span>}
          </div>
          {mode === 'signup' && (
            <div className="field"><label htmlFor="edu">Education level</label>
              <select id="edu" value={f.education} onChange={set('education')}>{EDU.map((x) => <option key={x}>{x}</option>)}</select>
            </div>
          )}
          {err && <p className="error" role="alert">{err}</p>}
          <button className="button button--primary" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
        </form>
      </div>
    </div>
  );
}
