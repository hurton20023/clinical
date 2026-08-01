import type { Knex } from 'knex';
import bcrypt from 'bcrypt';

export async function seed(knex: Knex): Promise<void> {
  // ─── Clean existing data (respect FK order) ─────────────────────
  await knex('dossiers_cardiologie').del();
  await knex('dossiers_oncologie').del();
  await knex('dossiers_urgence').del();
  await knex('patients').del();
  await knex('utilisateurs').del();

  // ─── Utilisateurs ────────────────────────────────────────────────
  const hash = await bcrypt.hash('password123', 10);
  await knex('utilisateurs').insert([
    { email: 'admin@hopital.fr',   mot_de_passe: hash },
    { email: 'medecin@hopital.fr', mot_de_passe: hash },
  ]);

  // ─── Patients ────────────────────────────────────────────────────
  const [martin] = await knex('patients').insert({
    nom: 'Martin', prenom: 'Lucas',
    date_hospitalisation: '2026-08-01',
    type_dossier: 'Chirurgie Générale',
  }).returning('id');

  const [durand] = await knex('patients').insert({
    nom: 'Durand', prenom: 'Sophie',
    date_hospitalisation: '2026-07-31',
    type_dossier: 'Urgence',
  }).returning('id');

  const [bernard] = await knex('patients').insert({
    nom: 'Bernard', prenom: 'Paul',
    date_hospitalisation: '2026-07-29',
    type_dossier: 'Oncologie',
  }).returning('id');

  const [petit] = await knex('patients').insert({
    nom: 'Petit', prenom: 'Camille',
    date_hospitalisation: '2026-07-28',
    type_dossier: 'Cardiologie',
  }).returning('id');

  const [lefebvre] = await knex('patients').insert({
    nom: 'Lefebvre', prenom: 'Antoine',
    date_hospitalisation: '2026-07-27',
    type_dossier: 'Chirurgie Générale',
  }).returning('id');

  const [rousseau] = await knex('patients').insert({
    nom: 'Rousseau', prenom: 'Emma',
    date_hospitalisation: '2026-07-26',
    type_dossier: 'Urgence',
  }).returning('id');

  const [moreau] = await knex('patients').insert({
    nom: 'Moreau', prenom: 'Julien',
    date_hospitalisation: '2026-07-25',
    type_dossier: 'Oncologie',
  }).returning('id');

  const [girard] = await knex('patients').insert({
    nom: 'Girard', prenom: 'Chloé',
    date_hospitalisation: '2026-07-24',
    type_dossier: 'Cardiologie',
  }).returning('id');

  // ─── Dossiers Urgence ────────────────────────────────────────────
  await knex('dossiers_urgence').insert([
    {
      patient_id: durand.id,
      heure_arrivee: '2026-07-31T14:30:00Z',
      niveau_triage: 2,
      gravite_initiale: 'Douleur thoracique aiguë',
    },
    {
      patient_id: rousseau.id,
      heure_arrivee: '2026-07-26T08:15:00Z',
      niveau_triage: 3,
      gravite_initiale: 'Traumatisme crânien léger',
    },
  ]);

  // ─── Dossiers Oncologie ──────────────────────────────────────────
  await knex('dossiers_oncologie').insert([
    {
      patient_id: bernard.id,
      type_tumeur: 'Carcinome pulmonaire',
      stade: 'III',
      traitement_en_cours: 'Chimiothérapie FOLFOX',
    },
    {
      patient_id: moreau.id,
      type_tumeur: 'Lymphome non hodgkinien',
      stade: 'II',
      traitement_en_cours: 'R-CHOP cycle 4',
    },
  ]);

  // ─── Dossiers Cardiologie ────────────────────────────────────────
  await knex('dossiers_cardiologie').insert([
    {
      patient_id: petit.id,
      resultats_ecg: 'Fibrillation auriculaire paroxystique, FC ~110 bpm',
      frequence_cardiaque_repos: 110,
      tension_arterielle: '145/92',
    },
    {
      patient_id: girard.id,
      resultats_ecg: 'Rythme sinusal normal, intervalle QT normal',
      frequence_cardiaque_repos: 72,
      tension_arterielle: '118/76',
    },
  ]);

  console.log('✅ Seed terminé — 8 patients, 2 urgences, 2 oncologies, 2 cardiologies');
}
