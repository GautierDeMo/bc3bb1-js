# Déploiement

## Ce qui tourne où

| Partie | Hébergeur | URL |
| --- | --- | --- |
| Front (`frontend/`) | Render, Static Site | [https://garage-lipm.onrender.com](https://garage-lipm.onrender.com) |
| API (`backend/`) | Render, Web Service (Free, Frankfurt) | [https://garage-api-u3ah.onrender.com](https://garage-api-u3ah.onrender.com) |
| Base de données | alwaysdata, MariaDB 11.8 | `mysql-heimr.alwaysdata.net`, base `heimr_garage` |

Le front et l'API sont servis **sous un seul domaine** : le site statique Render réécrit `/api/*` vers l'API (comme
nginx dans la pile Docker locale). Le navigateur ne fait donc aucune requête cross-origin, et le cookie de session reste
un cookie du site (`Secure`, `SameSite=Lax`).

```mermaid
flowchart LR
    B[Navigateur] -->|"/ (fichiers statiques)"| F[Render Static Site<br/>garage-lipm.onrender.com]
    B -->|"/api/*"| F
    F -->|"réécriture /api/*"| A[Render Web Service<br/>garage-api-u3ah.onrender.com]
    A -->|"TLS, certificat vérifié"| D[(alwaysdata<br/>MariaDB 11.8)]
```

## Commandes de build et de démarrage

| Partie | Root Directory | Build | Démarrage / publication |
| --- | --- | --- | --- |
| API | `backend` | `npm ci` | `npm start` (`node server.js`) |
| Front | `frontend` | `npm ci && npm run build` | dossier publié : `dist` |

Options Render communes : Auto-Deploy **Off**, Build Filters sur le dossier de chaque partie (`backend/**`,
`frontend/**`). API : Health Check Path `/api/health`.

## Variables d'environnement

Noms et rôles uniquement : les valeurs de production ne sont que dans l'interface Render.

### API (lues au démarrage)

| Variable | Rôle |
| --- | --- |
| `NODE_ENV` | `production` : active `trust proxy` et le cookie de session `secure` |
| `NODE_VERSION` | Version de Node utilisée par Render (24) |
| `PORT` | Fourni par Render, ne pas définir |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Connexion à MariaDB (noms préfixés par le compte alwaysdata) |
| `DB_SSL` | `true` : connexion chiffrée en TLS, certificat du serveur vérifié |
| `SESSION_SECRET` | Signature des cookies de session (valeur aléatoire générée) |
| `CLIENT_URL` | URL du front, origine autorisée par CORS |

`DB_ALLOW_PUBLIC_KEY_RETRIEVAL` est réservée au MySQL 8 local : ne pas la définir en production.

### Front (écrites au build)

| Variable | Rôle |
| --- | --- |
| `NODE_VERSION` | Version de Node utilisée pour le build (24) |
| `VITE_API_URL` | **Non définie** : le front appelle `/api` sur son propre domaine. La définir ferait appeler l'API en direct, et le cookie de session deviendrait un cookie tiers. |

### Réécriture du site statique (onglet Redirects/Rewrites)

| Source | Destination | Action |
| --- | --- | --- |
| `/api/*` | `https://garage-api-u3ah.onrender.com/api/*` | Rewrite |

## Redéployer

### Code (Render, API et front)

1. Travailler sur une branche, ouvrir une pull request, la relire.
2. Fusionner dans `main`.
3. Sur chaque service Render touché par la fusion : **Manual Deploy → Deploy latest commit**.
4. Vérifier : `/api/health` répond, connexion et liste des véhicules sur le site.

Une variable d'environnement modifiée sur Render demande un redéploiement du service (pour le front : un nouveau build).

### Base de données (alwaysdata)

Le script `database.sql` s'importe tel quel, **sauf** ses lignes `CREATE DATABASE` et `USE` : chez alwaysdata, la base
existe déjà sous un nom préfixé et l'utilisateur n'a pas le droit d'en créer une.

```bash
sed -e '/^CREATE DATABASE/,/;$/d' -e '/^USE /d' database.sql > database.alwaysdata.sql
```

Importer ensuite `database.alwaysdata.sql` dans `heimr_garage` (phpMyAdmin d'alwaysdata, ou un client MySQL 8). Un
client `mysql` 9.x ne convient pas : il ne gère plus `mysql_native_password`, la méthode d'authentification de MariaDB.
Ce fichier n'est pas versionné.

## Limites connues

| Limite | Origine |
| --- | --- |
| L'API se met en veille après environ 15 minutes sans trafic ; la première requête prend alors près d'une minute | Render, offre gratuite (Web Service) |
| Les sessions sont en mémoire : une mise en veille ou un redéploiement de l'API déconnecte tout le monde | Choix du projet (`MemoryStore`), aggravé par la veille Render |
| L'utilisateur MySQL de l'API a tous les droits sur la base (`ALL PRIVILEGES`) | alwaysdata : seuls « full access », « read-only » et « no access » sont proposés |
| L'accès distant à MariaDB est ouvert à toutes les IP, protégé par un mot de passe long et aléatoire et par TLS | alwaysdata + Render : l'API gratuite n'a pas d'IP fixe |
| Quota de stockage d'environ 100 Mo | alwaysdata, offre gratuite |
| Compte de démonstration `admin` conservé et affiché sur la page de connexion : n'importe qui peut modifier les données | Choix du projet (démo), données restaurables en réimportant le script |

## Pièges rencontrés

- **Render bascule le service en Docker** si le Root Directory contient un `Dockerfile` (c'est le cas de `backend/`) :
  les champs Build Command et Start Command disparaissent. Remettre Language sur **Node**.
- **Cookie de session jamais envoyé** derrière le proxy HTTPS de Render sans `app.set('trust proxy', 1)` : Express croit
  la requête en HTTP et refuse d'envoyer un cookie `secure`.
