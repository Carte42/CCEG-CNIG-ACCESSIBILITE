import React, { useState, useEffect } from 'react'
import MapView from './components/MapView.jsx'
import Sidebar from './components/Sidebar.jsx'
import Onboarding from './components/Onboarding.jsx'

const LAYER_IDS = ['troncons', 'noeuds', 'traversees', 'escaliers', 'rampes', 'obstacles']

export default function App() {
  const [layers, setLayers] = useState({
    troncons: [], noeuds: [], traversees: [],
    escaliers: [], rampes: [], obstacles: [],
  })
  const [loading, setLoading]         = useState(true)
  const [visibility, setVisibility]   = useState({
    troncons: true, noeuds: true, traversees: true,
    escaliers: true, rampes: true, obstacles: true,
  })
  const [selected, setSelected]       = useState(null)  // { feature, classe, latlng }
  const [basemap, setBasemap]         = useState('osm')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    let pending = LAYER_IDS.length
    const next = {}

    function done() {
      pending--
      if (pending === 0) {
        setLayers(next)
        setLoading(false)
      }
    }

    LAYER_IDS.forEach(id => {
      fetch(`./data/${id}.geojson`)
        .then(r => { if (!r.ok) throw new Error(r.status); return r.json() })
        .then(gj => {
          next[id] = (gj.features || [])
            .filter(f => f.geometry != null)
            .map(f => ({ ...f, properties: { ...f.properties, _classe: id } }))
        })
        .catch(err => {
          console.error(`Failed to load ${id}:`, err)
          next[id] = []
        })
        .finally(done)
    })
  }, [])

  function handleToggleLayer(id) {
    setVisibility(v => ({ ...v, [id]: !v[id] }))
  }

  function handleSelect(feature, classe, latlng) {
    setSelected({ feature, classe, latlng })
  }

  function handleClose() {
    setSelected(null)
  }

  if (loading) return <div className="loading">Chargement des données d'accessibilité…</div>

  return (
    <div className="app">
      <Onboarding />
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
      <button className="sidebar-toggle" onClick={() => setSidebarOpen(o => !o)} aria-label="Menu">☰</button>
      <Sidebar
        layers={layers}
        visibility={visibility}
        onToggleLayer={handleToggleLayer}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="map-container">
        <MapView
          layers={layers}
          visibility={visibility}
          selected={selected}
          onSelect={handleSelect}
          onClose={handleClose}
          basemap={basemap}
          onBasemapChange={setBasemap}
        />
      </div>
    </div>
  )
}
