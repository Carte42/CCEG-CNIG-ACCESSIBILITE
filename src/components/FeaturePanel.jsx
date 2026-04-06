import React from 'react'

// ── Conformité badges ─────────────────────────────────────────────────────────
const BADGE_STYLES = {
  accessible:     { bg: 'rgba(34,197,94,0.15)',  border: '#22c55e', color: '#4ade80' },
  difficile:      { bg: 'rgba(249,115,22,0.15)', border: '#f97316', color: '#fb923c' },
  inaccessible:   { bg: 'rgba(239,68,68,0.15)',  border: '#ef4444', color: '#f87171' },
  sans_ressaut:   { bg: 'rgba(34,197,94,0.15)',  border: '#22c55e', color: '#4ade80' },
  ressaut_faible: { bg: 'rgba(249,115,22,0.15)', border: '#f97316', color: '#fb923c' },
  ressaut_fort:   { bg: 'rgba(239,68,68,0.15)',  border: '#ef4444', color: '#f87171' },
}

function Badge({ level, label }) {
  const s = BADGE_STYLES[level] || BADGE_STYLES.inadapté
  return (
    <span style={{
      display: 'inline-block', padding: '1px 7px', borderRadius: 9,
      fontSize: 11, fontWeight: 700, letterSpacing: '0.04em',
      background: s.bg, border: `1px solid ${s.border}`, color: s.color,
    }}>
      {label || level}
    </span>
  )
}

function tronconLevel(cm) {
  if (cm >= 140) return ['accessible',   '≥ 140 cm']
  if (cm >= 90)  return ['difficile',    '90–140 cm']
  return            ['inaccessible', '< 90 cm']
}
function noeudLevel(cm) {
  if (cm === 0) return ['sans_ressaut',   '0 cm']
  if (cm <= 2)  return ['ressaut_faible', `${cm} cm`]
  return          ['ressaut_fort',    `${cm} cm`]
}

// ── Ligne d'attribut ─────────────────────────────────────────────────────────
function Attr({ label, value, unit }) {
  if (value == null || value === '') return null
  const display = unit ? `${value} ${unit}` : String(value)
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, minHeight: 20 }}>
      <span style={{ fontSize: 12, color: '#64748b', flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 12, color: '#cbd5e1', textAlign: 'right', fontWeight: 500, maxWidth: '60%', wordBreak: 'break-word' }}>{display}</span>
    </div>
  )
}

function AttrBadge({ label, value, level, badgeLabel }) {
  if (value == null) return null
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, minHeight: 22 }}>
      <span style={{ fontSize: 12, color: '#64748b', flexShrink: 0 }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <span style={{ fontSize: 12, color: '#cbd5e1', fontWeight: 500 }}>{value}</span>
        <Badge level={level} label={badgeLabel} />
      </div>
    </div>
  )
}

// ── Panneaux par classe ───────────────────────────────────────────────────────
function TronconPanel({ p }) {
  const [lvl, lbl] = p.largeurUtile != null ? tronconLevel(p.largeurUtile) : [null, null]
  return (
    <>
      <Attr label="Identifiant"   value={p.idTroncon} />
      {p.largeurUtile != null && <AttrBadge label="Largeur utile" value={`${p.largeurUtile} cm`} level={lvl} badgeLabel={lbl} />}
      <Attr label="Type"          value={p.typeTroncon} />
      <Attr label="Type de sol"   value={p.typeSol} />
      <Attr label="État revêt."   value={p.etatRevetement} />
      <Attr label="Statut voie"   value={p.statutVoie} />
      <Attr label="Pente"         value={p.pente} unit="‰" />
      <Attr label="Dévers"        value={p.devers} unit="‰" />
      <Attr label="Longueur"      value={p.longueur} unit="m" />
      <Attr label="Éclairage"     value={p.eclairage} />
      <Attr label="Couvert"       value={p.couvert} />
      <Attr label="Cheminement"   value={p.idCirculation} />
    </>
  )
}

