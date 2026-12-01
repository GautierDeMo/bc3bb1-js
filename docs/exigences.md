# Exigences — Ajout d'une fonctionnalité de gestion des véhicules pour un garage

Source : `BB3-01.pdf` (9 pages), lu en entier le 2026-12-01. Les images du PDF sont des fonds décoratifs, tout le
contenu est dans le texte.

## Contexte

- Projet existant : « Garage Automobile », React 18 (Vite) + Node.js / Express 4 + MySQL 8 (`mysql2`), sessions
  `express-session` + `bcryptjs`, Docker Compose.
- Lancement local : `npm run docker:up` (front `http://localhost:8082`, API `:5001`, MySQL `:3307`), ou
  `npm run install:all` puis `npm run dev:backend` et `npm run dev:frontend` (front `:5173`, proxy `/api`).
- Existant fonctionnel : connexion / déconnexion / `GET /api/me`, page d'accueil après connexion (le « dashboard »).
  Table `users` uniquement. Pas de routeur côté front : `App.jsx` affiche `Home` ou `Login`.
- Commit initial : `db68b03` (projet tel que reçu, avec `.env` ajouté au `.gitignore`), base de « ce qu'on a ajouté ».
- Dépôt : `git@github.com:GautierDeMo/bc3bb1-js.git`.
- Durée de l'épreuve : 4 h. Le périmètre minimal passe d'abord, les extensions éventuelles ensuite.
- Fonctionnalité demandée : lister, ajouter, modifier et supprimer des véhicules depuis le dashboard existant.

## Exigences fonctionnelles

