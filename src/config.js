// true en mode démo client (npm run build:demo ou VITE_DEMO_CLIENT=true npm run dev)
export const DEMO_CLIENT = import.meta.env.VITE_DEMO_CLIENT === 'true'

// ── Fonds de carte ────────────────────────────────────────────────────────────
export const GOOGLE_SAT_URL = 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}'

// WMTS IGN — PM = WebMercator, aligné sur les tuiles standard {z}/{x}/{y}
export const IGN_WMTS_URL = (layer, format = 'image/jpeg') =>
  `https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${layer}&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=${format}`
export const IGN_LAYER_2024 = 'ORTHOIMAGERY.ORTHOPHOTOS2024'

// ── À CONFIGURER POUR CHAQUE PROJET ──────────────────────────────────────────
// Centroïde de la zone AO [lat, lon]
export const MAP_CENTER = [43.7296, 4.3251]
// Zoom initial (10 = vue 42 communes ; 12 = vue communale)
export const MAP_ZOOM = 10
// Zone pilote de démo [lat_S, lon_W, lat_N, lon_E]
export const DEMO_BBOX = [43.804312, 4.454409, 43.840692, 4.515345]
