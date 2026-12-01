# Présentation — gestion des véhicules

Texte des slides, identique au support Canva « BB3-01 — Garage Automobile, gestion des véhicules » (exports :
`presentation/BB3-01-presentation.pptx` et `.pdf`). 15 slides, 20 minutes, puis 10 minutes de questions. Contenu exigé
par le sujet (p. 8) : la fonctionnalité expliquée en détail (slides 2 à 9), les tests (slide 11), le déploiement
(slides 4 et 12), le diagramme de la base (slide 8). Les notes d'orateur complètes sont dans le support.

---

## 1. Garage Automobile — Gestion des véhicules (0:30)

Examen blanc — Bloc 3 · boutons « Voir le site » (garage-lipm.onrender.com) et « Ouvrir le dépôt » (bc3bb1-js)

---

## 2. La demande du garage (1:30)

Gérer les véhicules depuis le dashboard existant.

- Lister : plaque, marque, modèle, année, client
- Ajouter un véhicule avec un formulaire
- Modifier, lier ou retirer un client
- Supprimer, avec une confirmation
- Plaque ajoutée au schéma imposé, table clients minimale

---

## 3. Démo (1:30)

[IMAGE : liste et formulaire d'ajout] [IMAGE : modification d'un véhicule]

---

## 4. Architecture (1:30)

[IMAGE : schéma « Ce qui tourne où » de `docs/deploiement.md`]

- Un seul domaine : le front réécrit /api vers l'API Express
- Chaque requête : routes → middlewares → contrôleur → base

---

## 5. Démo — Suppression confirmée (1:00)

[IMAGE : ligne « Supprimer ? Confirmer / Annuler »]

- Confirmation dans la ligne : deux clics
- Focus sur « Annuler » : un Entrée par réflexe ne supprime rien

---

## 6. Validation et erreurs (1:00)

Erreurs de l'API affichées dans le formulaire : 400 données invalides, 409 plaque déjà prise

[IMAGE : erreur « Un véhicule avec cette immatriculation existe déjà »]

---

## 7. Composants de la fonctionnalité (1:45)

- Créés — Front : VehicleManager, VehicleForm, VehicleTable, module api · Back : routes vehicles et clients,
  middlewares requireJson et validateVehicle, utils
- Réutilisés — requireAuth (session), mysql2, styles du dashboard · aucune nouvelle dépendance

Notes : les 5 routes (`GET`, `POST`, `PUT`, `DELETE` sur `/api/vehicles`, `GET /api/clients`).

---

## 8. Schéma de la base de données (1:45)

[IMAGE : ERD de `docs/schema-bdd.md`]

- vehicules : plaque unique, marque, modèle, année, client
- clients : nom, prénom (table minimale)
- CHECK sur l'année, ON DELETE SET NULL
- MySQL 8 en local, MariaDB 11.8 en production

---

## 9. Sécurité — Ce qui est en place (2:00)

- Routes réservées aux utilisateurs connectés
- Données validées, champs inconnus ignorés
- Requêtes paramétrées → pas d'injection
- Écritures en JSON + cookie SameSite=Lax → pas de CSRF
- Cookie Secure en HTTPS, base jointe en TLS

[IMAGE : section « Security » du script de tests]

---

## 10. Limites et risques acceptés (1:15)

- API gratuite en veille après 15 min (réveil ~1 min)
- Sessions en mémoire : perdues à la mise en veille
- Utilisateur de la base avec tous les droits (offre alwaysdata)
- Compte de démonstration public
- Défauts hérités notés, corrigés seulement si le déploiement l'exigeait

---

## 11. Procédure de tests (2:00)

- Script automatisé (bash + curl) : 46 scénarios, 46 réussis
- Chaque scénario renvoie à une exigence du sujet
- Checklist manuelle, visiteur et utilisateur connecté

[IMAGE : sortie du script de tests]

---

## 12. Déploiement (2:00)

Front · Render → API · Render → Base · alwaysdata

Un seul domaine : le front réécrit /api vers l'API — compromis gratuit : l'API se met en veille (réveil ~1 min)

Notes : déploiement manuel (branche, PR, fusion, déploiement) et pièges rencontrés.

---

## 13. Fichiers sources (0:30)

- Dépôt : github.com/GautierDeMo/bc3bb1-js
- Tout ce qui a changé depuis le projet initial : github.com/GautierDeMo/bc3bb1-js/compare/db68b03...main

---

## 14. Bilan (1:30)

Réalisé : gestion complète des véhicules, testée et déployée.

- CRUD des clients, pagination de la liste
- Sessions stockées en base
- En-têtes de sécurité, limitation des connexions
- Tests unitaires et intégration continue

---

## 15. Merci — Questions ? (0:15)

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
