# Garage Automobile — gestion des véhicules

Dashboard d'un garage (React + Node.js / Express + MySQL), enrichi d'une fonctionnalité de gestion des véhicules :
lister, ajouter, modifier et supprimer des véhicules, et les associer à un client.

## Version en ligne

- **Site** : [https://garage-lipm.onrender.com](https://garage-lipm.onrender.com)
- **API** (santé) : [https://garage-api-u3ah.onrender.com/api/health](https://garage-api-u3ah.onrender.com/api/health)

Identifiants de démonstration : affichés sur la page de connexion.

> L'API est hébergée sur Render (offre gratuite) et se met en veille après environ 15 minutes sans trafic : la première
> requête peut alors prendre près d'une minute. Une mise en veille déconnecte aussi les utilisateurs (sessions en
> mémoire).

## Stack

| Partie | Technologies | Hébergement |
| --- | --- | --- |
| Front | React 18, Vite | Render (Static Site) |
| API | Node.js 24, Express 4, `express-session`, `bcryptjs`, `mysql2` | Render (Web Service) |
| Base de données | MySQL 8.0 en local, MariaDB 11.8 en production | Docker en local, alwaysdata en production |

## Lancer en local

Prérequis : Node.js 24 et Docker.

```bash
npm run install:all
cp backend/.env.example backend/.env   # puis renseigner DB_PASSWORD et SESSION_SECRET
```

**Mode développement** (rechargement automatique) : seule la base tourne dans Docker.

```bash
npm run docker:db       # base MySQL sur le port 3307
npm run dev:backend     # API sur http://localhost:5001
npm run dev:frontend    # front sur http://localhost:5173
```

**Pile complète dans Docker** (proche de la production) :

```bash
npm run docker:up       # front sur http://localhost:8082
```

Le script `database.sql` crée les tables et les données de démonstration au premier démarrage de la base. Pour le
rejouer : `docker compose down -v` (efface la base locale), puis relancer.

## Documentation

- [Exigences du sujet et suivi](docs/exigences.md)
- [Schéma de la base de données](docs/schema-bdd.md)
- [Déploiement](docs/deploiement.md)
- [Procédure de tests](docs/procedure-tests.md) (prérequis : bash, curl, node, docker)
