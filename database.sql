-- ============================================================
-- Base de données pour le projet Garage Auto (Version JavaScript)
-- ============================================================

-- Encodage de la connexion : sans cette ligne, l'initialisation Docker lit le script en latin1
-- et les caractères accentués sont encodés deux fois (« Série » devient « SÃ©rie »)
SET NAMES utf8mb4;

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

-- Création de la table des clients
CREATE TABLE IF NOT EXISTS clients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Création de la table des vehicules
CREATE TABLE IF NOT EXISTS vehicules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    immatriculation VARCHAR(20) NOT NULL UNIQUE,
    marque VARCHAR(50) NOT NULL,
    modele VARCHAR(50) NOT NULL,
    annee INT NULL,
    client_id INT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,

    CONSTRAINT fk_vehicules_client_id
      FOREIGN KEY (client_id)
      REFERENCES clients(id)
      ON DELETE SET NULL,
    CONSTRAINT chk_vehicules_annee
      CHECK (annee >= 1886)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Insertion de l'utilisateur de test par défaut
-- Identifiants : admin / admin123
-- Le hash est compatible bcrypt standard ($2y$, $2a$, $2b$)
INSERT INTO users (username, password, email, is_active)
VALUES ('admin', '$2y$12$SJ49xP1WlTkDv0z7zSDOLuErP2h5T9kk9V0hqfhj6vrbScrkv4qsi', 'admin@example.com', TRUE)
ON DUPLICATE KEY UPDATE username=username;

-- Insertion des clients de démonstration
-- Identifiants fixés pour que les véhicules puissent les référencer
INSERT INTO clients (id, nom, prenom)
VALUES
    (1, 'Durand', 'Sophie'),
    (2, 'Martin', 'Lucas'),
    (3, 'Bernard', 'Camille'),
    (4, 'Petit', 'Thomas'),
    (5, 'Moreau', 'Julie')
ON DUPLICATE KEY UPDATE id=id;

-- Insertion des véhicules de démonstration
-- Deux véhicules sans client et un sans année, pour tester l'affichage des champs facultatifs
INSERT INTO vehicules (immatriculation, marque, modele, annee, client_id)
VALUES
    ('AB-123-CD', 'Renault', 'Clio', 2019, 1),
    ('EF-456-GH', 'Peugeot', '208', 2021, 1),
    ('IJ-789-KL', 'Citroën', 'C3', 2017, 2),
    ('MN-012-OP', 'Volkswagen', 'Golf', 2015, 3),
    ('QR-345-ST', 'Toyota', 'Yaris', 2022, 4),
    ('UV-678-WX', 'Dacia', 'Sandero', 2020, 5),
    ('YZ-901-AB', 'Ford', 'Fiesta', 2014, 5),
    ('CD-234-EF', 'Tesla', 'Model 3', 2023, NULL),
    ('GH-567-IJ', 'Fiat', '500', NULL, 2),
    ('KL-890-MN', 'BMW', 'Série 1', 2018, NULL)
ON DUPLICATE KEY UPDATE immatriculation=immatriculation;
