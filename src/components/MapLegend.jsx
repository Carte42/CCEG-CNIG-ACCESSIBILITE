import React, { useState } from 'react'
import { DEMO_CLIENT } from '../config.js'

const S = {
  sectionTitle: {
    fontSize: 12, color: '#64748b', textTransform: 'uppercase',
    letterSpacing: '0.08em', fontWeight: 600, marginBottom: 6,
  },
  item: { color: '#cbd5e1', fontSize: 14 },
}

function SectionTitle({ children }) {
  return <div style={S.sectionTitle}>{children}</div>
}

function Item({ svg, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
      {svg}
      <span style={S.item}>{label}</span>
    </div>
  )
}

export default function MapLegend({ showPrix2, onTogglePrix2 }) {
  const [open, setOpen] = useState(() => window.innerWidth > 640)

  return (
    <div className="map-legend-anchor">
      {/* Panneau légende */}
      {open && (
        <div
          data-ob-anchor="legend"
          style={{
            background: 'rgba(10,18,40,0.92)', border: '1px solid #2a4060',
            borderRadius: 10, padding: '12px 16px', width: 232,
            boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <div style={{ fontSize: 16, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10, fontWeight: 600 }}>
            Légende
          </div>

          {/* Périmètre zone démo */}
          {DEMO_CLIENT && (
            <div style={{ marginBottom: 10 }}>
              <Item
                svg={<svg width="36" height="12"><line x1="0" y1="6" x2="36" y2="6" stroke="#f0c040" strokeWidth="2.5" strokeDasharray="6 3"/></svg>}
                label="Zone de démonstration"
              />
            </div>
          )}

          {DEMO_CLIENT ? (
            <>
              {/* Aires de stationnement */}
              <div style={{ borderTop: '1px solid #1e293b', paddingTop: 10, marginBottom: 10 }}>
                <SectionTitle>Aires publiques</SectionTitle>
                <Item
                  svg={<svg width="24" height="14"><rect x="1" y="1" width="22" height="12" rx="2" fill="#22c55e44" stroke="#22c55e" strokeWidth="2"/></svg>}
                  label="Objet 1"
                />
                <Item
                  svg={<svg width="24" height="14"><rect x="1" y="1" width="22" height="12" rx="2" fill="#ef444444" stroke="#ef4444" strokeWidth="2"/></svg>}
                  label="Objet 2"
                />
              </div>

              {/* Couche secondaire (prix 2) — toggle */}
              <div style={{ borderTop: '1px solid #1e293b', paddingTop: 10 }}>
                <div
                  onClick={onTogglePrix2}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', marginBottom: 8 }}
                >
                  <span style={{ ...S.item, fontWeight: 600, color: showPrix2 ? '#e2e8f0' : '#64748b' }}>
                    Mobilisable (prix 2)
                  </span>
                  {/* Toggle switch */}
                  <div style={{
                    position: 'relative', width: 36, height: 20, flexShrink: 0,
                    background: showPrix2 ? '#22c55e' : '#334155',
                    borderRadius: 10, transition: 'background 0.2s',
                    border: `1px solid ${showPrix2 ? '#16a34a' : '#475569'}`,
                  }}>
                    <div style={{
                      position: 'absolute', top: 2, left: showPrix2 ? 17 : 2,
                      width: 14, height: 14, background: '#fff', borderRadius: '50%',
                      transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
                    }} />
                  </div>
                </div>
                <Item
                  svg={<svg width="24" height="14"><rect x="1" y="1" width="22" height="12" rx="2" fill="#22c55e22" stroke="#22c55e" strokeWidth="1.5" strokeDasharray="6 4"/></svg>}
                  label="Objet 1"
                />
                <Item
                  svg={<svg width="24" height="14"><rect x="1" y="1" width="22" height="12" rx="2" fill="#ef444422" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="6 4"/></svg>}
                  label="Objet 2"
                />
              </div>
            </>
          ) : (
            /* Mode travail — légende simplifiée */
            <div>
              <SectionTitle>Objets</SectionTitle>
              <Item
                svg={<svg width="24" height="14"><rect x="1" y="1" width="22" height="12" rx="2" fill="#22c55e44" stroke="#22c55e" strokeWidth="2"/></svg>}
                label="Objet 1"
              />
              <Item
                svg={<svg width="24" height="14"><rect x="1" y="1" width="22" height="12" rx="2" fill="#ef444444" stroke="#ef4444" strokeWidth="2"/></svg>}
                label="Objet 2"
              />
            </div>
          )}
        </div>
      )}

      {/* Bouton toggle */}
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