function NoeudPanel({ p }) {
  const [lvl, lbl] = p.hauteurRessaut != null ? noeudLevel(p.hauteurRessaut) : [null, null]
  const bevDisplay = p.bandeEveilVigilance
  return (
    <>
      <Attr label="Identifiant"   value={p.idNoeud} />
      {p.hauteurRessaut != null && <AttrBadge label="Ressaut" value={`${p.hauteurRessaut} cm`} level={lvl} badgeLabel={lbl} />}
      <Attr label="BEV"           value={bevDisplay} />
      <Attr label="Contrôle BEV"  value={p.controleBEV} />
      <Attr label="Larg. abaissé" value={p.abaisseLargeur} unit="cm" />
      <Attr label="Pente abaissé" value={p.abaissePente} unit="%" />
      <Attr label="B. interception" value={p.bandeInterception != null ? (p.bandeInterception ? 'Oui' : 'Non') : null} />
      <Attr label="Masque covis." value={p.masqueCovisibilite} />
      <Attr label="Altitude"      value={p.altitude} unit="m NGF" />
    </>
  )
}

function ObstaclePanel({ p }) {
  return (
    <>
      <Attr label="Identifiant"      value={p.idObstacle} />
      <Attr label="Type"             value={p.typeObstacle} />
      <Attr label="Position"         value={p.positionObstacle} />
      <Attr label="Largeur utile"    value={p.largeurUtile} unit="cm" />
      <Attr label="Haut. obs./sol"   value={p.hauteurObsPoseSol} unit="cm" />
      <Attr label="Haut. sous obs."  value={p.hauteurSousObs} unit="cm" />
      <Attr label="Long. obstacle"   value={p.longueurObstacle} unit="cm" />
      <Attr label="Rappel obstacle"  value={p.rappelObstacle} />
      <Attr label="Repérabilité vis." value={p.reperabiliteVisuelle} />
      {p.commentaire && (
        <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4, lineHeight: 1.5, borderTop: '1px solid #1e293b', paddingTop: 6 }}>
          {p.commentaire}
        </div>
      )}
    </>
  )
}

function TraverseePanel({ p }) {
  const bbLevel = p.bandesBlanches == null ? null : (p.bandesBlanches ? 'accessible' : 'inaccessible')
  const bbLabel = p.bandesBlanches == null ? null : (p.bandesBlanches ? 'Présentes' : 'Absentes')
  return (
    <>
      <Attr label="Identifiant"    value={p.idTraversee} />
      {p.bandesBlanches != null && <AttrBadge label="Bandes blanches" value="" level={bbLevel} badgeLabel={bbLabel} />}
      <Attr label="État marquage"  value={p.etatMarquage} />
      <Attr label="Éclairage"      value={p.eclairage} />
      <Attr label="Feu piétons"    value={p.feuPietons} />
      <Attr label="Aide sonore"    value={p.aideSonore} />
      <Attr label="Voies traversées" value={p.voiesTraversees} />
      <Attr label="Îlot central"   value={p.presenceIlot} />
      <Attr label="Masque covis."  value={p.masqueCovisibilite} />
      <Attr label="Pente"          value={p.pente} unit="‰" />
      <Attr label="Longueur"       value={p.longueur} unit="m" />
    </>
  )
}

function EscalierPanel({ p }) {
  return (
    <>
      <Attr label="Identifiant"     value={p.idEscalier} />
      <Attr label="Nb marches"      value={p.nbMarches} />
      <Attr label="Nb volées"       value={p.nbVoleeMarches} />
      <Attr label="Hauteur marche"  value={p.hauteurMarche} unit="cm" />
      <Attr label="Giron"           value={p.giron} unit="cm" />
      <Attr label="Largeur utile"   value={p.largeurUtile} unit="cm" />
      <Attr label="Main courante"   value={p.mainCourante} />
      <Attr label="MC continue"     value={p.mainCouranteContinue} />
      <Attr label="Prolongement MC" value={p.prolongMainCourante} />
      <Attr label="Dispositif vig." value={p.dispositifVigilance} />
      <Attr label="Contraste vis."  value={p.contrasteVisuel} />
      <Attr label="État revêt."     value={p.etatRevetement} />
    </>
  )
}

