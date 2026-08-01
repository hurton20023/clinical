-- Création des tables

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS utilisateurs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    mot_de_passe VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DO $$ BEGIN
    CREATE TYPE type_dossier_enum AS ENUM ('Chirurgie Générale', 'Urgence', 'Oncologie', 'Cardiologie');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    date_hospitalisation DATE NOT NULL,
    type_dossier type_dossier_enum NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dossiers_urgence (
    patient_id UUID PRIMARY KEY REFERENCES patients(id) ON DELETE CASCADE,
    heure_arrivee TIMESTAMP NOT NULL,
    niveau_triage INTEGER NOT NULL CHECK (niveau_triage BETWEEN 1 AND 5),
    gravite_initiale VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS dossiers_oncologie (
    patient_id UUID PRIMARY KEY REFERENCES patients(id) ON DELETE CASCADE,
    type_tumeur VARCHAR(255) NOT NULL,
    stade VARCHAR(10) NOT NULL CHECK (stade IN ('I', 'II', 'III', 'IV')),
    traitement_en_cours VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS dossiers_cardiologie (
    patient_id UUID PRIMARY KEY REFERENCES patients(id) ON DELETE CASCADE,
    resultats_ecg TEXT NOT NULL,
    frequence_cardiaque_repos INTEGER NOT NULL,
    tension_arterielle VARCHAR(50) NOT NULL
);

-- Insertion de données de test
-- Utilisateur de test (mot de passe: 'password123', hash bcrypt)
INSERT INTO utilisateurs (email, mot_de_passe) VALUES
('test@hospital.com', '$2b$10$Ep2Q97F.2u9D7B7R6E/BnuLToM0gCjP2Gq/O8fQj.WzD3Pq2e2x.q')
ON CONFLICT DO NOTHING;

-- Création de patients de test
DO $$ 
DECLARE
    uuid_chir UUID := gen_random_uuid();
    uuid_urg UUID := gen_random_uuid();
    uuid_onco UUID := gen_random_uuid();
    uuid_cardio UUID := gen_random_uuid();
BEGIN
    INSERT INTO patients (id, nom, prenom, date_hospitalisation, type_dossier) VALUES
    (uuid_chir, 'Dupont', 'Jean', '2026-08-01', 'Chirurgie Générale'),
    (uuid_urg, 'Martin', 'Sophie', '2026-08-01', 'Urgence'),
    (uuid_onco, 'Lefebvre', 'Marc', '2026-07-25', 'Oncologie'),
    (uuid_cardio, 'Bernard', 'Lucie', '2026-07-30', 'Cardiologie');
    
    INSERT INTO dossiers_urgence (patient_id, heure_arrivee, niveau_triage, gravite_initiale) VALUES
    (uuid_urg, '2026-08-01 10:30:00', 2, 'Douleurs thoraciques sévères');

    INSERT INTO dossiers_oncologie (patient_id, type_tumeur, stade, traitement_en_cours) VALUES
    (uuid_onco, 'Carcinome', 'II', 'Chimiothérapie');

    INSERT INTO dossiers_cardiologie (patient_id, resultats_ecg, frequence_cardiaque_repos, tension_arterielle) VALUES
    (uuid_cardio, 'Rythme sinusal normal', 75, '120/80');
END $$;
