require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const clientRoutes = require('./routes/clientRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const isProduction = process.env.NODE_ENV === 'production';

// Configuration CORS pour autoriser le frontend React avec les cookies de session
app.use(cors({
  origin: CLIENT_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middlewares pour parser le corps des requêtes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// En production, l'API est derrière le proxy HTTPS de l'hébergeur : on fait confiance au premier proxy
// pour que req.secure reflète le HTTPS d'origine (sinon le cookie "secure" n'est jamais envoyé)
if (isProduction) {
  app.set('trust proxy', 1);
}

// Configuration de la session (équivalent de session_start() en PHP)
app.use(session({
  name: 'garage_auto_session',
  secret: process.env.SESSION_SECRET || 'secret_cle_garage_automobile_2026',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: isProduction, // true si HTTPS en production
    httpOnly: true,       // Protection contre les failles XSS
    // Front et API servis sous le même domaine (proxy /api) : un cookie "lax" suffit et bloque les envois cross-site
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 // 24 heures
  }
}));

// Route de santé (Health check)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Garage Auto Backend API'
  });
});

// Montage des routes d'authentification
app.use('/api', authRoutes);

// Montage des routes de gestion des véhicules et des clients
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/clients', clientRoutes);

// Gestion des routes inexistantes (404)
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route non trouvée' });
});

// Gestionnaire d'erreurs global
app.use((err, req, res, next) => {
  console.error('[Serveur] Erreur non interceptée :', err);
  res.status(500).json({
    success: false,
    message: 'Erreur interne du serveur'
  });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`[Serveur] Backend Garage Auto démarré sur http://localhost:${PORT}`);
  console.log(`[Serveur] Accepte les requêtes depuis : ${CLIENT_URL}`);
});
