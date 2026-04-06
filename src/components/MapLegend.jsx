import React, { useState } from 'react'

const S = {
  sectionTitle: {
    fontSize: 11, color: '#64748b', textTransform: 'uppercase',
    letterSpacing: '0.08em', fontWeight: 600, marginBottom: 6,
  },
  item: { color: '#cbd5e1', fontSize: 13 },
}

function SectionTitle({ children }) {
  return <div style={S.sectionTitle}>{children}</div>
}

function LineItem({ color, dash, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
      <svg width="32" height="8" style={{ flexShrink: 0 }}>
        <line x1="0" y1="4" x2="32" y2="4"
          stroke={color} strokeWidth="4"
          strokeDasharray={dash || 'none'}
          strokeLinecap="round" />
      </svg>
      <span style={S.item}>{label}</span>
    </div>
  )
}

function DotItem({ fill, border, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
      <svg width="18" height="18" style={{ flexShrink: 0 }}>
        <circle cx="9" cy="9" r="7" fill={fill} stroke={border || '#0f172a'} strokeWidth="2" />
      </svg>
      <span style={S.item}>{label}</span>
    </div>
  )
}

export default function MapLegend() {
  const [open, setOpen] = useState(() => window.innerWidth > 640)

  return (
    <div className="map-legend-anchor">
      {open && (
        <div
          data-ob-anchor="legend"
          style={{
            background: 'rgba(10,18,40,0.93)', border: '1px solid #2a4060',
            borderRadius: 10, padding: '12px 14px', width: 218,
            boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <div style={{ fontSize: 13, color: '#94a3b8', textTransform: 'uppercase',
            letterSpacing: '0.08em', marginBottom: 10, fontWeight: 600 }}>
            Légende
          </div>

          {/* Tronçons */}
          <div style={{ marginBottom: 10 }}>
            <SectionTitle>Tronçons — largeur utile</SectionTitle>
            <LineItem color="#22c55e" label="Accessible (≥ 140 cm)" />
            <LineItem color="#f97316" label="Difficile (90–140 cm)" />
            <LineItem color="#ef4444" label="Inaccessible (< 90 cm)" />
          </div>

          {/* Traversées */}
          <div style={{ borderTop: '1px solid #1e293b', paddingTop: 8, marginBottom: 10 }}>
            <SectionTitle>Traversées — bandes blanches</SectionTitle>
            <LineItem color="#06b6d4" dash="10 4" label="Présentes" />
            <LineItem color="#f97316" dash="10 4" label="Absentes" />
          </div>

          {/* Escaliers / Rampes */}
          <div style={{ borderTop: '1px solid #1e293b', paddingTop: 8, marginBottom: 10 }}>
            <SectionTitle>Équipements</SectionTitle>
            <LineItem color="#f59e0b" dash="4 3" label="Escalier" />
            <LineItem color="#10b981" dash="8 3" label="Rampe" />
          </div>

          {/* Nœuds */}
          <div style={{ borderTop: '1px solid #1e293b', paddingTop: 8, marginBottom: 10 }}>
            <SectionTitle>Nœuds — ressaut</SectionTitle>
            <DotItem fill="#22c55e" label="Sans ressaut (0 cm)" />
            <DotItem fill="#f97316" label="Ressaut faible (≤ 2 cm)" />
            <DotItem fill="#ef4444" label="Ressaut fort (> 2 cm)" />
          </div>

          {/* Obstacles */}
          <div style={{ borderTop: '1px solid #1e293b', paddingTop: 8 }}>
            <SectionTitle>Obstacles</SectionTitle>
            <DotItem fill="#ef4444" border="#fff" label="Obstacle physique" />
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen(o => !o)}
        style={{
          background: open ? 'rgba(30, 80, 160, 0.7)' : 'rgba(10, 18, 40, 0.92)',
          border: `1px solid ${open ? '#4a7abf' : '#2a4060'}`,
          borderRadius: 8, color: '#7eb3ff',
          padding: '7px 12px', cursor: 'pointer', fontSize: 13, fontWeight: 600,
          backdropFilter: 'blur(6px)', boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
          whiteSpace: 'nowrap',
        }}
      >
        {open ? '✕ Légende' : '≡ Légende'}
      </button>
    </div>
  )
}
