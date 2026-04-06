// ── Fonds de carte ────────────────────────────────────────────────────────────
export const GOOGLE_SAT_URL = 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}'

// WMTS IGN — PM = WebMercator, aligné sur les tuiles standard {z}/{x}/{y}
export const IGN_WMTS_URL = (layer, format = 'image/jpeg') =>
  `https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${layer}&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=${format}`
export const IGN_LAYER_BDORTHO = 'ORTHOIMAGERY.ORTHOPHOTOS'

// ── Zone de collecte ─────────────────────────────────────────────────────────
export const MAP_CENTER = [49.919, 1.0757]
export const MAP_ZOOM = 14
