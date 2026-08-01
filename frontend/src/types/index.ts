export enum TypeDossier {
  CHIRURGIE_GENERALE = 'Chirurgie Générale',
  URGENCE = 'Urgence',
  ONCOLOGIE = 'Oncologie',
  CARDIOLOGIE = 'Cardiologie'
}

export interface User {
  id: string;
  email: string;
}

export interface PatientBase {
  id?: string;
  nom: string;
  prenom: string;
  date_hospitalisation: string;
  type_dossier: TypeDossier;
}

export interface DossierUrgence {
  heure_arrivee?: string;
  niveau_triage?: number;
  gravite_initiale?: string;
}

export interface DossierOncologie {
  type_tumeur?: string;
  stade?: 'I' | 'II' | 'III' | 'IV';
  traitement_en_cours?: string;
}

export interface DossierCardiologie {
  resultats_ecg?: string;
  frequence_cardiaque_repos?: number;
  tension_arterielle?: string;
}

export type Patient = PatientBase & DossierUrgence & DossierOncologie & DossierCardiologie;