| # | Exigence | Citation du sujet | Statut |
| --- | --- | --- | --- |
| F1 | Afficher la liste complète de tous les véhicules enregistrés | « une liste complète de tous les véhicules enregistrés » (p. 2) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F2 | Afficher la plaque d'immatriculation de chaque véhicule | « le numéro d'identification ( plaque d'immatriculation ) » (p. 2) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F3 | Afficher la marque | « la marque » (p. 2) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F4 | Afficher le modèle | « le modèle » (p. 2) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F5 | Afficher l'année | « l'année » (p. 2) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F6 | Afficher le client, s'il y en a un | « et le client si associé à un client » (p. 2) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F7 | Ajouter un véhicule via un formulaire qui demande toutes les informations nécessaires | « Un formulaire sera fourni pour saisir toutes les informations nécessaires » (p. 3) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F8 | Le véhicule ajouté apparaît dans la liste | « Une fois ajouté, le véhicule apparaîtra dans la liste » (p. 3) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F9 | Modifier un véhicule existant via un formulaire | « apporter des modifications aux informations des véhicules existants » (p. 4) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F10 | Modifier la plaque d'immatriculation | « mettre à jour la plaque d'immatriculation du véhicule » (p. 4) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F11 | Compléter les informations d'un véhicule | « ajouter des détails supplémentaires » (p. 4) — voir choix d'interprétation | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F12 | Lier un véhicule à un client (et pouvoir retirer le lien) | « ou le lier à un client » (p. 4) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F13 | Les modifications apparaissent dans la liste | « les modifications seront reflétées dans la liste des véhicules » (p. 4) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F14 | Supprimer un véhicule de la base | « supprimer de la base de données un véhicule » (p. 5) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F15 | Demander une confirmation avant de supprimer | « Une confirmation sera demandée pour éviter les suppressions accidentelles » (p. 5) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F16 | Le véhicule supprimé disparaît de la liste | « le véhicule ne sera plus visible dans la liste » (p. 5) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |
| F17 | La fonctionnalité est intégrée au dashboard existant | « ajouter une fonctionnalité de gestion des véhicules à son dashboard existant » (p. 1) | fait : testé dans le navigateur (ajout, modification, lien et retrait d'un client, suppression confirmée) et API testée (curl) |

## Contraintes

| # | Contrainte | Citation du sujet | Statut |
| --- | --- | --- | --- |
| C1 | Table `vehicules` conforme au schéma fourni : `id` INT AI PK NOT NULL, `marque` VARCHAR(50) NOT NULL, `modele` VARCHAR(50) NOT NULL, `annee` INT, `client_id` INT FK | Tableau `vehicules` (p. 9) | fait : `database.sql`, script exécuté sans erreur sur une instance MySQL de test |
| C2 | `client_id` est une clé étrangère vers `clients.id`, et peut être vide | « client_id INT(11) FK(clients.id) » (p. 9), « si associé à un client » (p. 2) | fait : `database.sql`, clé étrangère vérifiée (client inexistant refusé, `ON DELETE SET NULL` constaté) |
| C3 | Accès réservé aux utilisateurs connectés, côté API comme côté interface | « son dashboard existant » (p. 1) : le dashboard n'est accessible qu'après connexion | fait : API en 401 sans session (curl) ; côté front, retour à la connexion sur un 401 |
| C4 | Formulaire de modification simple à utiliser | « Le formulaire de modification sera simple à utiliser » (p. 4) | fait : un seul formulaire pour l'ajout et la modification, pré-rempli, validé à l'usage |
| C5 | Suppression en peu d'actions | « en quelques clics » (p. 5) | fait : deux clics (« Supprimer » puis « Confirmer ») dans la ligne |
| C6 | Rester dans la stack existante et suivre son organisation (routes / controllers / middleware, `context` / `pages` / `components`) | Implicite : « ajout de fonctionnalité » (p. 1, 7, 8) | fait : `routes` / `controllers` / `middleware` / `utils` côté API, `api` / `components` côté front |
| C7 | Suivre le design existant (`frontend/src/styles/style.css`) | Implicite : « son dashboard existant » (p. 1) | fait : variables et classes de `style.css` réutilisées, aspect validé dans le navigateur ; défauts corrigés et vérifiés avec Playwright dans Chrome et WebKit : champs qui débordaient de leur colonne (Safari), menu déroulant natif (Safari), tableau trop large |

## Livrables

| # | Livrable | Skill | Où | Statut |
| --- | --- | --- | --- | --- |
| L1 | Site déployé | `exam-deployment` | Render + alwaysdata | fait : front https://garage-lipm.onrender.com, API https://garage-api-u3ah.onrender.com, base alwaysdata ; connexion et liste vérifiées en ligne |
| L2 | Code source du projet sur GitHub | — | `https://github.com/GautierDeMo/bc3bb1-js` (public) | fait : dépôt public, `main` à jour |
| L3 | Présentation | `exam-presentation` | Canva « BB3-01 — Garage Automobile, gestion des véhicules », `presentation/BB3-01-presentation.pptx` et `.pdf` | fait : 15 slides, 20 min, notes d'orateur, liens vérifiés dans le PPTX |
| L4 | Explication détaillée de la fonctionnalité de gestion des véhicules (dans la présentation) | `exam-presentation` (+ `exam-modelling` en appui, voir choix) | | fait : slides 2 à 9 de la présentation |
| L5 | Tests (dans la présentation) | `exam-test-procedure` | `backend/tests/vehicles.api.test.sh`, `docs/procedure-tests.md` | fait : 46/46 tests API réussis en local le 2026-12-01 (base revenue à 10 véhicules) + checklist manuelle ; intégré à la présentation |
| L6 | Déploiement expliqué (dans la présentation) | `exam-deployment` | `docs/deploiement.md` | fait : `docs/deploiement.md` et section « Version en ligne » du `README.md` ; intégré à la présentation |
| L7 | Diagramme de la base de données, format au choix (dans la présentation) | `exam-db-schema` | `docs/schema-bdd.md` | fait : diagramme conforme au SQL réel (comparé colonne par colonne) ; intégré à la présentation |

La présentation doit contenir : l'explication détaillée de la nouvelle fonctionnalité, les tests, le déploiement et un
diagramme de la base de données (p. 8). On y ajoute le lien vers le site déployé et le lien vers le dépôt GitHub, puisque
ce sont les deux autres livrables.

## Choix d'interprétation

| Passage du sujet | Choix retenu | Raison |
| --- | --- | --- |
| Le schéma p. 9 n'a pas de colonne pour la plaque, alors que les p. 2 et 4 la demandent | Ajouter une colonne `immatriculation` (VARCHAR, NOT NULL, UNIQUE) | Le texte la demande deux fois. C'est l'identifiant métier du véhicule, donc elle doit être unique. |
| `FK(clients.id)` alors que la table `clients` n'existe pas dans le projet | Créer une table `clients` minimale avec quelques clients de démonstration, sans CRUD des clients | La clé étrangère en a besoin et le formulaire doit proposer des clients. Le sujet ne demande que la gestion des véhicules. Validé. Le CRUD des clients reste une extension, à faire seulement s'il reste du temps. |
| « ajouter des détails supplémentaires » (p. 4) | Compléter les champs facultatifs du schéma (`annee`, `client_id`), sans ajouter de colonne libre | On reste au plus près du schéma fourni. C'est un exemple (« Par exemple »), pas une liste de champs. Validé. |
| Colonnes absentes du schéma p. 9 | Ajouter `created_at` / `updated_at` à `vehicules`, et une contrainte `CHECK (annee >= 1886)` ; `client_id` en `ON DELETE SET NULL` | Traçabilité des ajouts et modifications ; défense en profondeur sur l'année ; aucun véhicule perdu si un client est supprimé. Détail dans `docs/schema-bdd.md`. |
| `INT(11)` dans le schéma | Écrire `INT` | En MySQL 8, la largeur d'affichage des entiers est dépréciée et n'a aucun effet sur la valeur stockée. |
| Qui gère les véhicules ? | Tout utilisateur connecté (le personnel du garage), sans système de rôles | Le projet n'a pas de rôles et le sujet parle du « garage » comme d'un seul acteur. |
| « liste complète » (p. 2) | Afficher tous les véhicules, sans pagination | Le texte parle de liste complète. La pagination reste une amélioration possible. |
| Modélisation et choix des composants | Pas exigés par ce sujet. Le diagramme de la fonctionnalité (`exam-modelling`) est mis de côté pour l'instant ; il pourra appuyer L4 s'il reste du temps | La p. 8 ne liste que la fonctionnalité, les tests, le déploiement et le diagramme BDD. |

## Oral

20 min de présentation avec support visuel, puis 10 min de questions.

## Failles et défauts hérités

À noter pour l'oral. Ils ne sont pas corrigés, sauf consigne contraire ou besoin direct d'un livrable.

### Traités pendant le déploiement (branche `deploy`)

- `backend/server.js` : pas de `app.set('trust proxy', 1)`. Derrière le proxy HTTPS d'un hébergeur, le cookie
  `secure` n'était jamais envoyé. **Corrigé** : `trust proxy` en production (vérifié en simulant le proxy :
  `Set-Cookie … Secure; SameSite=Lax`).
- `frontend/src/context/AuthContext.jsx` : URL `/api` relatives. **Traité sans changer le code** : le site statique
  Render réécrit `/api/*` vers l'API, front et API partagent un seul domaine (comme nginx en local).
- `backend/server.js` : cookie `sameSite: 'none'` en production. **Corrigé** : `sameSite: 'lax'` partout, possible
  grâce au domaine unique ; les envois cross-site ne portent plus le cookie.
- `docker-compose.yml` : backend en `NODE_ENV=production` alors que la pile locale est servie en HTTP (login 200 sans
  `Set-Cookie`, constaté le 2026-12-01). **Corrigé** : `NODE_ENV=development` dans le compose.

### Risques acceptés pour la mise en ligne

- Compte `admin` / `admin123` conservé en production et affiché sur la page de connexion : pratique pour la démo,
  mais n'importe qui peut modifier les données du site public. Données restaurables en réimportant le script.
- Utilisateur MySQL de l'API (`heimr_garage_user`) avec tous les droits sur la base (`ALL PRIVILEGES … WITH GRANT
  OPTION`) : alwaysdata ne propose que « full access », « read-only » ou « no access ». Si son mot de passe fuitait,
  on pourrait aussi supprimer les tables.
- Accès distant à MariaDB ouvert à toutes les IP : l'API Render (offre gratuite) n'a pas d'IP fixe. Protégé par un mot
  de passe long et aléatoire ; connexion chiffrée en TLS avec certificat vérifié (`DB_SSL=true`).
- Sessions en mémoire (`MemoryStore`) : perdues à chaque mise en veille (environ 15 min sans trafic, offre gratuite
  Render) ou redéploiement de l'API ; il faut alors se reconnecter.

### À signaler à l'oral uniquement

- `database.sql` exécuté par l'image Docker MySQL : le client d'initialisation lit le script en `latin1`, les accents
  des données de démo étaient encodés deux fois (« Série » → « SÃ©rie »). Corrigé par `SET NAMES utf8mb4;` en tête du
  script.
- MySQL 8 (`caching_sha2_password`) + `mysql2` récent : après chaque redémarrage de la base, la première connexion
  sans TLS échouait (`PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED`, login en 500). Corrigé en local seulement, par la variable
  `DB_ALLOW_PUBLIC_KEY_RETRIEVAL` (désactivée par défaut, donc en production).
- `.gitignore` : `.env` n'était pas ignoré dans le projet reçu. Corrigé dans le commit initial `db68b03`, avant le
  premier push, pour ne pas faire fuiter `backend/.env`.
- `docker-compose.yml` : mots de passe MySQL (root et utilisateur) et `SESSION_SECRET` écrits en dur, versionnés.
- `backend/server.js` : secret de session de repli en dur (`process.env.SESSION_SECRET || '…'`). L'API démarre avec un
  secret connu si la variable manque.
- `backend/config/db.js` : repli sur l'utilisateur `root` avec un mot de passe vide.
- `database.sql` + `frontend/src/pages/Login.jsx` : compte `admin` / `admin123` créé par défaut et affiché sur la
  page de connexion.
- `backend/controllers/authController.js` : pas de limitation des tentatives sur `/api/login` (force brute possible),
  et pas de `req.session.regenerate()` après la connexion (fixation de session).
- `backend/controllers/authController.js` (logout) : efface le cookie `connect.sid` alors que le cookie s'appelle
  `garage_auto_session`. Le cookie reste dans le navigateur après la déconnexion (la session côté serveur est bien
  détruite).
- `backend/server.js` : pas d'en-têtes de sécurité (pas de `helmet`).
- `backend/Dockerfile`, `frontend/Dockerfile` : image `node:20`, dont le support a pris fin en avril 2026. Render est
  configuré en Node 24, la version des tests locaux.
- `backend/server.js` : sessions stockées en mémoire (`MemoryStore`, store par défaut). Elles sont perdues à chaque
  redémarrage et ce store n'est pas prévu pour la production.
- `frontend/src/pages/Home.jsx` : e-mail de repli `admin@example.com` écrit en dur dans l'affichage.
- Aucun test dans le projet.
