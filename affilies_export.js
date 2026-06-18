// ══════════════════════════════════════════════════════════════════════════
// Export Excel des données Affiliés GSMI
// ══════════════════════════════════════════════════════════════════════════
import * as XLSX from 'xlsx'
import { computeContractDuration } from './affilies_fields.js'

function s(bold, bg='FFFFFF', fg='111928', align='left', sz=10) {
  return {
    font: { name:'Calibri', bold, sz, color:{rgb:fg} },
    fill: { patternType:'solid', fgColor:{rgb:bg.replace('#','')} },
    alignment: { horizontal:align, vertical:'center', wrapText:true },
    border: { top:{style:'thin',color:{rgb:'E5E7EB'}}, bottom:{style:'thin',color:{rgb:'E5E7EB'}}, left:{style:'thin',color:{rgb:'E5E7EB'}}, right:{style:'thin',color:{rgb:'E5E7EB'}} },
  }
}

function appendSheet(wb, headers, rows, title, color) {
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows])
  const r = XLSX.utils.decode_range(ws['!ref'])
  for (let c = r.s.c; c <= r.e.c; c++) {
    const a = XLSX.utils.encode_cell({r:0,c})
    if (ws[a]) ws[a].s = s(true, color, 'FFFFFF', 'center')
  }
  for (let ri = 1; ri <= r.e.r; ri++) {
    for (let ci = r.s.c; ci <= r.e.c; ci++) {
      const a = XLSX.utils.encode_cell({r:ri,c:ci})
      if (!ws[a]) ws[a] = {v:'',t:'s'}
      ws[a].s = s(false, ri%2===0?'F9FAFB':'FFFFFF','111928', ci===0?'left':'center')
    }
  }
  ws['!cols'] = Array(headers.length).fill({wch:18})
  XLSX.utils.book_append_sheet(wb, ws, title)
}

export function generateAffilieExcel(affilie, details) {
  const wb = XLSX.utils.book_new()
  const date = new Date().toLocaleDateString('fr-MA')
  const duree = computeContractDuration(affilie?.date_debut, affilie?.date_fin)

  // ── Onglet 1 : Fiche identification ──────────────────────────────────
  const idRows = [
    ['FICHE AFFILIÉ GSMI', ''],
    [`Généré le : ${date}`, ''],
    [''],
    ['Nom et prénom :',        affilie?.nom || '—'],
    ['Email :',                 affilie?.email || '—'],
    ['Grade académique :',      affilie?.grade || '—'],
    ['Statut d\'affiliation :', affilie?.statut_affilie || '—'],
    ['Axe d\'affectation :',    affilie?.axe_affectation || '—'],
    ['Année académique :',      affilie?.annee_academique || '—'],
    ['Date de début contrat :', affilie?.date_debut || '—'],
    ['Date de fin contrat :',   affilie?.date_fin || '—'],
    ['Durée du contrat :',      duree || '—'],
    [''],
    ['Tâches convenues dans le contrat :', ''],
    [affilie?.taches_contrat || '—', ''],
  ]
  const ws1 = XLSX.utils.aoa_to_sheet(idRows)
  ws1['A1'].s = s(true,'0D1B2A','FFFFFF','left',14)
  idRows.forEach((row,i) => {
    const a = `A${i+1}`
    if (ws1[a] && !ws1[a].s) {
      const isLbl = String(row[0]||'').endsWith(':')
      ws1[a].s = s(isLbl, isLbl?'F0F4FF':'FFFFFF', '111928', 'left')
    }
    const b = `B${i+1}`
    if (ws1[b]) ws1[b].s = s(false,'FFFFFF','374151','left')
  })
  ws1['!cols'] = [{wch:32},{wch:50}]
  XLSX.utils.book_append_sheet(wb, ws1, '🪪 Identification')

  // ── Onglet 2 : Affectation projets ───────────────────────────────────
  const affRows = (details?.affectation_projets||[]).map(r=>[r.num_as||'',r.intitule||'',r.pourcentage||0])
  appendSheet(wb, ['Numéro AS','Intitulé du projet','Affectation (%)'], affRows, '📌 Affectation', '057A55')

  // ── Onglet 3 : Formation ─────────────────────────────────────────────
  const formRows = (details?.affilie_form_detail||[]).map(r=>[r.module||'',r.heures||0,r.periode||'',r.filiere||'',r.annee||''])
  appendSheet(wb, ['Module','Heures','Période','Filière','Année académique'], formRows, '🎓 Formation', '5521B5')

  // ── Onglet 4 : Prestations ───────────────────────────────────────────
  const prestRows = (details?.affilie_prest_detail||[]).map(r=>[r.annee||'',r.intitule||'',r.type||'',r.client||'',r.jours||0,r.tarif||0,r.montant||0,r.statut||''])
  appendSheet(wb, ['Année','Mission','Type','Client','Jours','Tarif/j','Montant (MAD)','Statut'], prestRows, '💼 Prestations', 'B45309')

  // ── Onglet 5 : Publications UM6P ─────────────────────────────────────
  const pubRows = (details?.affilie_pub_detail||[]).map(r=>[r.authors||'',r.title||'',r.doi||'',r.source||'',r.year||'',r.statut_pub||'',r.quartile||'',r.first_author||'',r.citations||0,r.impact_factor||'',r.affiliation_um6p||''])
  appendSheet(wb, ['Auteurs','Titre','DOI','Journal','Année','Statut','Quartile','1er auteur','Citations','Impact Factor','Affiliation UM6P'], pubRows, '🔬 Publications', '047481')

  // ── Onglet 6 : Rayonnement ────────────────────────────────────────────
  const rayRows = (details?.affilie_ray_detail||[]).map(r=>[r.annee||'',r.categorie||'',r.titre||'',r.partenaire||'',r.trl||'',r.statut||''])
  appendSheet(wb, ['Année','Catégorie','Titre','Partenaire','TRL','Statut'], rayRows, '🌍 Rayonnement', '5521B5')

  const fn = `GSMI_Affilie_${(affilie?.nom||'sans_nom').replace(/\s+/g,'_')}.xlsx`
  XLSX.writeFile(wb, fn)
  return fn
}

// ── Export consolidé pour la Direction (tous les affiliés) ────────────────
export function generateAffiliesConsolidatedExcel(affiliesList) {
  const wb = XLSX.utils.book_new()
  const headers = ['Nom','Email','Grade','Statut','Axe','Année','Début','Fin','Durée']
  const rows = affiliesList.map(a => [
    a.nom||'', a.email||'', a.grade||'', a.statut_affilie||'', a.axe_affectation||'',
    a.annee_academique||'', a.date_debut||'', a.date_fin||'', computeContractDuration(a.date_debut, a.date_fin),
  ])
  appendSheet(wb, headers, rows, '🪪 Liste Affiliés', '0D1B2A')
  XLSX.writeFile(wb, `GSMI_Affilies_Consolidation_${new Date().toISOString().slice(0,10)}.xlsx`)
}
