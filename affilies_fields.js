// ══════════════════════════════════════════════════════════════════════════
// MODULE AFFILIÉS GSMI
// Experts & Affiliés — Identification, Contrat, Affectation projets,
// Formation, Prestations, Publications UM6P, Rayonnement & Valorisation
// ══════════════════════════════════════════════════════════════════════════
import {
  GRADES, GSMI_AXES, ACADEMIC_YEARS, AFFILIE_STATUTS,
  QUARTILES, OA_TYPES, TRL_LEVELS,
} from './constants.js'

const req = (v) => (!v || v === '') ? 'Champ obligatoire' : null

// ── Calcul automatique de la durée de contrat ─────────────────────────────
export function computeContractDuration(dateDebut, dateFin) {
  if (!dateDebut || !dateFin) return ''
  const d1 = new Date(dateDebut), d2 = new Date(dateFin)
  if (isNaN(d1) || isNaN(d2) || d2 < d1) return ''
  const months = (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth())
  const years = Math.floor(months / 12)
  const remMonths = months % 12
  if (years > 0 && remMonths > 0) return `${years} an(s) ${remMonths} mois`
  if (years > 0) return `${years} an(s)`
  return `${months} mois`
}

// Contrat arrivant à échéance dans les N mois (par défaut 3)
export function isContractExpiringSoon(dateFin, monthsAhead = 3) {
  if (!dateFin) return false
  const fin = new Date(dateFin)
  if (isNaN(fin)) return false
  const now = new Date()
  const limite = new Date()
  limite.setMonth(limite.getMonth() + monthsAhead)
  return fin >= now && fin <= limite
}

// ── Section Identification Affilié ────────────────────────────────────────
export const AFFILIE_IDENTIFICATION = {
  id: 'affilie_identification', title: 'Identification', icon: '🪪', color: '#0D1B2A',
  fields: [
    { id: 'nom',           label: 'Nom et prénom',          type: 'text',   required: true,  placeholder: 'Prénom NOM', validate: req },
    { id: 'email',         label: 'Email institutionnel',   type: 'email',  required: true,  placeholder: 'prenom.nom@um6p.ma',
      validate: v => !v ? 'Obligatoire' : !v.includes('@') ? 'Email invalide' : null },
    { id: 'grade',         label: 'Grade académique',       type: 'select', required: true,  options: GRADES, validate: req },
    { id: 'statut_affilie',label: 'Statut d\'affiliation GSMI', type: 'select', required: true, options: AFFILIE_STATUTS, validate: req },
    { id: 'axe_affectation',label: 'Axe de recherche d\'affectation', type: 'select', required: true, options: GSMI_AXES, validate: req },
    { id: 'annee_academique', label: 'Année académique',    type: 'select', required: true,  options: ACADEMIC_YEARS, validate: req },
    { id: 'date_debut',    label: 'Date de début du contrat', type: 'date', required: true,  validate: req },
    { id: 'date_fin',      label: 'Date de fin du contrat',   type: 'date', required: true,  validate: req },
    // 'duree' est calculé automatiquement — voir computeContractDuration(), affiché en lecture seule dans App.jsx
    { id: 'taches_contrat',label: 'Tâches convenues dans le contrat', type: 'textarea', required: true,
      placeholder: 'Décrire les missions et livrables prévus au contrat...', validate: req },
  ],
}

// ── Tableau Affectation aux projets (avec contrôle de cumul ≤ 100%) ──────
export const AFFECTATION_TABLE = {
  id: 'affectation_projets',
  title: 'Affectation aux projets',
  icon: '📌',
  color: '#057A55',
  hint: 'La somme des pourcentages d\'affectation ne doit jamais dépasser 100 %.',
  cols: [
    { id: 'num_as',    label: 'Numéro AS du projet', type: 'text',   w: 130, required: true },
    { id: 'intitule',  label: 'Intitulé du projet',  type: 'text',   w: 220, required: true },
    { id: 'pourcentage', label: 'Affectation (%)',   type: 'number', w: 110, required: true, min: 0, max: 100 },
  ],
  aggregates: [
    { k: 'Nb. projets', fn: r => r.length },
    { k: 'Total affectation', fn: r => `${r.reduce((a,x)=>a+(+x.pourcentage||0),0)}%` },
  ],
}

