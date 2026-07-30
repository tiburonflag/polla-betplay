import { useState } from 'react';
import AuthBrand from '../components/AuthBrand';
import { useAuth } from '../lib/AuthContext';
import './auth.css';

export default function ChangePassword() {
  const { completePasswordChange, signOut } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('La clave debe tener mínimo 8 caracteres.');
      return;
    }
    if (password !== confirm) {
      setError('Las claves no coinciden.');
      return;
    }

    setLoading(true);
    try {
      await completePasswordChange(password);
    } catch (err) {
      setError('No se pudo actualizar la clave. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <AuthBrand />
        <span className="auth-eyebrow">Último paso</span>
        <h1 className="auth-title">Crea tu clave definitiva</h1>
        <p className="auth-subtitle">
          Por seguridad debes cambiar la clave temporal antes de continuar.
        </p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label className="auth-label" htmlFor="new-password">Nueva clave</label>
            <input
              id="new-password"
              type="password"
              className="auth-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="confirm-password">Confirma la clave</label>
            <input
              id="confirm-password"
              type="password"
              className="auth-input"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          <button className="auth-button" type="submit" disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar y continuar'}
          </button>
        </form>

        <p className="auth-hint">
          <a href="#" onClick={(e) => { e.preventDefault(); signOut(); }} style={{ color: '#8b95a8' }}>
            Cerrar sesión
          </a>
        </p>
      </div>
    </div>
  );
}
