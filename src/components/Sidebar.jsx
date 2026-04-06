import React from 'react'

const LAYER_META = {
  troncons:  { label: 'Tronçons de cheminement', icon: '━', color: '#3b82f6' },
  noeuds:    { label: 'Nœuds de cheminement',    icon: '◉', color: '#a78bfa' },
  traversees:{ label: 'Traversées',              icon: '⇄', color: '#06b6d4' },
  escaliers: { label: 'Escaliers',               icon: '⊟', color: '#f59e0b' },
  rampes:    { label: 'Rampes',                  icon: '⤴', color: '#10b981' },
  obstacles: { label: 'Obstacles',               icon: '⚠', color: '#ef4444' },
}

function tronconStats(feats) {
  const withW = feats.filter(f => f.properties?.largeurUtile != null)
  return {
    conf: withW.filter(f => f.properties.largeurUtile >= 140).length,
    gene: withW.filter(f => f.properties.largeurUtile >= 90 && f.properties.largeurUtile < 140).length,
    inad: withW.filter(f => f.properties.largeurUtile < 90).length,
    total: feats.length,
  }
}

function noeudStats(feats) {
  const withR = feats.filter(f => f.properties?.hauteurRessaut != null)
  return {
    conf: withR.filter(f => f.properties.hauteurRessaut === 0).length,
    tol:  withR.filter(f => f.properties.hauteurRessaut > 0 && f.properties.hauteurRessaut <= 2).length,
    nc:   withR.filter(f => f.properties.hauteurRessaut > 2).length,
    total: feats.length,
  }
}

function LayerToggle({ meta, visible, count, onToggle }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
        <span style={{ color: meta.color, fontSize: 15, width: 18, textAlign: 'center', flexShrink: 0 }}>{meta.icon}</span>
        <span style={{ fontSize: 12, color: visible ? '#c8d8f0' : '#556080', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{meta.label}</span>
        <span style={{ fontSize: 11, color: '#556080', marginLeft: 'auto', flexShrink: 0 }}>{count}</span>
      </div>
      <div onClick={onToggle} style={{
        position: 'relative', width: 34, height: 18, flexShrink: 0, cursor: 'pointer',
        background: visible ? meta.color : '#334155', borderRadius: 9, transition: 'background 0.2s',
        border: `1px solid ${visible ? meta.color : '#475569'}`,
      }}>
        <div style={{
          position: 'absolute', top: 2, left: visible ? 16 : 2,
          width: 12, height: 12, background: '#fff', borderRadius: '50%',
          transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
        }} />
      </div>
    </div>
  )
}

function StatRow({ color, label, value, total }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
        <span style={{ fontSize: 11, color: '#8899bb' }}>{label}</span>
        <span style={{ fontSize: 11, fontWeight: 700, color }}>
          {value} <span style={{ color: '#556080', fontWeight: 400 }}>({pct}%)</span>
        </span>
      </div>
      <div style={{ height: 3, background: '#1e293b', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 2, transition: 'width 0.4s' }} />
      </div>
    </div>
  )
}

export default function Sidebar({ layers, visibility, onToggleLayer, isOpen, onClose }) {
  const tc = tronconStats(layers.troncons)
  const nc = noeudStats(layers.noeuds)

  return (
    <div className={`sidebar${isOpen ? ' sidebar--open' : ''}`}>
      <div className="sidebar-handle" onClick={onClose} />

      <div className="header">
        <div style={{
          width: 36, height: 36, borderRadius: 6, flexShrink: 0,
          background: '#1e3a6a', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, color: '#7eb3ff', fontWeight: 700,
        }}>C</div>
        <h1>
          Accessibilité — Cheminements
          <span>Démo Carte42 · Standard CNIG</span>
        </h1>
      </div>

      <hr className="divider" />

      {/* Couches */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        <div className="section-label">Couches</div>
        {Object.entries(LAYER_META).map(([id, meta]) => (
          <LayerToggle key={id} meta={meta} visible={visibility[id]}
            count={layers[id]?.length ?? 0} onToggle={() => onToggleLayer(id)} />
        ))}
      </div>

      <hr className="divider" />

      {/* Stats tronçons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        <div className="section-label" data-ob-anchor="stats">Tronçons — largeur utile</div>
        <StatRow color="#22c55e" label="Accessible ≥ 140 cm"   value={tc.conf} total={tc.total} />
        <StatRow color="#f97316" label="Difficile 90–140 cm"  value={tc.gene} total={tc.total} />
        <StatRow color="#ef4444" label="Inaccessible < 90 cm" value={tc.inad} total={tc.total} />
      </div>

      <hr className="divider" />

      {/* Stats nœuds */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        <div className="section-label">Nœuds — hauteur de ressaut</div>
        <StatRow color="#22c55e" label="Sans ressaut (0 cm)"    value={nc.conf} total={nc.total} />
        <StatRow color="#f97316" label="Ressaut faible ≤ 2 cm" value={nc.tol}  total={nc.total} />
        <StatRow color="#ef4444" label="Ressaut fort > 2 cm"   value={nc.nc}   total={nc.total} />
      </div>

      <hr className="divider" />

      {/* Export */}
      <div data-ob-anchor="export">
        <a className="export-btn" href="./qaccess.gpkg" download="qaccess.gpkg"
          style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>
          ⬇ Télécharger les données (GeoPackage)
        </a>
      </div>

      <div className="about-section">
        <details>
          <summary>À propos</summary>
          <div className="about-content">
            <p>Données issues du jeu de données gabarit CNIG Accessibilité v2021-10 (GeoPackage de référence fourni par le CNIG).</p>
            <p>Source : <code>qaccess.gpkg</code> (EPSG:2154 → WGS84).</p>
            <p style={{
              marginTop: 10, padding: '8px 10px',
              background: 'rgba(251,146,60,0.08)', border: '1px solid rgba(251,146,60,0.3)',
              borderRadius: 5, fontSize: 11, lineHeight: 1.5,
              color: '#94a3b8', fontStyle: 'italic',
            }}>
              ⚠ Interface de démonstration — données non finalisées.
            </p>
          </div>
        </details>
      </div>
    </div>
  )
}
