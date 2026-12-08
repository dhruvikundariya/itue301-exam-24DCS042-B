import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../api/client.js';

export default function LoginPage() {
  const { customer, login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (customer) return <Navigate to="/my-parcels" replace />;

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (isRegistering) await register(form);
      else await login({ email: form.email, password: form.password });
      navigate(location.state?.from?.pathname || '/my-parcels', { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-intro">
        <span className="eyebrow eyebrow-light">DELIVERY, WITHOUT THE GUESSWORK</span>
        <h1>Your next delivery,<br />right on track.</h1>
        <p>Book a pickup in minutes and follow every parcel from hub to doorstep.</p>
        <div className="intro-stats">
          <div><strong>24/7</strong><span>parcel visibility</span></div>
          <div><strong>1 place</strong><span>for every delivery</span></div>
        </div>
      </section>
      <section className="auth-card">
        <div className="card-heading">
          <span className="eyebrow">{isRegistering ? 'NEW CUSTOMER' : 'WELCOME BACK'}</span>
          <h2>{isRegistering ? 'Create your account' : 'Sign in to SwiftParcel'}</h2>
          <p>{isRegistering ? 'Start booking and tracking deliveries.' : 'Enter your details to continue.'}</p>
        </div>
        <form className="form-stack" onSubmit={handleSubmit}>
          {isRegistering && (
            <>
              <label>Full name<input name="name" autoComplete="name" value={form.name} onChange={updateField} required /></label>
              <label>Phone <span className="optional">(optional)</span><input name="phone" autoComplete="tel" value={form.phone} onChange={updateField} /></label>
            </>
          )}
          <label>Email address<input name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} required /></label>
          <label>Password<input name="password" type="password" autoComplete={isRegistering ? 'new-password' : 'current-password'} minLength="8" value={form.password} onChange={updateField} required /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary button-wide" disabled={busy}>
            {busy ? 'Please wait…' : isRegistering ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="auth-switch">
          {isRegistering ? 'Already have an account?' : 'New to SwiftParcel?'}
          {' '}<button className="text-button link-button" type="button" onClick={() => { setError(''); setIsRegistering((value) => !value); }}>
            {isRegistering ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </section>
    </main>
  );
}
