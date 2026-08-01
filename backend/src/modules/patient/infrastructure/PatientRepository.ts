import { IPatientRepository } from '../domain/IPatientRepository';
import { PatientData, TypeDossier } from '../domain/Patient';
import db from '../../../shared/infrastructure/db';

export class PatientRepository implements IPatientRepository {
  async findAll(filters?: { type_dossier?: string, search?: string, page?: number, limit?: number }): Promise<{ data: PatientData[], total: number, stats: Record<string, number> }> {
    let query = db('patients').select('*');
    let countQuery = db('patients').count('* as total');

    if (filters?.type_dossier) {
      query = query.where('type_dossier', filters.type_dossier);
      countQuery = countQuery.where('type_dossier', filters.type_dossier);
    }

    if (filters?.search) {
      const searchTerm = `%${filters.search}%`;
      query = query.where(function() {
        this.where('nom', 'ilike', searchTerm).orWhere('prenom', 'ilike', searchTerm);
      });
      countQuery = countQuery.where(function() {
        this.where('nom', 'ilike', searchTerm).orWhere('prenom', 'ilike', searchTerm);
      });
    }

    const totalRes = await countQuery.first();
    const total = parseInt(totalRes?.total as string) || 0;

    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const offset = (page - 1) * limit;

    const data = await query.orderBy('created_at', 'desc').limit(limit).offset(offset);

    // Compute stats
    const statsQuery = await db('patients').select('type_dossier').count('* as count').groupBy('type_dossier');
    const stats: Record<string, number> = statsQuery.reduce((acc: Record<string, number>, row: any) => {
      if (row.type_dossier) {
        acc[row.type_dossier] = parseInt(row.count as string);
      }
      return acc;
    }, {});

    return { data, total, stats };
  }

  async findById(id: string): Promise<PatientData | null> {
    const patient = await db('patients').where({ id }).first();

    if (!patient) return null;

    let details = {};
    switch (patient.type_dossier) {
      case TypeDossier.URGENCE:
        details = await db('dossiers_urgence').where({ patient_id: id }).first() || {};
        break;
      case TypeDossier.ONCOLOGIE:
        details = await db('dossiers_oncologie').where({ patient_id: id }).first() || {};
        break;
      case TypeDossier.CARDIOLOGIE:
        details = await db('dossiers_cardiologie').where({ patient_id: id }).first() || {};
        break;
    }

    return { ...details, ...patient };
  }

  async create(data: PatientData): Promise<PatientData> {
    const trx = await db.transaction();
    try {
      const [patient] = await trx('patients').insert({
        nom: data.nom,
        prenom: data.prenom,
        date_hospitalisation: data.date_hospitalisation,
        type_dossier: data.type_dossier
      }).returning('*');

      switch (data.type_dossier) {
        case TypeDossier.URGENCE:
          await trx('dossiers_urgence').insert({
            patient_id: patient.id,
            heure_arrivee: data.heure_arrivee,
            niveau_triage: data.niveau_triage,
            gravite_initiale: data.gravite_initiale
          });
          break;
        case TypeDossier.ONCOLOGIE:
          await trx('dossiers_oncologie').insert({
            patient_id: patient.id,
            type_tumeur: data.type_tumeur,
            stade: data.stade,
            traitement_en_cours: data.traitement_en_cours
          });
          break;
        case TypeDossier.CARDIOLOGIE:
          await trx('dossiers_cardiologie').insert({
            patient_id: patient.id,
            resultats_ecg: data.resultats_ecg,
            frequence_cardiaque_repos: data.frequence_cardiaque_repos,
            tension_arterielle: data.tension_arterielle
          });
          break;
      }

      await trx.commit();
      return patient;
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  async update(id: string, data: PatientData): Promise<PatientData | null> {
    const trx = await db.transaction();
    try {
      const existing = await trx('patients').where({ id }).first();
      if (!existing) {
        await trx.rollback();
        return null;
      }

      const [patient] = await trx('patients').where({ id }).update({
        nom: data.nom,
        prenom: data.prenom,
        date_hospitalisation: data.date_hospitalisation,
        updated_at: db.fn.now()
      }).returning('*');

      switch (existing.type_dossier) {
        case TypeDossier.URGENCE:
          await trx('dossiers_urgence').where({ patient_id: id }).update({
            heure_arrivee: data.heure_arrivee,
            niveau_triage: data.niveau_triage,
            gravite_initiale: data.gravite_initiale
          });
          break;
        case TypeDossier.ONCOLOGIE:
          await trx('dossiers_oncologie').where({ patient_id: id }).update({
            type_tumeur: data.type_tumeur,
            stade: data.stade,
            traitement_en_cours: data.traitement_en_cours
          });
          break;
        case TypeDossier.CARDIOLOGIE:
          await trx('dossiers_cardiologie').where({ patient_id: id }).update({
            resultats_ecg: data.resultats_ecg,
            frequence_cardiaque_repos: data.frequence_cardiaque_repos,
            tension_arterielle: data.tension_arterielle
          });
          break;
      }

      await trx.commit();
      return patient;
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await db('patients').where({ id }).delete();
    return deleted > 0;
  }
}
