import React from 'react';
import { useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen" role="status" aria-live="polite">
        <div className="spinner"></div>
        <p>Vérification de la session en cours...</p>
      </div>
    );
  }

  // Équivalent à la vérification dans index.php : if (!is_logged_in()) { redirect('login.php'); }
  return user ? <Home /> : <Login />;
}
