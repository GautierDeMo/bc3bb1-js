import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, error, setError } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [btnScale, setBtnScale] = useState(1);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password) {
      setError('Veuillez remplir tous les champs.');
      return;
    }

    // Effet visuel sur le bouton (clin d’œil au script js/main.js du projet PHP)
    setBtnScale(0.98);
    setTimeout(() => setBtnScale(1), 120);

    setIsSubmitting(true);
    await login(username, password);
    setIsSubmitting(false);
  };

  return (
    <div className="auth-body">
      <main className="auth-card" aria-labelledby="main-heading">
        <div className="auth-card-header">
          <span style={{ fontSize: '1.8rem' }} role="img" aria-label="Voiture">🚗</span>
          <div>
            <h1 id="main-heading">Garage Automobile</h1>
            <h2>Connexion</h2>
          </div>
        </div>

        {error && (
          <div className="alert" role="alert" id="auth-alert">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-group">
            <label htmlFor="id_username">Nom d'utilisateur</label>
            <input
              id="id_username"
              name="username"
              type="text"
              required
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isSubmitting}
              placeholder="Ex: admin"
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="id_password">Mot de passe</label>
            <input
              id="id_password"
              name="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isSubmitting}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            id="login-submit-btn"
            disabled={isSubmitting}
            style={{ transform: `scale(${btnScale})` }}
          >
            {isSubmitting ? (
              <>
                <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span>
                <span>Connexion en cours...</span>
              </>
            ) : (
              'Se connecter'
            )}
          </button>
        </form>

        <p style={{ marginTop: '1.25rem', fontSize: '0.82rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
          Identifiants de test par défaut : <code>admin</code> / <code>admin123</code>
        </p>
      </main>
    </div>
  );
}
