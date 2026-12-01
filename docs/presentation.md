# Présentation — gestion des véhicules

Texte des slides (brouillon versionné, à reporter dans le support). 18 slides, 20 minutes, puis 10 minutes de
questions. Contenu exigé par le sujet (p. 8) : la fonctionnalité expliquée en détail (slides 2 à 11), les tests
(slide 12), le déploiement (slides 13 et 14), le diagramme de la base (slide 9).

---

## 1. Garage Automobile — gestion des véhicules

- Ajout d'une fonctionnalité au dashboard d'un garage
- Site en ligne : garage-lipm.onrender.com
- Code source : github.com/GautierDeMo/bc3bb1-js

Notes (0:30) : se présenter, annoncer le plan : la demande, la démo, le fonctionnement, la base, la sécurité, les
tests, le déploiement, le bilan.

---

## 2. La demande du garage

- Lister tous les véhicules : plaque, marque, modèle, année, client
- Ajouter un véhicule avec un formulaire
- Modifier un véhicule : plaque, informations, lien vers un client
- Supprimer un véhicule, avec une confirmation
- Livrables : site déployé, code sur GitHub, présentation

Notes (1:00) : reprendre les mots du sujet. Le sujet a été transformé en 17 exigences fonctionnelles et 7 contraintes,
chacune citée et suivie jusqu'à sa preuve (`docs/exigences.md`).

---

## 3. Périmètre et choix d'interprétation

- Projet existant : React, Express, MySQL, connexion par session
- Plaque d'immatriculation ajoutée au schéma imposé (demandée par le texte, absente du tableau)
- Table `clients` minimale, sans écran de gestion
- « Détails supplémentaires » = champs facultatifs (année, client)
- Gestion réservée aux utilisateurs connectés

Notes (1:15) : chaque choix est écrit avec sa raison dans `docs/exigences.md`. La table `clients` est imposée par la
clé étrangère du schéma ; son CRUD reste une amélioration.

---

## 4. Démo — la liste des véhicules

[IMAGE : dashboard, section « Gestion des véhicules », liste des 10 véhicules]

- Intégrée au dashboard existant, sous la carte d'accueil
- Les plus récents en premier
- « Aucun client » ou « — » quand un champ facultatif est vide

Notes (1:00) : montrer un véhicule sans client et un sans année. Même design que l'existant (variables CSS reprises).

---

## 5. Démo — ajout et modification

[IMAGE : formulaire en mode modification, menu des clients ouvert]
[IMAGE : message d'erreur « Un véhicule avec cette immatriculation existe déjà »]

- Un seul formulaire pour l'ajout et la modification
- Lier ou retirer un client avec un menu déroulant
- Erreurs de l'API affichées dans le formulaire

Notes (1:30) : la plaque est mise en majuscules par l'API. Un doublon est refusé, même en minuscules (collation de la
base insensible à la casse).

---

## 6. Démo — suppression confirmée

[IMAGE : ligne en confirmation « Supprimer ? Confirmer / Annuler »]

- Confirmation dans la ligne : deux clics
- Le focus va sur « Annuler » : un Entrée par réflexe ne supprime rien

Notes (0:45) : répond à « une confirmation sera demandée pour éviter les suppressions accidentelles ».

---

## 7. Comment ça marche

- Front React : une section `VehicleManager`, un formulaire, une liste
- Appels regroupés dans un module `api`
- API Express : routes → middlewares (connexion, JSON, validation) → contrôleur
- Base : requêtes paramétrées, jointure véhicules / clients

Notes (1:15) : la liste est mise à jour avec le véhicule renvoyé par l'API, sans tout recharger. Une session expirée
(401) ramène à la page de connexion.

---

## 8. Les routes de l'API

| Route | Rôle | Réponses |
| --- | --- | --- |
| `GET /api/vehicles` | Liste avec le client | 200, 401 |
| `POST /api/vehicles` | Ajout | 201, 400, 409 |
| `PUT /api/vehicles/:id` | Modification | 200, 400, 404, 409 |
| `DELETE /api/vehicles/:id` | Suppression | 200, 404 |
| `GET /api/clients` | Clients du formulaire | 200, 401 |

Notes (1:15) : 401 = pas connecté ; 409 = conflit (plaque déjà prise) ; 400 = données invalides, toutes les erreurs
renvoyées d'un coup.

---

## 9. Schéma de la base de données

[IMAGE : ERD rendu par GitHub depuis `docs/schema-bdd.md`]

- Diagramme entité-association, notation crow's foot
- Un client possède zéro ou plusieurs véhicules
- Un véhicule appartient à zéro ou un client

Notes (1:30) : c'est un ERD, pas de l'UML. Les tables ajoutées sont en violet. MySQL 8 en local, MariaDB 11.8 en
production.

---

## 10. Intégrité des données

- Plaque unique (`UNIQUE`)
- Année contrôlée en base (`CHECK`) et dans l'API
- Client supprimé : ses véhicules restent, sans client (`ON DELETE SET NULL`)
- Dates de création et de modification tenues par la base

