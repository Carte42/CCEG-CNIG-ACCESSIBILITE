# Carte42 — Démo CNIG Accessibilité · CC Erdre et Gesvres

Interface web interactive de visualisation des données de cheminements piétons collectées selon le **standard CNIG Accessibilité v2021-10 rev. 2025-03** (LOM 2019, décret 2021-836).

Livrable 3 de la réponse AO pour la CC Erdre et Gesvres (44119 Grandchamp-des-Fontaines).

## Démarrage rapide

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # build production
npx gh-pages -d dist # déployer sur GitHub Pages
```

## Architecture

```
public/
  .gitignore               # autorise *.pdf dans dist/ pour gh-pages — NE PAS MODIFIER
  qaccess.gpkg             # SOURCE — GeoPackage CNIG (EPSG:2154), NE PAS MODIFIER
  data/
    troncons.geojson        # circulation — colorés par largeurUtile (cm)
    noeuds.geojson          # noeud_cheminement — colorés par hauteurRessaut (cm)
    traversees.geojson      # traversee — colorées par bandesBlanches (bool)
    escaliers.geojson       # escalier — tiretés orange
    rampes.geojson          # rampe — tiretés vert
    obstacles.geojson       # obstacle — cercles rouges
src/
  config.js                # MAP_CENTER [lat, lon], MAP_ZOOM
  App.jsx                  # chargement 6 couches, état visibility/selected
  components/
    MapView.jsx             # Leaflet — 6 GeoJSON layers + FloatingPanel
    MapLegend.jsx           # légende conformité par classe
    Sidebar.jsx             # toggles couches + stats conformité + exports
    FeaturePanel.jsx        # popup attributs CNIG au clic
    Onboarding.jsx          # écran bienvenue + étapes tooltip
```

## Régénérer les GeoJSON depuis le GeoPackage

```bash
python scripts/convert_gpkg.py   # ou relancer le bloc Python ci-dessous
```

Script de conversion (à relancer si `qaccess.gpkg` est mis à jour) :

```python
import geopandas as gpd, json, math, numpy as np, warnings
warnings.filterwarnings('ignore')

GPKG = 'public/qaccess.gpkg'
OUT  = 'public/data'
DROP_COLS = {'photo', 'audio', 'video', 'date'}

def clean_val(v):
    if v is None: return None
    try:
        if isinstance(v, (np.floating, float)) and (math.isnan(v) or math.isinf(v)): return None
        import pandas as pd
        if v is pd.NA or v is pd.NaT: return None
    except Exception: pass
    if isinstance(v, np.integer): return int(v)
    if isinstance(v, np.floating): return float(v)
    if isinstance(v, np.bool_): return bool(v)
    if isinstance(v, str): v = v.strip(); return v if v else None
    return v

def has_nan_coord(c):
    if isinstance(c, (int, float)): return math.isnan(c)
    return any(has_nan_coord(x) for x in c)

def to_geojson(gdf, path):
    gdf = gdf.to_crs(4326)
    feats = []
    for _, row in gdf.iterrows():
        geom = row.geometry.__geo_interface__ if row.geometry and not row.geometry.is_empty else None
        if not geom or has_nan_coord(geom.get('coordinates', [])): continue
        props = {c: clean_val(row[c]) for c in gdf.columns if c != 'geometry' and c not in DROP_COLS}
        feats.append({'type': 'Feature', 'geometry': geom, 'properties': props})
    with open(path, 'w', encoding='utf-8') as f:
        json.dump({'type': 'FeatureCollection', 'features': feats}, f, ensure_ascii=False, allow_nan=False)

for layer, fname in [('circulation','troncons'), ('noeud_cheminement','noeuds'),
                      ('obstacle','obstacles'), ('traversee','traversees'),
                      ('escalier','escaliers'), ('rampe','rampes')]:
    to_geojson(gpd.read_file(GPKG, layer=layer), f'{OUT}/{fname}.geojson')
```

## Conformité CNIG — seuils utilisés dans l'interface

| Couche | Champ | Conforme | Gêné / toléré | Inadapté / non conforme |
|--------|-------|----------|---------------|------------------------|
| Tronçons | `largeurUtile` (cm) | ≥ 140 | 90–140 | < 90 |
| Nœuds | `hauteurRessaut` (cm) | 0 | 1–2 | > 2 |
| Traversées | `bandesBlanches` (bool) | 1 | — | 0 |

## Points d'attention

- **NaN dans GeoJSON** : toujours utiliser `allow_nan=False` dans `json.dump` + nettoyer les numpy scalars ET les coordonnées géométriques. Un `NaN` dans le JSON → `JSON.parse()` échoue silencieusement dans le navigateur.
- **Chargement des couches** : charger chaque GeoJSON indépendamment (pas `Promise.all` global) — une couche corrompue ne doit pas bloquer les autres.
- **Fix icônes Leaflet** (cassées par Vite) : déjà en place dans `MapView.jsx` — ne pas supprimer.
- **`largeurUtile`** est en **centimètres** dans les données CNIG qaccess (pas en mètres).
- **`hauteurRessaut`** est en **centimètres** dans les données CNIG qaccess.
- **`bandesBlanches`** est un **booléen numérique** (1.0 / 0.0), pas une string.
- **`public/.gitignore`** — ne pas modifier.

## Déploiement gh-pages

```bash
npm run build
npx gh-pages -d dist
```
