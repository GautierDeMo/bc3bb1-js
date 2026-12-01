# Procédure de tests

Deux volets complémentaires :

- un **script automatisé** ([`backend/tests/vehicles.api.test.sh`](../backend/tests/vehicles.api.test.sh)) qui appelle
  la vraie API HTTP de l'extérieur (boîte noire), et vérifie certaines contraintes directement dans la base ;
- une **checklist manuelle** de l'interface, pour ce qu'un script d'API ne voit pas (confirmation de suppression,
  formulaire pré-rempli, affichage).

## Lancer le script

Prérequis : `bash`, `curl`, `node` (lecture du JSON) et `docker` (vérifications en base, conteneur `bc3bb1_js_db`).
La base locale doit tourner (`npm run docker:db`) ainsi que l'API (`npm run dev:backend`).

```bash
TEST_PASSWORD=<mot de passe du compte de démonstration> backend/tests/vehicles.api.test.sh
```

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `API_URL` | URL de l'API testée | `http://localhost:5001` |
| `TEST_USERNAME` | Compte de démonstration | `admin` |
| `TEST_PASSWORD` | Son mot de passe (affiché sur la page de connexion), jamais écrit dans le script | — (obligatoire) |
| `DB_CONTAINER` | Conteneur de la base locale | `bc3bb1_js_db` |

Garde-fous :

- le script **refuse toute API qui n'est pas locale** (`localhost`, `127.0.0.1`) : il crée et supprime des données. La
  production est vérifiée avec la checklist manuelle ;
- il **nettoie tout ce qu'il crée**, même en cas d'échec (`trap … EXIT`) : la base revient à ses 10 véhicules et 5
  clients de démonstration ;
- il sort avec un code non nul si un test échoue.

Choix d'interprétation repris de `docs/exigences.md` : tout utilisateur connecté gère les véhicules, sans rôles ni
propriétaire. Il n'y a donc pas de test « autre utilisateur » (403) : le refus porte sur l'utilisateur **non connecté**.

## Scénarios automatisés

| # | Scénario | Résultat attendu | Exigence |
| --- | --- | --- | --- |
| 1 | Lister les véhicules sans session | 401 | C3 |
| 2 | Lister les clients sans session | 401 | C3 |
| 3 | Ajouter sans session | 401 | C3 |
| 4 | Modifier sans session | 401 | C3 |
| 5 | Supprimer sans session | 401 | C3 |
| 6 | Connexion avec un mauvais mot de passe | 401 | C3 |
| 7 | Connexion avec le compte de démonstration | 200 | C3 |
| 8 | Lister les véhicules | 200 | F1 |
| 9 | Chaque véhicule a plaque, marque, modèle, année, client | champs présents | F2-F6 |
| 10 | Un véhicule sans client est listé | `client` à `null` | F6 |
| 11 | Lister les clients (menu du formulaire) | 200 | F7, F12 |
| 12 | Ajouter un véhicule complet | 201 | F7 |
| 13 | Plaque envoyée en minuscules avec espaces | enregistrée nettoyée, en majuscules | F7, C1 |
| 14 | Année envoyée en texte | convertie en nombre | F7 |
| 15 | Client choisi à l'ajout | client lié | F7, F12 |
| 16 | Champ `id` inattendu dans le corps | ignoré | sécurité (assignation de masse) |
| 17 | Le véhicule ajouté est dans la liste | présent | F8 |
| 18 | Ajouter sans les champs facultatifs | 201 | F7 |
| 19 | Année non renseignée | `null` | F11 |
| 20 | Client non renseigné | `null` | F6 |
| 21 | Plaque déjà utilisée (autre casse) | 409 | C1 |
| 22 | Champs obligatoires vides | 400 | F7 |
| 23 | Année avant 1886 | 400 | C1 |
| 24 | Année après l'an prochain | 400 | C1 |
| 25 | Client inexistant | 400 | C2 |
| 26 | Corps de formulaire au lieu de JSON | 415 | sécurité (CSRF) |
| 27 | Modifier plaque et année, retirer le client | 200 | F9, F10, F12 |
| 28 | Nouvelle plaque renvoyée | plaque modifiée | F10 |
| 29 | Client retiré | `null` | F12 |
| 30 | La modification est dans la liste | nouvelle plaque présente, ancienne absente | F13 |
| 31 | Lier le véhicule à un client | 200 | F12 |
| 32 | Client lié | `client.id` renvoyé | F12 |
| 33 | Modifier vers une plaque déjà utilisée | 409 | C1 |
| 34 | Modifier avec des données invalides | 400 | F9 |
| 35 | Modifier un véhicule inexistant | 404 | F9 |
| 36 | Modifier avec un identifiant invalide | 400 | F9 |
| 37 | Supprimer un véhicule | 200 | F14 |
| 38 | Le véhicule supprimé n'est plus listé | absent | F16 |
| 39 | Le supprimer une seconde fois | 404 | F14 |
| 40 | Supprimer avec un identifiant invalide | 400 | F14 |
| 41 | `INSERT` direct en base avec l'année 1800 | refusé par `chk_vehicules_annee` | C1 |
| 42 | Supprimer en base un client lié à un véhicule | véhicule conservé, `client_id` à `NULL` | C2 |
| 43 | Ajouter avec une charge SQL (`x'); DROP TABLE vehicules; --`) et XSS (`<script>…`) | 201 | sécurité |
| 44 | Charge SQL relue | texte identique, sans effet | sécurité (injection SQL) |
| 45 | Charge XSS relue | texte identique | sécurité (XSS) |
| 46 | La table `vehicules` existe toujours | oui | sécurité (injection SQL) |