export function affectationTotal(rows) {
  return (rows || []).reduce((a, x) => a + (+x.pourcentage || 0), 0)
}

// ── Module Formation (identique à la logique Professeurs) ────────────────
export const AFFILIE_FORM_TABLE = {
  id: 'affilie_form_detail',
  title: 'Formation',
  icon: '🎓',
  color: '#5521B5',
  hint: 'Modules enseignés, heures, période, filière',
  cols: [
    { id: 'module',    label: 'Module enseigné',    type: 'text',   w: 200, required: true },
    { id: 'heures',    label: 'Nb. heures',         type: 'number', w: 90,  required: true, min: 0 },
    { id: 'periode',   label: 'Période',            type: 'select', w: 90,  required: true, options: ['S1', 'S2'] },
    { id: 'filiere',   label: 'Filière',            type: 'text',   w: 160, required: false },
    { id: 'annee',     label: 'Année académique',   type: 'select', w: 120, required: true, options: ACADEMIC_YEARS },
  ],
  aggregates: [
    { k: 'Total heures', fn: r => r.reduce((a,x)=>a+(+x.heures||0),0) },
    { k: 'Modules',       fn: r => r.length },
  ],
}

// ── Module Prestations de service (identique Professeurs) ────────────────
export const AFFILIE_PREST_TABLE = {
  id: 'affilie_prest_detail',
  title: 'Prestations de service',
  icon: '💼',
  color: '#B45309',
  hint: 'Montant = Jours homme × Tarif journalier',
  cols: [
    { id: 'annee',    label: 'Année',          type: 'select', w: 80,  required: true, options: ACADEMIC_YEARS },
    { id: 'intitule', label: 'Mission',        type: 'text',   w: 200, required: true },
    { id: 'type',     label: 'Type',           type: 'select', w: 140, required: true,
      options: ['Expertise technique','Audit / Diagnostic','Formation continue','Consulting','Étude de faisabilité','Autre'] },
    { id: 'client',   label: 'Client',         type: 'text',   w: 130, required: false },
    { id: 'jours',    label: 'Jours',          type: 'number', w: 70,  required: false, min: 0 },
    { id: 'tarif',    label: 'Tarif/j (MAD)', type: 'number', w: 100, required: false, min: 0 },
    { id: 'montant',  label: 'Montant (MAD)', type: 'number', w: 110, required: false, min: 0 },
    { id: 'statut',   label: 'Statut',         type: 'select', w: 90,  required: false,
      options: ['Planifié','En cours','Réalisé','Facturé','Annulé'] },
  ],
  aggregates: [
    { k: 'Nb. missions',  fn: r => r.length },
    { k: 'Revenus (MAD)', fn: r => r.reduce((a,x)=>a+(+x.montant||0),0).toLocaleString('fr-MA') },
  ],
}

