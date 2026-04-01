import React from 'react'
import { DEMO_CLIENT } from '../config.js'

// Adapter les couleurs aux classes du projet
const CLASSE_COLORS = {
  refuge_territorial:            '#16a34a',
  refuge_communal:               '#4ade80',
  refuge_local:                  '#86efac',
  aire_exposee:                  '#ef4444',
  mobilisable_sous_conditions:   '#f97316',
}

export default function FeaturePanel({ feature, scenario, onClose }) {
  if (!feature) return null
  const p = feature.properties || {}
  const inondable = p[`inondable_${scenario}`]
  const classeColor = CLASSE_COLORS[p.classe_finale] || '#8899bb'

  // Chemin PDF : adapté au nommage des fiches (ex: PKC_001_nom-parking.pdf)
  const ficheUrl = p.id ? `./fiches/${p.id}.pdf` : null

  return (
    <div style={{
      background: '#0d1b38',
      borderRadius: 10,
      border: '1px solid #2a4060',
      width: 300,
      boxShadow: '0 4px 20px rgba(0,0,0,0.6)',
      overflow: 'hidden',
    }}>
      {/* ── Header ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 12px', borderBottom: '1px solid #1e3050',
        background: inondable ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.08)',
      }}>
        <div style={{
          fontSize: 13, fontWeight: 700,
          color: inondable ? '#f87171' : '#4ade80',
          textTransform: 'uppercase', letterSpacing: '0.05em',
        }}>
          {DEMO_CLIENT
            ? (inondable ? "Objet 2" : "Objet 1")
            : (p.classe_label || p.classe_finale || 'Objet')}
        </div>
        <button onClick={onClose} style={{
          background: 'none', border: 'none', color: '#5577aa',
          cursor: 'pointer', fontSize: 16, lineHeight: 1,
        }}>✕</button>
      </div>

      {/* ── Corps ── */}
      <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#e0e8ff', lineHeight: 1.3 }}>
          {p.nom || p.id || '—'}
        </div>

        {p.commune && (
          <div style={{ fontSize: 13, color: '#8899bb' }}>{p.commune}</div>
        )}

        {/* Classe (mode travail uniquement) */}
        {!DEMO_CLIENT && p.classe_label && (
          <div style={{
            display: 'inline-block', padding: '2px 8px', borderRadius: 12,
            fontSize: 12, fontWeight: 600, color: classeColor,
            background: `${classeColor}18`, border: `1px solid ${classeColor}40`,
          }}>
            {p.classe_label}
          </div>
        )}

        {/* Capacité */}
        {p.capacite_places != null && (
          <div style={{ fontSize: 13, color: '#7eb3ff' }}>
            {p.capacite_places} places
          </div>
        )}

        {/* Justification */}
        {p.justif_finale && (
          <div style={{
            fontSize: 12, color: '#9aabb8', lineHeight: 1.5,
            borderTop: '1px solid #1e3050', paddingTop: 8,
          }}>
            {p.justif_finale}
          </div>
        )}

        {/* Lien fiche PDF */}
        {ficheUrl && (
          <a
            href={ficheUrl}
            download
            style={{
              display: 'block', textAlign: 'center', marginTop: 4,
              background: 'rgba(126,179,255,0.1)', border: '1px solid #2a4a7a',
              borderRadius: 6, padding: '7px 10px', color: '#7eb3ff',
              textDecoration: 'none', fontSize: 13, fontWeight: 600,
            }}
          >
            ⬇ Télécharger la fiche PDF
          </a>
        )}
      </div>
    </div>
  )
}
