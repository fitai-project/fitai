# FitAI — Anwar EL OUARDINI

FitAI est une plateforme de réservation qui connecte des **pratiquants** (athlètes/clients), des **coachs** et des **salles** (gyms). Ce README documente les parties de l'application que j'ai développées : l'authentification, les tableaux de bord par rôle, les réservations coach, les favoris, la page de profil et la recherche de coachs — ainsi que la marche à suivre pour lancer le projet en local.

## Stack technique

| Couche          | Technologies                                                          |
| --------------- | --------------------------------------------------------------------- |
| Frontend        | React 19, Vite, React Router 7, icônes Lucide                         |
| Backend         | Node.js, Express 5, Passport (local + Google OAuth2), express-session |
| Base de données | PostgreSQL                                                            |
| Fichiers        | Multer (avatars, photos de salles, certifications des coachs)         |

Le frontend (`/`) et le backend (`/api`) sont deux applications distinctes lancées en parallèle, le frontend communique avec l'API via `http://localhost:5001/api` en utilisant des cookies de session (`credentials: "include"`).

## Lancer le projet en local

### Prérequis

- Node.js 18+
- PostgreSQL installé et lancé en local (`brew services start postgresql`, `sudo pg_ctlcluster <version> main start`, etc.)
- Un client OAuth 2.0 Google (Client ID + Secret) si vous voulez activer la connexion Google — voir [le guide Google](https://developers.google.com/identity/protocols/oauth2)

### 1. Base de données

Créez la base et chargez le schéma (schéma seul, sans données — voir [`backup_file.sql`](backup_file.sql)) :

```bash
createdb fitai
psql -d fitai -f backup_file.sql
```

### 2. Backend (`/api`)

```bash
cd api
npm install
```

Créez le fichier `api/.env` :

```dotenv
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fitai

SESSION_SECRET=une_longue_chaine_aleatoire
PORT=5000

GOOGLE_CALLBACK_URL=http://localhost:5001/api/auth/google/callback
GOOGLE_CLIENT_ID=votre_google_client_id
GOOGLE_SECRET_CLIENT=votre_google_client_secret
```

Lancez le serveur :

```bash
node server.js
```

L'API écoute sur `http://localhost:5001`, sert les fichiers uploadés depuis `/uploads`, et attend que le frontend tourne sur `http://localhost:5173` (configuré en dur dans le CORS de `server.js`).

### 3. Frontend (racine du projet)

```bash
npm install
npm run dev
```

L'application s'ouvre sur `http://localhost:5173`. Autres scripts disponibles : `npm run build` (build de production), `npm run preview` (prévisualiser le build), `npm run lint`.

### 4. Tester l'application

- Inscrivez-vous en tant que pratiquant, coach ou salle sur `/signup`, ou utilisez « Se connecter avec Google » sur `/login`.
- Complétez le formulaire d'onboarding correspondant à votre rôle, puis arrivez sur `/dashboard`.
- En tant que pratiquant : parcourez `/coaches` et `/gyms`, ajoutez des favoris, et réservez une séance.
- En tant que coach : gérez les réservations entrantes sur `/my-bookings`.
- Tout le monde : modifiez vos informations à tout moment sur `/profile`.

## Ma contribution

### 1. Authentification

Deux parcours d'inscription convergent vers le même onboarding basé sur le rôle :

- **Email/mot de passe** — `Signup.jsx` → `SelectRole.jsx` → formulaire de complétion spécifique au rôle (`CompleteProfileCoach.jsx` / `CompleteProfileGym.jsx`, routé via `CompleteProfile.jsx` sur `/completeProfile`). Les pratiquants n'ont aucun champ supplémentaire requis et arrivent directement sur le tableau de bord.
- **Google OAuth** — `passport-google-oauth2` (`api/routes/authRoutes.js`, `/api/auth/google` → `/api/auth/google/callback`). Un nouvel utilisateur Google n'a pas encore de rôle, donc le callback redirige vers `/role` ; une fois le rôle choisi mais tant que `telephone`/`city` sont manquants, il redirige vers `/complete-profile` (`CompleteProfileGoogle.jsx`), un second formulaire de complétion, spécifique à Google, pré-rempli avec le nom/email renvoyés par Google.

Les deux parcours de complétion écrivent vers le même endpoint backend, `POST /api/user/complete-profile`, qui recalcule aussi `completion_percentage` (voir [`api/utils/completionPercentage.js`](api/utils/completionPercentage.js) — la formule dépend du rôle : les pratiquants sont évalués sur `telephone`/`city`, les coachs en plus sur spécialité/tarif/disponibilités, les salles en plus sur adresse/tarifs/horaires/photos).

L'authentification par session est gérée par `AuthContext` (`src/context/AuthContext.jsx`), qui hydrate l'utilisateur connecté depuis `GET /api/me` au chargement, et expose `login`/`logout`/`refreshUser` au reste de l'application. `ProtectedRoute` (`src/components/ProtectedRoute.jsx`) protège les routes par rôle et redirige les utilisateurs non connectés vers `/login`.

### 2. Tableaux de bord par rôle

`Dashboard.jsx` lit le rôle de l'utilisateur connecté et affiche l'un des trois tableaux de bord :

- `features/dashboard/pratiquant/PratiquantDashboard.jsx` — réservations à venir, favoris, bannière de complétion du profil.
- `features/dashboard/coach/CoachDashboard.jsx` — réservations à venir, avis, statistiques.
- `features/dashboard/gym/GymDashboard.jsx` — avis, statistiques, complétion du profil.

Chaque tableau de bord pilote aussi les liens de la navbar propres à ce rôle (`src/config/navLinksConfig.js`), de sorte qu'un coach, une salle et un pratiquant voient chacun la navigation qui les concerne, plutôt qu'un menu unique fixe.

### 3. Réservations coach

`features/booking/coach/CoachBookings.jsx` — la boîte de réception des réservations d'un coach, groupées par date avec des onglets en attente / confirmées / annulées. Backend dans `api/routes/bookingRoutes.js` :

- `GET /api/coach/bookings` — liste les réservations d'un coach
- `PUT /api/bookings/:id/status` — accepter/refuser une réservation en attente
- `PUT /api/bookings/:id/cancel` — annuler une réservation confirmée

(Le côté pratiquant du même flux, `MyReservations.jsx` + `POST /api/bookings` + `GET /api/pratiquant/bookings`, se trouve à côté.)

### 4. Favoris

`features/favorites/Favorites.jsx` — une page réservée aux pratiquants listant les coachs et salles favoris par onglets, backée par `api/routes/favoritesRoutes.js` (`POST`/`DELETE /api/favorites/:id_gym`, `POST`/`DELETE /api/favorites/coach/:id_coach`, `GET /api/favorites`, `GET /api/favorites/details`). L'icône cœur de la navbar (visible uniquement pour les pratiquants) mène ici.

### 5. Page de profil

`features/profile/Profile.jsx` — une seule page de paramètres partagée par les trois rôles : upload d'avatar, champs communs (nom, email, téléphone, ville), champs spécifiques au rôle (spécialité/bio/certifications/disponibilités du coach via `CoachProfileFields.jsx` ; adresse/photos/tarifs/horaires de la salle via `GymProfileFields.jsx`), et un flux de changement de mot de passe. Lit/écrit via `api/routes/userRoutes.js` (`GET`/`PUT /api/user/profile`, `PUT /api/user/password`, plus des sous-ressources spécifiques au rôle pour les certifications, disponibilités, photos et tarifs de salle).

### 6. Recherche de coachs

`features/coaches/SearchCoaches.jsx` — annuaire de coachs réservé aux pratiquants, avec recherche, filtres, tri et pagination, ainsi que `CoachDetail.jsx` pour le profil et la réservation d'un coach en particulier. Backend dans `api/routes/searchRoutes.js` (`GET /api/search/coaches`, `GET /api/coaches/:id`, `GET /api/search/coach-filters`). Seuls les coachs dont le profil atteint le seuil de complétion/visibilité (voir `is_searchable` dans `completionPercentage.js`) apparaissent dans les résultats.

# FitAI — SAHMI Adam

FitAI est une plateforme de réservation qui connecte des **pratiquants** (athlètes/clients), des **coachs** et des **salles** (gyms). Ce README documente les parties de l'application que j'ai développées : la page d'accueil, la recherche et la fiche détaillée des salles, le système d'abonnement avec durées et tarifs dynamiques, la réservation de séances collectives, et les corrections apportées à la base de données — ainsi que la marche à suivre pour lancer le projet en local.

## Stack technique

| Couche          | Technologies                                                          |
| --------------- | ---------------------------------------------------------------------- |
| Frontend        | React 19, Vite, React Router 7, CSS Modules, icônes Lucide              |
| Backend         | Node.js, Express 5, Passport (session), pool `pg`                       |
| Base de données | PostgreSQL                                                              |

Le frontend (`/`) et le backend (`/api`) sont deux applications distinctes lancées en parallèle, le frontend communique avec l'API via `http://localhost:5001/api` en utilisant des cookies de session (`credentials: "include"`).

Convention CSS adoptée sur mes pages : chaque composant a son propre fichier `NomDuComposant.module.css`, avec les classes en camelCase et les variables globales (couleurs, typographie) centralisées dans `src/styles/variables.css`.

## Lancer le projet en local

Voir la section correspondante dans le README principal du projet (prérequis Node.js/PostgreSQL, configuration `.env`, `npm install` + `npm run dev` côté frontend, `node server.js` côté backend).

## Ma contribution

### 1. Page d'accueil

`features/home/Home.jsx` — la vitrine marketing de la plateforme (section hero, présentation de l'abonnement unifié, mise en avant du réseau de salles partenaires par ville, footer). Composée de sous-composants dédiés : `Hero`, `Features`, `SloganBanner`, `LocationsSection`, `Footer`.

### 2. Recherche et liste des salles

`features/gyms/SearchGyms.jsx` — page de recherche de salles réservée aux pratiquants, avec barre de recherche, filtres (ville, fourchette de prix, équipements, note), tri, et pagination côté serveur. Composants : `PageHeader`, `SearchBar`, `FiltersBar`, `ResultsHeader`, `GymGrid`, `GymCard`, `Pagination`.

Backend dans `api/routes/searchRoutes.js` :

- `GET /api/search/gyms` — liste paginée des salles, avec recherche textuelle, filtres dynamiques (ville, prix, équipements, note minimale) et tri (recommandé, prix, note)
- `GET /api/search/filters` — renvoie les options de filtres disponibles (villes, fourchette de prix réelle, équipements) calculées directement depuis les données en base, pour que les filtres restent toujours cohérents avec le contenu réel
- `GET /api/gyms/:id` — détail complet d'une salle (voir section suivante)

### 3. Fiche détaillée d'une salle

`features/gyms_details/GymDetail.jsx` — page affichée après un clic sur "Voir les détails" depuis la recherche : galerie photo, informations générales (note, adresse, équipements), horaires d'ouverture, description, et emplacement. Composants : `PhotoGallery` (avec vue plein écran), `GymHeader`, `TabsNav`, `OverviewSection`, `BookingSidebar`.

### 4. Abonnement à une salle (durées et tarifs dynamiques)

Dans `BookingSidebar.jsx` : un pratiquant peut choisir une durée d'abonnement (3 mois / 6 mois / 1 an), le prix affiché se met à jour automatiquement selon la formule choisie, puis s'abonner à la salle. Une fois abonné, le bouton "S'abonner" est remplacé par un badge de confirmation et un accès direct aux séances collectives de la salle.

Backend dans `api/routes/subscriptionsRoutes.js` :

- `GET /api/gyms/:gymId/pricing` — renvoie les formules tarifaires disponibles pour une salle (durée + prix), triées dans l'ordre logique d'affichage
- `GET /api/gyms/:gymId/subscription-status` — indique si l'utilisateur connecté est déjà abonné, pour éviter d'afficher "S'abonner" à quelqu'un qui l'est déjà
- `POST /api/gyms/:gymId/subscribe` — crée l'abonnement ; la durée envoyée par le frontend est revalidée côté serveur (jamais de confiance aveugle dans les données client)

Table `gym_subscriptions` : un utilisateur ne peut avoir qu'un seul abonnement actif par salle (contrainte unique sur `id_user, id_gym`), un nouvel appel à `/subscribe` réactive/actualise l'abonnement existant plutôt que d'en créer un doublon.

### 5. Réservation de séances collectives

`features/booking/booking-confirmation/BookingConfirmation.jsx` — accessible aux membres abonnés depuis la fiche salle, cette page liste les séances collectives à venir (filtrables par jour : aujourd'hui / demain / cette semaine / tout), avec une jauge de capacité par séance et un bouton de réservation qui se désactive automatiquement une fois la séance complète. Composants : `GymSummaryHeader`, `DayFilterTabs`, `ClassCard`, `ClassList`, `BookingToast`.

Backend dans `api/routes/classesRoutes.js` :

- `GET /api/gyms/:gymId/classes` — liste les séances d'une salle sur la période demandée, avec le nombre de places déjà réservées et si l'utilisateur connecté a lui-même une réservation active dessus
- `POST /api/classes/:classId/book` — réserve une place ; la vérification de capacité est faite dans une transaction avec verrouillage de ligne (`SELECT ... FOR UPDATE`) pour empêcher que deux utilisateurs réservent la dernière place simultanément
- `GET /api/my-class-reservations` — liste les séances réservées par l'utilisateur connecté (page "Mes séances collectives", `MyClassReservations.jsx`), avec indication si la séance est passée ou à venir
- `PUT /api/class-reservations/:id/cancel` — annule une réservation, systématiquement filtrée sur l'utilisateur connecté pour empêcher qu'un pratiquant annule la réservation d'un autre

Table `class_reservations` : une contrainte unique sur `(id_class, id_user)` empêche un même utilisateur de réserver deux fois la même séance ; le statut (`confirmed`/`cancelled`) est toujours défini côté serveur, jamais pris depuis le corps de la requête.

### 6. Corrections et consolidation de la base de données

Plusieurs incohérences entre le schéma restauré et le code existant ont été identifiées et corrigées au fil du développement :

- Ajout de la table `gym_pricing` (tarifs par durée d'abonnement) et `favorites` étendue pour supporter les favoris de coachs en plus des salles (`id_coach` optionnel, avec une contrainte garantissant qu'un favori référence soit une salle, soit un coach, jamais les deux)
- Ajout de la colonne `is_searchable` sur `users`, utilisée pour ne montrer dans les résultats de recherche que les profils ayant atteint un seuil de complétion suffisant
- Resynchronisation des séquences PostgreSQL (`setval`) après restauration de dump, pour éviter les conflits de clé primaire sur les nouvelles insertions
- Correction d'une jointure SQL incorrecte (`r.id_reviewer` → `r.id_user`) dans les routes de statistiques d'avis (`api/routes/userRoutes.js`)

## Sécurité appliquée sur mes routes backend

- **Authentification** : `ensurePassportAuth` sur toutes les routes nécessitant une session active
- **Autorisation par rôle** : `ensureRole("pratiquant")` sur les routes de réservation/abonnement, pour qu'un compte salle ou coach ne puisse pas s'y substituer
- **Scoping systématique par utilisateur (protection IDOR)** : chaque requête de lecture ou de modification d'une ressource personnelle (réservation, abonnement) filtre explicitement sur l'`id_user` de la session, jamais sur un identifiant reçu du client, pour empêcher un utilisateur d'accéder ou de modifier les données d'un autre en changeant simplement un ID dans l'URL
