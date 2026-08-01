export enum TypeDossier {
  CHIRURGIE_GENERALE = 'Chirurgie Générale',
  URGENCE = 'Urgence',
  ONCOLOGIE = 'Oncologie',
  CARDIOLOGIE = 'Cardiologie'
}

export interface PatientBase {
  id?: string;
  nom: string;
  prenom: string;
  date_hospitalisation: string; // YYYY-MM-DD
  type_dossier: TypeDossier;
  created_at?: Date;
  updated_at?: Date;
}

export interface DossierUrgence {
  heure_arrivee: string; // ISO string
  niveau_triage: number; // 1-5
  gravite_initiale: string;
}

export interface DossierOncologie {
  type_tumeur: string;
  stade: 'I' | 'II' | 'III' | 'IV';
  traitement_en_cours: string;
}

export interface DossierCardiologie {
  resultats_ecg: string;
  frequence_cardiaque_repos: number;
  tension_arterielle: string;
}

export type PatientData = PatientBase & Partial<DossierUrgence> & Partial<DossierOncologie> & Partial<DossierCardiologie>;
