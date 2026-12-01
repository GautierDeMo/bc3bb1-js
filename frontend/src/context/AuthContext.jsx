import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Vérification de la session active au chargement de l'application
  const checkAuth = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/me', {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        credentials: 'include', // Envoi automatique du cookie de session
      });

      if (response.ok) {
        const data = await response.json();
        if (data.authenticated && data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error('[AuthContext] Erreur vérification auth :', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  // Fonction de connexion
  const login = async (username, password) => {
    setError(null);
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        const errorMsg = data.message || 'Identifiants invalides, veuillez réessayer.';
        setError(errorMsg);
        return { success: false, error: errorMsg };
      }

      setUser(data.user);
      setError(null);
      return { success: true, user: data.user };
    } catch (err) {
      console.error('[AuthContext] Erreur de connexion :', err);
      const errorMsg = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  // Fonction de déconnexion
  const logout = async () => {
    try {
      await fetch('/api/logout', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
        credentials: 'include',
      });
    } catch (err) {
      console.error('[AuthContext] Erreur lors de la déconnexion :', err);
    } finally {
      setUser(null);
      setError(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        setError,
        login,
        logout,
        checkAuth,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  return context;
}
