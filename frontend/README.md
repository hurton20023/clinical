# Gestion des Dossiers Médicaux - Frontend

Ce dépôt contient l'interface utilisateur de l'application, développée avec Vue.js 3, Vite, TypeScript et **JSX** (sans utilisation de composants `.vue` Single File Components).

## Fonctionnalités
- Authentification et gestion de session via Pinia et JWT.
- Liste complète des dossiers patients.
- Filtres de recherche (par texte et par service médical) et vue dynamique.
- Création, modification et suppression de dossiers avec gestion des champs conditionnels par service.
- Design personnalisé (Vanilla CSS) fluide et moderne.

## Installation

1. Installer les dépendances :
   ```bash
   npm install
   ```

2. Lancer l'application en mode développement :
   ```bash
   npm run dev
   ```

Le projet sera accessible sur `http://localhost:5173`. (Les requêtes API pointent vers `localhost:3000` via le proxy Vite).
