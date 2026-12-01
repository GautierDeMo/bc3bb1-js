import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar-brand">
        <span className="topbar-logo" role="img" aria-label="Voiture">🚗</span>
        <h1>Garage Automobile</h1>
      </div>
      <nav className="topbar-nav">
        {user && (
          <span className="topbar-user">
            Connecté en tant que <strong>{user.username}</strong>
          </span>
        )}
        <button
          type="button"
          onClick={logout}
          className="btn-link"
          id="logout-button"
          title="Fermer la session"
        >
          <span>Se déconnecter</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
        </button>
      </nav>
    </header>
  );
}
