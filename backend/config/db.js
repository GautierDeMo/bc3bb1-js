const mysql = require('mysql2/promise');
require('dotenv').config();

// Configuration équivalente à config.php en PHP
const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'garage_site_js',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // MySQL 8 (caching_sha2_password) : autorise la récupération de la clé publique du serveur sans TLS.
  // À n'activer qu'en local (machine ou réseau Docker), jamais quand la base est jointe par Internet.
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
  // Base jointe par Internet (production) : connexion chiffrée, certificat du serveur vérifié
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
};

// Création du pool de connexions (analogue à PDO avec options par défaut)
const pool = mysql.createPool(dbConfig);

// Fonction de vérification de la connexion
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log(`[Database] Connecté avec succès à MySQL (${dbConfig.host}:${dbConfig.port}/${dbConfig.database})`);
    connection.release();
  } catch (error) {
    console.error('[Database] Erreur de connexion à MySQL :', error.message);
  }
}

testConnection();

module.exports = pool;
