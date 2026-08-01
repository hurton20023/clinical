import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Table utilisateurs (auth)
  await knex.schema.createTable('utilisateurs', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('email', 255).notNullable().unique();
    table.string('mot_de_passe', 255).notNullable();
    table.timestamps(true, true);
  });

  // Table patients (dossier de base)
  await knex.schema.createTable('patients', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('nom', 100).notNullable();
    table.string('prenom', 100).notNullable();
    table.date('date_hospitalisation').notNullable();
    table.enum('type_dossier', [
      'Chirurgie Générale',
      'Urgence',
      'Oncologie',
      'Cardiologie',
    ]).notNullable();
    table.timestamps(true, true);
  });

  // Dossier Urgence
  await knex.schema.createTable('dossiers_urgence', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('patient_id').notNullable().references('id').inTable('patients').onDelete('CASCADE');
    table.timestamp('heure_arrivee').notNullable();
    table.integer('niveau_triage').notNullable().checkBetween([1, 5]);
    table.string('gravite_initiale', 255).notNullable();
    table.timestamps(true, true);
  });

  // Dossier Oncologie
  await knex.schema.createTable('dossiers_oncologie', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('patient_id').notNullable().references('id').inTable('patients').onDelete('CASCADE');
    table.string('type_tumeur', 255).notNullable();
    table.enum('stade', ['I', 'II', 'III', 'IV']).notNullable();
    table.string('traitement_en_cours', 255).notNullable();
    table.timestamps(true, true);
  });

  // Dossier Cardiologie
  await knex.schema.createTable('dossiers_cardiologie', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('patient_id').notNullable().references('id').inTable('patients').onDelete('CASCADE');
    table.text('resultats_ecg').notNullable();
    table.integer('frequence_cardiaque_repos').notNullable();
    table.string('tension_arterielle', 20).notNullable();
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('dossiers_cardiologie');
  await knex.schema.dropTableIfExists('dossiers_oncologie');
  await knex.schema.dropTableIfExists('dossiers_urgence');
  await knex.schema.dropTableIfExists('patients');
  await knex.schema.dropTableIfExists('utilisateurs');
}