## Checklist manuelle (interface)

À dérouler en local (`http://localhost:5173`) et sur le site en ligne. En ligne, supprimer à la fin tout véhicule
ajouté pour le test.

### Visiteur non connecté

- [ ] Ouvrir le site : la page de connexion s'affiche, sans section véhicules (C3)
- [ ] Se connecter avec un mauvais mot de passe : message d'erreur, toujours sur la page de connexion (C3)

### Utilisateur connecté (personnel du garage)

- [ ] Après connexion, la section « Gestion des véhicules » apparaît dans le dashboard, sous la carte de bienvenue (F17)
- [ ] Le compteur indique le nombre de véhicules (10 avec les données de démonstration) (F1)
- [ ] Chaque ligne montre plaque, marque, modèle, année et client ; « — » sans année, « Aucun client » sans client (F2-F6)
- [ ] Formulaire vide : le navigateur bloque l'envoi sur les champs obligatoires (F7)
- [ ] Ajouter un véhicule : message de succès, le véhicule apparaît **en haut** de la liste, le formulaire se vide (F7, F8)
- [ ] Ajouter une plaque déjà utilisée : l'erreur s'affiche dans le formulaire, rien n'est ajouté (C1)
- [ ] « Modifier » : le formulaire passe en mode modification, pré-rempli, titre « Modifier le véhicule … », curseur dans
  le premier champ (F9, C4)
- [ ] « Annuler » en modification : le formulaire redevient vide, en mode ajout (C4)
- [ ] Changer le client dans le menu, puis choisir « Aucun client » : la ligne suit à chaque enregistrement (F12, F13)
- [ ] Modifier la plaque : message de succès, la ligne est mise à jour sans recharger la page (F10, F13)
- [ ] « Supprimer » : la ligne affiche « Supprimer ? Confirmer / Annuler », le focus est sur « Annuler » (F15)
- [ ] « Annuler » : la ligne reste en place (F15)
- [ ] « Confirmer » : la ligne disparaît, message de succès ; deux clics au total (F14, F16, C5)
- [ ] Un véhicule nommé `<script>alert(1)</script>` s'affiche comme du texte, aucune alerte ne s'ouvre (sécurité)
- [ ] Session expirée (supprimer le cookie `garage_auto_session` dans les outils du navigateur, puis une action) :
  retour à la page de connexion (C3)
- [ ] L'aspect reprend celui du dashboard : cartes, couleurs, boutons, alertes (C7)

## Dernière exécution

2026-12-01, API locale (Node 24) sur MySQL 8.0 (Docker) : **46/46 tests réussis**, code de sortie 0. Après
l'exécution, la base contient toujours ses 10 véhicules et 5 clients de démonstration. Le garde-fou a été vérifié : le
script refuse l'URL de production (code de sortie 2).
