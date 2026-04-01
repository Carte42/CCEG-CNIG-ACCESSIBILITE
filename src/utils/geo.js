import { DEMO_BBOX } from '../config.js'

// Retire les suffixes de gestion interne affichés dans l'UI
// Adapter les patterns selon les conventions de nommage du projet
export function cleanNom(nom) {
  if (!nom) return ''
  return nom
    .replace(/\s*-\s*a supprimer\s*$/i, '')
    .replace(/\s*-\s*fermé\s*$/i, '')
    .trim()
}

// ── Helpers GeoJSON ──────────────────────────────────────────────────────────

// Extrait toutes les coordonnées [lon, lat] d'une géométrie GeoJSON
export function flatCoords(geometry) {
  if (!geometry) return []
  const { type, coordinates } = geometry
  if (type === 'Point') return [coordinates]
  if (type === 'LineString' || type === 'MultiPoint') return coordinates
  if (type === 'Polygon' || type === 'MultiLineString') return coordinates.flat()
  if (type === 'MultiPolygon') return coordinates.flat(2)
  return []
}

// Teste si une feature est dans la DEMO_BBOX [S, W, N, E]
export function inDemoBbox(feature) {
  const [bS, bW, bN, bE] = DEMO_BBOX
  const coords = flatCoords(feature.geometry)
  if (!coords.length) return false
  return coords.some(([lon, lat]) => lat >= bS && lat <= bN && lon >= bW && lon <= bE)
}

// ── Calcul de surface (Shoelace, projection locale) ──────────────────────────
// Adapter LAT_M et LON_M à la latitude de la zone (111 130 m / deg lat est universel ;
// LON_M = 111 130 × cos(lat_moy_rad) — recalculer si la zone est hors de la France métropo.)
const LAT_M = 111130
const LON_M = 80360  // pour lat ≈ 43.8°N — recalculer si hors France métropo.

function ringAreaM2(ring) {
  let area = 0
  const n = ring.length
  for (let i = 0; i < n; i++) {
    const [lon1, lat1] = ring[i]
    const [lon2, lat2] = ring[(i + 1) % n]
    area += (lon1 * LON_M) * (lat2 * LAT_M) - (lon2 * LON_M) * (lat1 * LAT_M)
  }
  return Math.abs(area / 2)
}

export function approxAreaM2(geometry) {
  if (!geometry) return 0
  if (geometry.type === 'Polygon') {
    return ringAreaM2(geometry.coordinates[0])
  }
  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates.reduce((sum, poly) => sum + ringAreaM2(poly[0]), 0)
  }
  return 0
}
