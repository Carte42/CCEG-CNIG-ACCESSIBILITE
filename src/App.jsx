import React, { useState, useEffect } from 'react'
import MapView from './components/MapView.jsx'
import Sidebar from './components/Sidebar.jsx'
import Onboarding from './components/Onboarding.jsx'
import { DEMO_CLIENT } from './config.js'

// ── Persistance localStorage ─────────────────────────────────────────────────
// Renommer la clé selon le projet pour éviter les conflits entre démos
const LS_KEY = 'template_overrides'

function loadOverrides() {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}') }
  catch { return {} }
}

function saveOverrides(ov) {
  localStorage.setItem(LS_KEY, JSON.stringify(ov))
}

export default function App() {
  const [features, setFeatures]       = useState([])
  const [loading, setLoading]         = useState(true)
  const [overrides, setOverrides]     = useState(loadOverrides)
  const [selectedId, setSelectedId]   = useState(null)
  const [clickLatlng, setClickLatlng] = useState(null)
  const [basemap, setBasemap]         = useState('osm')
  const [scenario, setScenario]       = useState('t100')
  const [showPrix2, setShowPrix2]     = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // ── Chargement features ──────────────────────────────────────────────────
  useEffect(() => {
    fetch('./data/features.geojson')
      .then(r => r.json())
      .then(gj => {
        const feats = (gj.features || [])
          .filter(f => f.properties?.categorie_cctp !== 'exclure')
          .map(f => ({
            ...f,
            properties: { ...f.properties, _id: String(f.properties?.id || Math.random()) },
          }))
        setFeatures(feats)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // ── Fusion overrides localStorage ────────────────────────────────────────
  const featuresWithOverrides = features.map(f => {
    const ov = overrides[f.properties._id]
    if (!ov) return f
    return { ...f, properties: { ...f.properties, ...ov } }
  })

  const selectedFeature = selectedId != null
    ? featuresWithOverrides.find(f => f.properties._id === selectedId) ?? null
    : null

  function handleEdit(id, patch) {
    const next = { ...overrides, [id]: { ...(overrides[id] || {}), ...patch } }
    setOverrides(next)
    saveOverrides(next)
  }

  function handleExport() {
    const gj = {
      type: 'FeatureCollection',
      features: featuresWithOverrides.map(({ properties: { _id, ...rest }, ...f }) => ({ ...f, properties: rest })),
    }
    const blob = new Blob([JSON.stringify(gj, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    Object.assign(document.createElement('a'), { href: url, download: 'features_export.geojson' }).click()
    URL.revokeObjectURL(url)
  }

  function handleClose() {
    setSelectedId(null)
    setClickLatlng(null)
  }

  if (loading) return <div className="loading">Chargement…</div>

  return (
    <div className="app">
      <Onboarding />
      {/* Overlay mobile pour fermer la sidebar */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
      {/* Bouton hamburger mobile */}
      <button className="sidebar-toggle" onClick={() => setSidebarOpen(o => !o)} aria-label="Menu">☰</button>
      <Sidebar
        features={featuresWithOverrides}
        scenario={scenario}
        onScenarioChange={setScenario}
        showPrix2={showPrix2}
        onTogglePrix2={() => setShowPrix2(v => !v)}
        onExport={handleExport}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="map-container">
        <MapView
          features={featuresWithOverrides}
          selectedFeature={selectedFeature}
          clickLatlng={clickLatlng}
          onSelectFeature={(f, latlng) => { setSelectedId(f.properties._id); setClickLatlng(latlng) }}
          basemap={basemap}
          onBasemapChange={setBasemap}
          onCloseFeature={handleClose}
          scenario={scenario}
          showPrix2={showPrix2}
          onTogglePrix2={() => setShowPrix2(v => !v)}
          onEditFeature={handleEdit}
        />
      </div>
    </div>
  )
}
