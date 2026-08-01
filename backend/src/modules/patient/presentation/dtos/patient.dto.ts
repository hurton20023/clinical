import { z } from 'zod';

export const TypeDossierEnum = z.enum([
  'Chirurgie Générale',
  'Urgence',
  'Oncologie',
  'Cardiologie'
]);

const PatientBaseSchema = z.object({
  nom: z.string({ required_error: 'Le nom est requis' }).min(1, 'Le nom est requis'),
  prenom: z.string({ required_error: 'Le prénom est requis' }).min(1, 'Le prénom est requis'),
  date_hospitalisation: z.string({ required_error: 'La date d\'hospitalisation est requise' }).min(1, 'La date d\'hospitalisation est requise'),
  type_dossier: TypeDossierEnum,
  
  // Urgence fields
  heure_arrivee: z.string().optional(),
  niveau_triage: z.number().min(1).max(5).optional(),
  gravite_initiale: z.string().optional(),

  // Oncologie fields
  type_tumeur: z.string().optional(),
  stade: z.enum(['I', 'II', 'III', 'IV']).optional(),
  traitement_en_cours: z.string().optional(),

  // Cardiologie fields
  frequence_cardiaque_repos: z.number().optional(),
  tension_arterielle: z.string().optional(),
  resultats_ecg: z.string().optional(),
});

const refineRules = (data: any, ctx: z.RefinementCtx) => {
  if (data.type_dossier === 'Urgence') {
    if (!data.heure_arrivee) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "L'heure d'arrivée est requise pour les urgences", path: ['heure_arrivee'] });
    if (!data.niveau_triage) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Le niveau de triage est requis", path: ['niveau_triage'] });
    if (!data.gravite_initiale) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "La gravité initiale est requise", path: ['gravite_initiale'] });
  } else if (data.type_dossier === 'Oncologie') {
    if (!data.type_tumeur) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Le type de tumeur est requis", path: ['type_tumeur'] });
    if (!data.stade) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Le stade est requis", path: ['stade'] });
    if (!data.traitement_en_cours) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Le traitement en cours est requis", path: ['traitement_en_cours'] });
  } else if (data.type_dossier === 'Cardiologie') {
    if (data.frequence_cardiaque_repos === undefined) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "La fréquence cardiaque est requise", path: ['frequence_cardiaque_repos'] });
    if (!data.tension_arterielle) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "La tension artérielle est requise", path: ['tension_arterielle'] });
    if (!data.resultats_ecg) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Les résultats ECG sont requis", path: ['resultats_ecg'] });
  }
};

export const CreatePatientSchema = PatientBaseSchema.superRefine(refineRules);
export const UpdatePatientSchema = PatientBaseSchema.partial().superRefine(refineRules);