function RampePanel({ p }) {
  return (
    <>
      <Attr label="Identifiant"     value={p.idRampe} />
      <Attr label="Largeur utile"   value={p.largeurUtile} unit="cm" />
      <Attr label="Pente"           value={p.pente} unit="‰" />
      <Attr label="Dist. palier"    value={p.distPalierRepos} unit="m" />
      <Attr label="Main courante"   value={p.mainCourante} />
      <Attr label="Chasse-roue"     value={p.chasseRoue} />
      <Attr label="Aire rotation"   value={p.aireRotation} />
      <Attr label="Poids supporté"  value={p.poidsSupporte} unit="kg" />
      <Attr label="État revêt."     value={p.etatRevetement} />
    </>
  )
}

// ── Config par classe ─────────────────────────────────────────────────────────
const CLASSE_META = {
  troncons:  { label: 'Tronçon de cheminement', icon: '━', color: '#3b82f6' },
  noeuds:    { label: 'Nœud de cheminement',    icon: '◉', color: '#a78bfa' },
  obstacles: { label: 'Obstacle',               icon: '⚠', color: '#ef4444' },
  traversees:{ label: 'Traversée',              icon: '⇄', color: '#06b6d4' },
  escaliers: { label: 'Escalier',               icon: '⊟', color: '#f59e0b' },
  rampes:    { label: 'Rampe',                  icon: '⤴', color: '#10b981' },
}

function titleFor(classe, p) {
  if (classe === 'troncons')   return p.typeTroncon || p.idTroncon || 'Tronçon'
  if (classe === 'noeuds')     return `Nœud ${p.idNoeud || ''}`
  if (classe === 'obstacles')  return p.typeObstacle || 'Obstacle'
  if (classe === 'traversees') return `Traversée ${p.idTraversee || ''}`
  if (classe === 'escaliers')  return `Escalier ${p.idEscalier || ''}`
  if (classe === 'rampes')     return `Rampe ${p.idRampe || ''}`
  return 'Objet'
}

export default function FeaturePanel({ feature, classe, onClose }) {
  if (!feature) return null
  const p = feature.properties || {}
  const meta = CLASSE_META[classe] || { label: 'Objet', icon: '?', color: '#8899bb' }

  return (
    <div style={{
      background: '#0d1b38', borderRadius: 10, border: '1px solid #2a4060',
      width: 308, boxShadow: '0 4px 20px rgba(0,0,0,0.6)', overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '9px 12px', borderBottom: '1px solid #1e3050',
        background: `${meta.color}18`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ fontSize: 15, color: meta.color }}>{meta.icon}</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: meta.color,
            textTransform: 'uppercase', letterSpacing: '0.07em' }}>{meta.label}</span>
          <span style={{ fontSize: 10, color: '#64748b' }}>· CNIG</span>
        </div>
        <button onClick={onClose} style={{
          background: 'none', border: 'none', color: '#5577aa',
          cursor: 'pointer', fontSize: 16, lineHeight: 1, padding: '0 2px',
        }}>✕</button>
      </div>

      {/* Title */}
      <div style={{ padding: '9px 12px 3px', fontSize: 14, fontWeight: 700, color: '#e0e8ff', lineHeight: 1.3 }}>
        {titleFor(classe, p)}
      </div>

      {/* Attributes — scrollable if tall */}
      <div style={{ padding: '3px 12px 12px', display: 'flex', flexDirection: 'column', gap: 3,
        maxHeight: 380, overflowY: 'auto' }}>
        {classe === 'troncons'   && <TronconPanel p={p} />}
        {classe === 'noeuds'     && <NoeudPanel p={p} />}
        {classe === 'obstacles'  && <ObstaclePanel p={p} />}
        {classe === 'traversees' && <TraverseePanel p={p} />}
        {classe === 'escaliers'  && <EscalierPanel p={p} />}
        {classe === 'rampes'     && <RampePanel p={p} />}
      </div>
    </div>
  )
}
