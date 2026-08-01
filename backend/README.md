# Gestion des Dossiers Médicaux - Backend

Ce dépôt contient l'API REST de gestion des dossiers médicaux, développée avec Node.js, Express, TypeScript, et Knex.js pour interagir avec une base PostgreSQL.

## Configuration requise
- Node.js (v18+)
- PostgreSQL

## Installation

1. Installer les dépendances :
   ```bash
   npm install
   ```

2. Configuration de la base de données :
   - Assurez-vous d'avoir une base de données fonctionnelle.
   - Ajustez les variables du fichier `.env` si nécessaire.
   - Exécutez le script d'initialisation `init_db.sql` dans votre instance PostgreSQL pour créer les tables et insérer les données de test.

## Lancement

Démarrer le serveur en mode développement :
```bash
npx ts-node src/index.ts
```

## Endpoints
- `POST /api/auth/login`
- `GET /api/patients` (supporte les query params `search` et `type_dossier`)
- `POST /api/patients`
- `PUT /api/patients/:id`
- `DELETE /api/patients/:id`
