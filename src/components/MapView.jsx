import React, { useRef, useEffect, useState, useCallback } from 'react'
import ReactDOM from 'react-dom'
import { MapContainer, TileLayer, GeoJSON, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import FeaturePanel from './FeaturePanel.jsx'
import MapLegend from './MapLegend.jsx'
import { GOOGLE_SAT_URL, IGN_WMTS_URL, IGN_LAYER_BDORTHO, MAP_CENTER, MAP_ZOOM } from '../config.js'

// Fix icônes Leaflet cassées par Vite — NE PAS SUPPRIMER
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).href,
  iconUrl:       new URL('leaflet/dist/images/marker-icon.png',   import.meta.url).href,
  shadowUrl:     new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).href,
})

const OSM_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'

// ── Conformité — largeurUtile en cm ──────────────────────────────────────────
function tronconColor(cm) {
  if (cm == null) return '#8899bb'
  if (cm >= 140)  return '#22c55e'
  if (cm >= 90)   return '#f97316'
  return '#ef4444'
}

// ── Conformité — hauteurRessaut en cm ────────────────────────────────────────
function noeudColor(cm) {
  if (cm == null) return '#8899bb'
  if (cm === 0)   return '#22c55e'
  if (cm <= 2)    return '#f97316'
  return '#ef4444'
}

// ── Traversée — bandesBlanches (1/0) ────────────────────────────────────────
function traverseeColor(bb) {
  if (bb == null) return '#94a3b8'
  return bb ? '#06b6d4' : '#f97316'
}

// ── Styles ───────────────────────────────────────────────────────────────────
function tronconStyle(f) {
  return { color: tronconColor(f?.properties?.largeurUtile), weight: 5, opacity: 0.85, lineCap: 'round', lineJoin: 'round' }
}
function traverseeStyle(f) {
  return { color: traverseeColor(f?.properties?.bandesBlanches), weight: 4, opacity: 0.85, dashArray: '10 4', lineCap: 'round' }
}
function escalierStyle() {
  return { color: '#f59e0b', weight: 4, opacity: 0.85, dashArray: '4 3' }
}
function rampeStyle() {
  return { color: '#10b981', weight: 4, opacity: 0.85, dashArray: '8 3' }
}

function noeudPointToLayer(f, latlng) {
  return L.circleMarker(latlng, {
    radius: 6, fillColor: noeudColor(f?.properties?.hauteurRessaut),
    color: '#0f172a', weight: 2, fillOpacity: 0.9,
  })
}
function obstaclePointToLayer(_, latlng) {
  return L.circleMarker(latlng, {
    radius: 5, fillColor: '#ef4444', color: '#fff', weight: 1.5, fillOpacity: 0.85,
  })
}

// ── FloatingPanel ancré à un point géographique ───────────────────────────────
function FloatingPanel({ latlng, wrapperRef, children }) {
  const map = useMap()
  const [pos, setPos] = useState(null)

  const update = useCallback(() => {
    if (!latlng || !wrapperRef.current) return
    const pt = map.latLngToContainerPoint(latlng)
    const W = wrapperRef.current.clientWidth
    const H = wrapperRef.current.clientHeight
    const PW = 316, PH = 460
    setPos({
      left: Math.min(pt.x + 16, W - PW - 8),
      top:  Math.min(Math.max(pt.y - 20, 8), H - PH - 8),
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

function MapClickHandler({ onBackgroundClick }) {
  useMapEvents({ click: () => onBackgroundClick?.() })
  return null
}

const BASEMAPS = [
  { id: 'osm',  icon: '🗺', label: 'OSM' },
  { id: 'ign',  icon: '📷', label: 'BD ORTHO IGN' },
  { id: 'gsat', icon: '🛰', label: 'Satellite' },
]

export default function MapView({ layers, visibility, selected, onSelect, onClose, basemap, onBasemapChange }) {
  const wrapperRef = useRef(null)

  function makeOnEach(classe) {
    return (feature, layer) => {
      layer.on('click', e => {
        L.DomEvent.stopPropagation(e)
        onSelect?.(feature, classe, e.latlng)
      })
    }
  }

  return (
    <div ref={wrapperRef} style={{ position: 'relative', height: '100%', width: '100%' }}>
      <MapContainer center={MAP_CENTER} zoom={MAP_ZOOM} style={{ height: '100%', width: '100%' }}>

        {basemap === 'osm'  && <TileLayer className="osm-faded" url={OSM_URL} attribution="© OpenStreetMap" />}
        {basemap === 'ign'  && <TileLayer url={IGN_WMTS_URL(IGN_LAYER_BDORTHO)} attribution="© IGN" />}
        {basemap === 'gsat' && <TileLayer url={GOOGLE_SAT_URL} attribution="© Google" maxNativeZoom={20} maxZoom={22} />}

        {/* Ordre d'affichage : traversées < tronçons < rampes < escaliers < nœuds < obstacles */}
        {visibility.traversees && layers.traversees.length > 0 && (
          <GeoJSON key={`tr-${layers.traversees.length}`}
            data={{ type: 'FeatureCollection', features: layers.traversees }}
            style={traverseeStyle} onEachFeature={makeOnEach('traversees')} />
        )}
        {visibility.troncons && layers.troncons.length > 0 && (
          <GeoJSON key={`tc-${layers.troncons.length}`}
            data={{ type: 'FeatureCollection', features: layers.troncons }}
            style={tronconStyle} onEachFeature={makeOnEach('troncons')} />
        )}
        {visibility.rampes && layers.rampes.length > 0 && (
          <GeoJSON key={`ra-${layers.rampes.length}`}
            data={{ type: 'FeatureCollection', features: layers.rampes }}
            style={rampeStyle} onEachFeature={makeOnEach('rampes')} />
        )}
        {visibility.escaliers && layers.escaliers.length > 0 && (
          <GeoJSON key={`es-${layers.escaliers.length}`}
            data={{ type: 'FeatureCollection', features: layers.escaliers }}
            style={escalierStyle} onEachFeature={makeOnEach('escaliers')} />
        )}
        {visibility.noeuds && layers.noeuds.length > 0 && (
          <GeoJSON key={`nd-${layers.noeuds.length}`}
            data={{ type: 'FeatureCollection', features: layers.noeuds }}
            pointToLayer={noeudPointToLayer} onEachFeature={makeOnEach('noeuds')} />
        )}
        {visibility.obstacles && layers.obstacles.length > 0 && (
          <GeoJSON key={`ob-${layers.obstacles.length}`}
            data={{ type: 'FeatureCollection', features: layers.obstacles }}
            pointToLayer={obstaclePointToLayer} onEachFeature={makeOnEach('obstacles')} />
        )}

        {selected && (
          <FloatingPanel latlng={selected.latlng} wrapperRef={wrapperRef}>
            <FeaturePanel feature={selected.feature} classe={selected.classe} onClose={onClose} />
          </FloatingPanel>
        )}
        <MapClickHandler onBackgroundClick={onClose} />
      </MapContainer>

      <MapLegend />

      <div className="basemap-switcher">
        {BASEMAPS.map(b => (
          <button key={b.id} className={`basemap-switch-btn${basemap === b.id ? ' active' : ''}`}
            onClick={() => onBasemapChange(b.id)}>
            <span className="basemap-switch-icon">{b.icon}</span>{b.label}
          </button>
        ))}
      </div>
    </div>
  )
}
