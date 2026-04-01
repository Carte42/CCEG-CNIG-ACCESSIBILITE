import React, { useState } from 'react'
import ScenarioSelector from './ScenarioSelector.jsx'
import { DEMO_CLIENT } from '../config.js'

// ── Statistiques scénario ─────────────────────────────────────────────────────
function scenarioStats(features, scenario) {
  const publics = features.filter(f => f.properties?.categorie_cctp === 'public')
  const key = `inondable_${scenario}`
  return {
    refuges:   publics.filter(f => !f.properties?.[key]).length,
    inondables: publics.filter(f =>  f.properties?.[key]).length,
    total: publics.length,
  }
}

// ── Liste des communes avec rapport PDF ───────────────────────────────────────
// Adapter selon le projet : ajouter/retirer des communes, corriger les chemins
const COMMUNES_RAPPORT = [
  // { label: 'Commune A', file: './fiches/rapport_CommuneA.pdf' },
  // { label: 'Commune B', file: './fiches/rapport_CommuneB.pdf' },
]

export default function Sidebar({
  features = [],
  scenario, onScenarioChange,
  showPrix2, onTogglePrix2,
  onExport,
  isOpen,
  onClose,
}) {
  const stats = DEMO_CLIENT ? scenarioStats(features, scenario) : null
  const [rapportOpen, setRapportOpen] = useState(false)

  return (
    <div className={`sidebar${isOpen ? ' sidebar--open' : ''}`}>
      {/* Handle mobile — tap pour fermer */}
      <div className="sidebar-handle" onClick={onClose} />
      {/* ── Header ── */}
      <div className="header">
        {/* Remplacer par le logo client : src/assets/logo.png */}
        <div style={{
          width: 36, height: 36, borderRadius: 6, flexShrink: 0,
          background: '#1e3a6a', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, color: '#7eb3ff',
        }}>C</div>
        <h1>
          {/* Adapter : titre de l'AO */}
          [Nom du projet]
          <span>[Sous-titre ou client]</span>
        </h1>
      </div>

      {DEMO_CLIENT ? (
        <>
          {/* Sélecteur de scénario */}
          <div style={{ padding: '12px 0 4px' }} data-ob-anchor="slider">
            <ScenarioSelector value={scenario} onChange={onScenarioChange} />
          </div>

          {/* Compteur scénario */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '4px 0', fontSize: 21, color: '#8899bb' }}>
            <div>
              <span style={{ color: '#22c55e', fontWeight: 700 }}>{stats.refuges}</span>
              {' '}objet{stats.refuges !== 1 ? 's' : ''} — classe 1
            </div>
            <div>
              <span style={{ color: '#ef4444', fontWeight: 700 }}>{stats.inondables}</span>
              {' '}objet{stats.inondables !== 1 ? 's' : ''} — classe 2
            </div>
          </div>

          <hr className="divider" />

          {/* Export données */}
          <div className="export-row">
            <button className="export-btn" onClick={onExport} data-ob-anchor="export"
              title="Télécharger les données au format GeoJSON">
              ⬇ Télécharger les données
            </button>
          </div>

          {/* Rapports par commune (désactiver si pas de rapport) */}
          {COMMUNES_RAPPORT.length > 0 && (
            <div style={{ position: 'relative', marginTop: 8 }}>
              <button
                className="export-btn"
                onClick={() => setRapportOpen(o => !o)}
                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <span>⬇ Rapport par commune</span>
                <span style={{ marginLeft: 8, fontSize: 11 }}>{rapportOpen ? '▴' : '▾'}</span>
              </button>
              {rapportOpen && (
                <ul style={{
                  position: 'absolute', top: '100%', left: 0, right: 0,
                  margin: 0, padding: '4px 0', listStyle: 'none',
                  background: '#1e293b', border: '1px solid #334155',
                  borderRadius: '0 0 6px 6px', zIndex: 200,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                }}>
                  {COMMUNES_RAPPORT.map(({ label, file }) => (
                    <li key={label}>
                      <a
                        href={file} download
                        style={{ display: 'block', padding: '8px 14px', color: '#e2e8f0', textDecoration: 'none', fontSize: 13 }}
                        onMouseEnter={e => e.currentTarget.style.background = '#334155'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        onClick={() => setRapportOpen(false)}
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </>
      ) : (
        <>
          {/* Mode travail */}
          <div className="counter" data-ob-anchor="slider">
            <strong>{features.filter(f => f.properties?.categorie_cctp === 'public').length}</strong> aires publiques
          </div>
          <hr className="divider" />
          <div className="export-row">
            <button className="export-btn" onClick={onExport} data-ob-anchor="export"
              title="Télécharger les données au format GeoJSON">
              ⬇ Télécharger les données
            </button>
          </div>
        </>
      )}

      {/* ── À propos ── */}
      <div className="about-section">
        <details>
          <summary>À propos</summary>
          <div className="about-content">
            {/* Adapter les sources et le contexte du projet */}
            <p>Démonstration Carte42 — à compléter selon le projet.</p>
            <p>Sources : OSM, BD TOPO IGN, orthophotos 2024</p>
            <p style={{
              marginTop: 10, padding: '8px 10px',
              background: 'rgba(251,146,60,0.08)', border: '1px solid rgba(251,146,60,0.3)',
              borderRadius: 5, fontSize: 11, lineHeight: 1.5,
              color: '#94a3b8', fontStyle: 'italic',
            }}>
              ⚠ Les résultats présentés sont établis à des fins de démonstration uniquement.
              Ils ne constituent pas des résultats finaux ni des recommandations opérationnelles.
            </p>
          </div>
        </details>
      </div>
    </div>
  )
}
