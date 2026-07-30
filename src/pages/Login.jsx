import { useState } from 'react';
import AuthBrand from '../components/AuthBrand';
import { useAuth } from '../lib/AuthContext';
import './auth.css';

export default function Login() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn(email, password);
    } catch (err) {
      setError('Correo o clave incorrectos.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <AuthBrand />
        <span className="auth-eyebrow">Polla Liga Betplay</span>
        <h1 className="auth-title">Ingresa a tu cuenta</h1>
        <p className="auth-subtitle">
          Usa el correo y la clave que te asignaron para entrar a tus torneos.
        </p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label className="auth-label" htmlFor="email">Correo</label>
            <input
              id="email"
              type="email"
              className="auth-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="password">Clave</label>
            <input
              id="password"
              type="password"
              className="auth-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <button className="auth-button" type="submit" disabled={loading}>
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>

        <p className="auth-hint">
          ¿Primera vez? Usa la clave temporal que te dieron.
          Te pediremos cambiarla al ingresar.
        </p>
      </div>
    </div>
  );
}
