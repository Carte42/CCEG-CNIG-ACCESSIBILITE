import React, { useRef, useEffect, useState, useCallback } from 'react'
import ReactDOM from 'react-dom'
import {
  MapContainer,
  TileLayer,
  GeoJSON,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import FeaturePanel from './FeaturePanel.jsx'
import MapLegend from './MapLegend.jsx'
import {
  GOOGLE_SAT_URL, IGN_WMTS_URL, IGN_LAYER_2024,
  MAP_CENTER, MAP_ZOOM, DEMO_BBOX, DEMO_CLIENT,
} from '../config.js'

// Fix icônes Leaflet cassées par Vite — NE PAS SUPPRIMER
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).href,
  iconUrl:       new URL('leaflet/dist/images/marker-icon.png',   import.meta.url).href,
  shadowUrl:     new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).href,
})

const OSM_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'

// ── Style features selon scénario ────────────────────────────────────────────
// Retourner null = feature masquée (non cliquable)
function featureStyle(feature, scenario, showPrix2) {
  const props = feature?.properties || {}
  const inondable = props[`inondable_${scenario}`]
  const isPrix2 = props.categorie_cctp === 'mobilisable_prix2'

  if (isPrix2 && !showPrix2) return null

  const color = inondable
    ? { fillColor: '#ef4444', color: '#b91c1c' }
    : { fillColor: '#22c55e', color: '#15803d' }

  return isPrix2
    ? { ...color, weight: 1.5, fillOpacity: 0.35, dashArray: '6 4' }
    : { ...color, weight: 2,   fillOpacity: 0.55 }
}

// ── Panneau flottant ancré à un point géographique ────────────────────────────
function FloatingPanel({ latlng, wrapperRef, children }) {
  const map = useMap()
  const [pos, setPos] = useState(null)

  const update = useCallback(() => {
    if (!latlng || !wrapperRef.current) return
    const pt = map.latLngToContainerPoint(latlng)
    const W = wrapperRef.current.clientWidth
    const H = wrapperRef.current.clientHeight
    const PANEL_W = 308, PANEL_H = 420
    setPos({
      left: Math.min(pt.x + 16, W - PANEL_W - 8),
      top:  Math.min(Math.max(pt.y - 20, 8), H - PANEL_H - 8),
    })
  }, [map, latlng, wrapperRef])

  useMapEvents({ move: update, zoom: update, moveend: update, zoomend: update })
  useEffect(() => { update() }, [update])

  if (!pos || !latlng || !wrapperRef.current) return null

  return ReactDOM.createPortal(
    <div className="map-feature-panel" style={{ top: pos.top, left: pos.left, right: 'auto' }}>
      {children}
    </div>,
    wrapperRef.current
  )
}

// Masque inversé : couvre le monde sauf la DEMO_BBOX
const [bS, bW, bN, bE] = DEMO_BBOX
const BBOX_MASK = {
  type: 'Feature',
  geometry: {
    type: 'Polygon',
    coordinates: [
      [[-180, -90], [180, -90], [180, 90], [-180, 90], [-180, -90]],
      [[bW, bS], [bW, bN], [bE, bN], [bE, bS], [bW, bS]],
    ],
  },
  properties: {},
}

const BBOX_BORDER = {
  type: 'Feature',
  geometry: {
    type: 'LineString',
    coordinates: [[bW, bS], [bW, bN], [bE, bN], [bE, bS], [bW, bS]],
  },
  properties: {},
}

function MapClickHandler({ onBackgroundClick }) {
  useMapEvents({ click: () => onBackgroundClick?.() })
  return null
}

const BASEMAPS = [
  { id: 'osm',  icon: '🗺', label: 'OSM' },
  { id: 'ign',  icon: '📷', label: 'IGN 2024' },
  { id: 'gsat', icon: '🛰', label: 'Satellite' },
]

export default function MapView({
  features = [],
  selectedFeature,
  clickLatlng,
  onSelectFeature,
  basemap,
  onBasemapChange,
  onCloseFeature,
  scenario,
  showPrix2,
  onTogglePrix2,
}) {
  const wrapperRef = useRef(null)

  return (
    <div ref={wrapperRef} style={{ position: 'relative', height: '100%', width: '100%' }}>
      <MapContainer center={MAP_CENTER} zoom={MAP_ZOOM} style={{ height: '100%', width: '100%' }}>

        {/* ── Fonds de plan ── */}
        {basemap === 'osm' && (
          <TileLayer className="osm-faded" url={OSM_URL} attribution="© OpenStreetMap" />
        )}
        {basemap === 'ign' && (
          <TileLayer url={IGN_WMTS_URL(IGN_LAYER_2024)} attribution="© IGN" />
        )}
        {basemap === 'gsat' && (
          <TileLayer url={GOOGLE_SAT_URL} attribution="© Google" maxNativeZoom={20} maxZoom={22} />
        )}

        {/* ── Masque + bordure zone démo ── */}
        {DEMO_CLIENT && (
          <GeoJSON
            data={BBOX_MASK}
            style={{ fillColor: '#060c1e', color: '#060c1e', fillOpacity: 0.6, weight: 0 }}
          />
        )}
        {DEMO_CLIENT && (
          <GeoJSON
            data={BBOX_BORDER}
            style={{ color: '#f0c040', weight: 2.5, dashArray: '6 3', fill: false, opacity: 0.85 }}
          />
        )}

        {/* ── Couche features (key force remount au changement de scénario) ── */}
        <GeoJSON
          key={`${scenario}-${showPrix2}-${features.length}`}
          data={{ type: 'FeatureCollection', features }}
          style={f => featureStyle(f, scenario, showPrix2) || { fillOpacity: 0, weight: 0 }}
          onEachFeature={(f, layer) => {
            if (!featureStyle(f, scenario, showPrix2)) {
              layer.options.interactive = false
              return
            }
            layer.on('click', e => {
              L.DomEvent.stopPropagation(e)
              onSelectFeature?.(f, e.latlng)
            })
          }}
        />

        {/* ── Panneau feature sélectionnée ── */}
        {selectedFeature && clickLatlng && (
          <FloatingPanel latlng={clickLatlng} wrapperRef={wrapperRef}>
            <FeaturePanel
              feature={selectedFeature}
              scenario={scenario}
              onClose={onCloseFeature}
            />
          </FloatingPanel>
        )}

        <MapClickHandler onBackgroundClick={onCloseFeature} />
      </MapContainer>
      <MapLegend showPrix2={showPrix2} onTogglePrix2={onTogglePrix2} />

      {/* ── Sélecteur fonds de plan ── */}
      <div className="basemap-switcher">
        {BASEMAPS.map(b => (
          <button
            key={b.id}
            className={`basemap-switch-btn${basemap === b.id ? ' active' : ''}`}
            onClick={() => onBasemapChange(b.id)}
          >
            <span className="basemap-switch-icon">{b.icon}</span>
            {b.label}
          </button>
        ))}
      </div>
    </div>
  )
}
