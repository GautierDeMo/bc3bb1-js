import React from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import VehicleManager from '../components/VehicleManager';

export default function Home() {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <main className="container" id="main-content">
        <section className="welcome-card">
          <div className="welcome-header">
            <h2>
              Bienvenue, <span>{user?.username}</span> ! Vous êtes connecté.
            </h2>
            <p className="welcome-subtitle">
              Cette page sert d'exemple pour l'authentification (équivalent à <code>index.php</code>).
            </p>
          </div>

          <div className="info-grid">
            <div className="info-tile">
              <div className="info-tile-label">Identifiant (ID)</div>
              <div className="info-tile-value">#{user?.id ?? 'N/A'}</div>
            </div>

            <div className="info-tile">
              <div className="info-tile-label">Nom d'utilisateur</div>
              <div className="info-tile-value">{user?.username}</div>
            </div>

            <div className="info-tile">
              <div className="info-tile-label">Adresse e-mail</div>
              <div className="info-tile-value">{user?.email || 'admin@example.com'}</div>
            </div>

            <div className="info-tile">
              <div className="info-tile-label">Statut de la session</div>
              <div className="info-tile-value">
                <span className="badge">Active (HTTP-only)</span>
              </div>
            </div>
          </div>
        </section>

        <VehicleManager />

        <section className="tech-stack-footer">
          <h3>Architecture Technique du Projet (JavaScript Full-Stack)</h3>
          <p>
            Cette version remplace la pile PHP native par une stack moderne JavaScript complète :
          </p>
          <div className="tech-tags">
            <span className="tech-tag">⚛️ React 18 (Vite)</span>
            <span className="tech-tag">🟢 Node.js & Express</span>
            <span className="tech-tag">🐬 MySQL 8.0 (mysql2)</span>
            <span className="tech-tag">🔒 Sessions & Bcrypt</span>
            <span className="tech-tag">🐳 Docker & Docker Compose</span>
          </div>
        </section>
      </main>
    </>
  );
}
