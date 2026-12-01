# Schéma de la base de données

Diagramme entité-association (ERD), notation crow's foot. Les tables **en violet** sont ajoutées par la fonctionnalité
de gestion des véhicules. La table existante `users` n'est reliée à aucune des deux et n'est pas représentée.

```mermaid
erDiagram
    clients |o--o{ vehicules : "possède"

    clients {
        INT id PK "AUTO_INCREMENT"
        VARCHAR(100) nom "NOT NULL"
        VARCHAR(100) prenom "NOT NULL"
    }

    vehicules {
        INT id PK "AUTO_INCREMENT"
        VARCHAR(20) immatriculation UK "NOT NULL"
        VARCHAR(50) marque "NOT NULL"
        VARCHAR(50) modele "NOT NULL"
        INT annee "NULL, CHECK annee >= 1886"
        INT client_id FK "NULL, ON DELETE SET NULL"
        DATETIME created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        DATETIME updated_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE"
    }

    clients:::added
    vehicules:::added
    classDef added fill:#7c3aed,color:#fff
```

Un client possède zéro, un ou plusieurs véhicules. Un véhicule appartient à zéro ou un client.

## Justification des contraintes

- `vehicules` : nom de table, colonnes `id`, `marque`, `modele`, `annee`, `client_id` et leurs types : demandés par le
  sujet (p. 9). `INT(11)` est écrit `INT`, car la largeur d'affichage est dépréciée en MySQL 8 et ne change rien au
  stockage.
- `immatriculation` `NOT NULL` + `UNIQUE` : demandée par le texte du sujet (p. 2 et 4) mais absente du schéma fourni.
  C'est l'identifiant métier du véhicule : deux véhicules ne peuvent pas avoir la même plaque. `VARCHAR(20)` couvre le
  format actuel (`AA-123-AA`), les anciens formats et les plaques étrangères.
- `annee` nullable + `CHECK (annee >= 1886)` : l'année est facultative dans le sujet. La contrainte refuse une année
  antérieure à la première automobile, même si l'API laissait passer l'erreur. La borne haute est vérifiée dans l'API,
  car une fonction comme `CURDATE()` est interdite dans un `CHECK`.
- `client_id` nullable : un véhicule n'est pas forcément associé à un client (« le client si associé à un client »,
  p. 2).
- `ON DELETE SET NULL` : si un client est supprimé, ses véhicules restent enregistrés, simplement sans client. Aucun
  véhicule n'est perdu par effet de bord.
- `created_at` / `updated_at` : traçabilité des ajouts et des modifications, sur le modèle de `users.date_joined`.
  `updated_at` est mis à jour automatiquement par la base à chaque modification.
- `clients` (`nom`, `prenom`, `NOT NULL`) : table minimale, nécessaire à la clé étrangère imposée par le sujet. Elle
  contient juste de quoi afficher et choisir un client. Elle est remplie avec des clients de démonstration, sans écran
  de gestion.

## Moteurs

MySQL 8.0 en local (Docker), moteur de production à confirmer au déploiement. Stockage InnoDB, `utf8mb4` /
`utf8mb4_unicode_ci`, comme la table `users`.