Notes (1:00) : la borne haute de l'année est dans l'API, car une contrainte `CHECK` ne peut pas utiliser la date du
jour. InnoDB applique les clés étrangères.

---

## 11. Sécurité

- Toutes les routes réservées aux utilisateurs connectés
- Données validées, champs inconnus ignorés
- Requêtes paramétrées contre l'injection SQL
- Erreurs internes masquées au client
- Écritures en JSON uniquement, cookie `SameSite=Lax` : contre le CSRF
- Cookie `Secure` en HTTPS, base jointe en TLS vérifié

Notes (1:45) : défense en profondeur, la base contrôle aussi. Le JSON obligatoire force le preflight CORS.

---

## 12. Procédure de tests

[IMAGE : sortie du script de tests automatisé]

- Script automatisé de l'API (bash + curl) : 46 cas, 46 réussis
- Accès, liste, ajout, modification, suppression, contraintes en base, injections
- Checklist manuelle de l'interface, utilisateur connecté et visiteur
- Le script refuse la production et nettoie ses données
- Détail : `docs/procedure-tests.md`

Notes (1:45) : tests en boîte noire, comme un client réel : chaque cas renvoie à une exigence (F/C). Les injections SQL
et XSS sont stockées comme du texte, la table reste intacte. Pas de test 403 : il n'y a ni rôles ni propriétaire.

---

## 13. Déploiement

[IMAGE : schéma « Ce qui tourne où » rendu par GitHub depuis `docs/deploiement.md`]

- Front : Render, site statique
- API : Render, Web Service (Francfort, près de la base)
- Base : alwaysdata, MariaDB 11.8
- Un seul domaine : le front réécrit `/api` vers l'API

Notes (1:30) : un seul domaine évite le cookie tiers bloqué par Safari et supprime le CORS.

---

## 14. Déploiement — choix et pièges

- Déploiement manuel : branche, pull request, fusion, puis déploiement
- `trust proxy` : sans lui, le cookie sécurisé n'est jamais envoyé
- Render bascule en Docker s'il voit un Dockerfile
- Accents cassés à l'import Docker, corrigés dans le script SQL
- Détail : `docs/deploiement.md`

Notes (1:30) : chaque piège a été diagnostiqué avant d'être corrigé. Le build du front est reproductible (mêmes
empreintes en local et sur Render).

---

## 15. Limites et risques acceptés

- API en veille après 15 min sans trafic (offre gratuite)
- Sessions perdues à la mise en veille
- Utilisateur de la base avec tous les droits (offre alwaysdata)
- Compte de démonstration public
- Défauts hérités notés, non corrigés hors besoin

Notes (1:00) : ce sont des choix assumés, documentés avec leur origine.

---

## 16. Code source

- Dépôt : github.com/GautierDeMo/bc3bb1-js
- Tout ce qui a été ajouté : github.com/GautierDeMo/bc3bb1-js/compare/db68b03...main
- Commits découpés par intention

Notes (0:30) : le lien de comparaison part du commit initial, le projet tel que reçu.

---

## 17. Bilan et pistes d'amélioration

- Fonctionnalité complète, en ligne, testée
- CRUD des clients, pagination de la liste
- Sessions stockées en base, en-têtes de sécurité, limitation des connexions
- Tests unitaires et intégration continue

Notes (0:45) : les pistes reprennent les limites et les défauts hérités.

---

## 18. Merci — questions ?

- garage-lipm.onrender.com
- github.com/GautierDeMo/bc3bb1-js

Notes (0:15).

---

## Questions probables

| Question | Réponse courte |
| --- | --- |
| Pourquoi ajouter une colonne au schéma imposé ? | Le texte demande la plaque deux fois, le tableau l'oublie ; c'est l'identifiant métier, donc unique |
| Que se passe-t-il si on supprime un client ? | `ON DELETE SET NULL` : ses véhicules restent, sans client |
| ERD ou UML ? | ERD (Chen, 1976), notation crow's foot ; l'équivalent UML serait un diagramme de classes |
| Requête paramétrée ou préparée ? | Paramétrée : valeurs séparées du SQL (`mysql2` échappe) ; préparée : compilée par le serveur (`execute`) |
| 401 ou 403 ? | 401 : pas authentifié ; 403 : authentifié mais pas autorisé |
| Pourquoi un seul domaine ? | Cookie de session « du site », pas tiers : marche sous Safari, `SameSite=Lax`, pas de CORS |
| Pourquoi ne pas avoir corrigé les défauts hérités ? | Hors du sujet ; notés pour l'oral, corrigés seulement quand le déploiement l'exigeait |
| Pourquoi InnoDB ? | Il applique les clés étrangères et les transactions ; MyISAM les ignore |
| Pourquoi pas de CRUD des clients ? | Hors périmètre ; table minimale imposée par la clé étrangère |
| Comment le CSRF est-il évité ? | Cookie `SameSite=Lax` + écritures en JSON uniquement (preflight CORS) |
| Et si l'API est en veille ? | Première requête lente (offre gratuite Render), sessions perdues |
