-- ============================================================
-- Base de données pour le projet Garage Auto (Version JavaScript)
-- ============================================================

-- Création de la base de données si elle n'existe pas
CREATE DATABASE IF NOT EXISTS garage_site_js
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE garage_site_js;

-- Création de la table des utilisateurs
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(254) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    date_joined DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insertion de l'utilisateur de test par défaut
-- Identifiants : admin / admin123
-- Le hash est compatible bcrypt standard ($2y$, $2a$, $2b$)
INSERT INTO users (username, password, email, is_active)
VALUES ('admin', '$2y$12$SJ49xP1WlTkDv0z7zSDOLuErP2h5T9kk9V0hqfhj6vrbScrkv4qsi', 'admin@example.com', TRUE)
ON DUPLICATE KEY UPDATE username=username;