// ── Module Publications UM6P (indicateurs spécifiques demandés) ──────────
export const AFFILIE_PUB_TABLE = {
  id: 'affilie_pub_detail',
  title: 'Publications UM6P',
  icon: '🔬',
  color: '#047481',
  hint: 'DOI vérifiable — remplissage automatique du titre, auteurs, journal, année via CrossRef',
  cols: [
    { id: 'authors',   label: 'Author(s)',           type: 'text',   w: 160, required: true },
    { id: 'title',     label: 'Titre',               type: 'text',   w: 220, required: true },
    { id: 'doi',       label: 'DOI',                 type: 'doi',    w: 180, required: false },
    { id: 'source',    label: 'Journal / Source',    type: 'text',   w: 160, required: false },
    { id: 'year',      label: 'Année',               type: 'select', w: 80,  required: true, options: ACADEMIC_YEARS.map(y=>y.split('/')[0]) },
    { id: 'statut_pub',label: 'Statut',              type: 'select', w: 120, required: true,
      options: ['Soumise','Acceptée','Publiée'] },
    { id: 'quartile',  label: 'Quartile',            type: 'select', w: 90,  required: false, options: QUARTILES },
    { id: 'first_author', label: 'Premier auteur',   type: 'select', w: 100, required: false, options: ['Oui','Non'] },
    { id: 'citations', label: 'Citations',           type: 'number', w: 80,  required: false, min: 0 },
    { id: 'impact_factor', label: 'Impact Factor',   type: 'number', w: 100, required: false, min: 0 },
    { id: 'affiliation_um6p', label: 'Affiliation UM6P', type: 'select', w: 110, required: true, options: ['Oui','Non'] },
  ],
  aggregates: [
    { k: 'Soumises',  fn: r => r.filter(x=>x.statut_pub==='Soumise').length },
    { k: 'Acceptées', fn: r => r.filter(x=>x.statut_pub==='Acceptée').length },
    { k: 'Publiées',  fn: r => r.filter(x=>x.statut_pub==='Publiée').length },
    { k: 'Q1',        fn: r => r.filter(x=>x.quartile==='Q1').length },
    { k: 'Q2',        fn: r => r.filter(x=>x.quartile==='Q2').length },
    { k: 'Q3',        fn: r => r.filter(x=>x.quartile==='Q3').length },
    { k: 'Q4',        fn: r => r.filter(x=>x.quartile==='Q4').length },
    { k: 'Citations', fn: r => r.reduce((a,x)=>a+(+x.citations||0),0) },
  ],
}

// ── Module Rayonnement & Valorisation (identique Professeurs) ────────────
export const AFFILIE_RAY_TABLE = {
  id: 'affilie_ray_detail',
  title: 'Rayonnement & Valorisation',
  icon: '🌍',
  color: '#5521B5',
  hint: 'Expertise, événements, conférences invitées, partenariats, valorisation, brevets',
  cols: [
    { id: 'annee',     label: 'Année',         type: 'select', w: 100, required: true, options: ACADEMIC_YEARS.map(y=>y.split('/')[0]) },
    { id: 'categorie', label: 'Catégorie',     type: 'select', w: 190, required: true,
      options: ['Expertise','Organisation d\'événement','Conférence invitée','Partenariat','Valorisation','Brevet','Autre activité de rayonnement'] },
    { id: 'titre',     label: 'Titre / Intitulé', type: 'text', w: 200, required: true },
    { id: 'partenaire',label: 'Partenaire / Organisme', type: 'text', w: 160, required: false },
    { id: 'trl',       label: 'TRL',           type: 'select', w: 70,  required: false, options: TRL_LEVELS },
    { id: 'statut',    label: 'Statut',        type: 'select', w: 100, required: false, options: ['Prévu','Réalisé','Soumis','Accepté'] },
  ],
  aggregates: [
    { k: 'Expertises',     fn: r => r.filter(x=>x.categorie==='Expertise').length },
    { k: 'Événements',     fn: r => r.filter(x=>x.categorie==='Organisation d\'événement').length },
    { k: 'Conf. invitées', fn: r => r.filter(x=>x.categorie==='Conférence invitée').length },
    { k: 'Brevets',         fn: r => r.filter(x=>x.categorie==='Brevet').length },
    { k: 'Total activités', fn: r => r.length },
  ],
}

export const AFFILIE_DETAIL_TABLES = [
  AFFECTATION_TABLE, AFFILIE_FORM_TABLE, AFFILIE_PREST_TABLE, AFFILIE_PUB_TABLE, AFFILIE_RAY_TABLE,
]

export const AFFILIE_ALL_FIELD_IDS = [
  'nom','email','grade','statut_affilie','axe_affectation','annee_academique',
  'date_debut','date_fin','taches_contrat',
]
