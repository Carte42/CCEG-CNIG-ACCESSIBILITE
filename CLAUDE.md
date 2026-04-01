# Carte42 — Template AO · Usage interne

Base de départ pour les démonstrations en ligne Carte42.
À adapter pour chaque réponse AO : configurer `src/config.js`, remplacer `public/data/features.geojson`.

## Démarrage rapide

```bash
npm install
npm run dev                          # mode travail → http://localhost:5173
VITE_DEMO_CLIENT=true npm run dev    # mode démo en dev
npm run build:demo                   # build mode démo client
npx gh-pages -d dist                 # déployer sur GitHub Pages
```

## À configurer avant de commencer

1. **`src/config.js`** — `MAP_CENTER`, `MAP_ZOOM`, `DEMO_BBOX` selon la zone
2. **`public/data/features.geojson`** — remplacer par les données du projet
3. **`index.html`** — titre de l'onglet
4. **`src/assets/logo.png`** — logo du client (remplacer le placeholder 36×36 px)
5. **`src/components/Onboarding.jsx`** — textes de présentation
6. **`src/components/Sidebar.jsx`** — titre, stats, liste des communes/rapports

## Architecture

```
public/
  .gitignore                   # autorise *.pdf dans dist/ pour gh-pages — NE PAS MODIFIER
  data/
    features.geojson           # SOURCE DE VÉRITÉ — objets classifiés (à remplacer)
    emprise_zone.geojson       # (optionnel) contour zone AO
    cheminements.geojson       # (optionnel) tracés cheminements
    alea/
      alea_t20.geojson         # (optionnel) zones inondables T20
      alea_t100.geojson        # (optionnel) zones inondables T100
      alea_t1000.geojson       # (optionnel) zones inondables T1000
  fiches/                      # PDFs générés par generate_fiches.py
src/
  config.js                    # MAP_CENTER, MAP_ZOOM, DEMO_BBOX, DEMO_CLIENT
  App.jsx                      # état global (scenario, showPrix2, overrides localStorage)
  utils/geo.js                 # cleanNom(), helpers GeoJSON
  components/
    MapView.jsx                # Leaflet + fonds IGN/Google/OSM + couche features
    MapLegend.jsx              # légende scénarios + toggle couche secondaire
    Sidebar.jsx                # titre + ScenarioSelector + stats + exports
    ScenarioSelector.jsx       # 3 boutons T20/T100/T1000
    FeaturePanel.jsx           # panneau flottant détail feature
    Onboarding.jsx             # écran bienvenue + étapes tooltip
scripts/
  generate_fiches.py           # génère les fiches PDF (Playwright + matplotlib + Jinja2)
  requirements.txt             # dépendances Python
```

## Modes

| Mode | Variable | Effet |
|---|---|---|
| Travail | `VITE_DEMO_CLIENT` absent | Vue interne, compteur simple, export |
| Démo client | `VITE_DEMO_CLIENT=true` | Sélecteur scénario, coloration refuge/inondable, toggle couche secondaire |

## Format features.geojson

Champs attendus par l'interface (étendre selon le projet) :

```json
{
  "id": "PKC_001",
  "nom": "Nom affiché",
  "commune": "Commune",
  "classe_finale": "refuge_communal",
  "classe_label": "Refuge communal",
  "categorie_cctp": "public",
  "inondable_t20": false,
  "inondable_t100": false,
  "inondable_t1000": false,
  "capacite_places": 80,
  "justif_finale": "Texte justification"
}
```

`categorie_cctp` : `"public"` (couche principale) · `"mobilisable_prix2"` (couche secondaire, toggle) · `"exclure"` (masqué)

## Points d'attention

- **`public/.gitignore`** — ne pas modifier : permet aux PDFs d'être inclus sur gh-pages
- **WMS IGN** : EPSG:4326, bbox `(latmin, lonmin, latmax, lonmax)`
- **WMS Géorisques** (`mapsref.brgm.fr`) : EPSG:4326, bbox `(lon_min, lat_min, lon_max, lat_max)` — inverse de l'IGN
- **Fix icônes Leaflet** (cassées par Vite) : déjà en place dans `MapView.jsx` — ne pas supprimer
- **localStorage** clé : `template_overrides` — à renommer selon le projet (`CLAUDE.md` du projet)
- **NaN dans GeoJSON** : filtrer `math.isnan()` dans les scripts Python (produit un JSON invalide)

## Déploiement gh-pages

```bash
npm run build:demo
npx gh-pages -d dist
```

Si des PDFs manquent après déploiement : passer sur branche `gh-pages`, `git add -f fiches/*.pdf`, commiter, repousser.

## Scripts Python

```bash
pip install -r scripts/requirements.txt
python scripts/generate_fiches.py
```

Pipeline : `features.geojson` → matplotlib (cartes) → Jinja2 (HTML) → Playwright (PDF)
