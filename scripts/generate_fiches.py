"""
generate_fiches.py — Génération des fiches PDF individuelles
Carte42 — Template AO

Usage:
    python scripts/generate_fiches.py

Output: public/fiches/{id}.pdf

Pipeline : features.geojson → matplotlib (cartes) → Jinja2 (HTML) → Playwright (PDF)

Dépendances : pip install -r scripts/requirements.txt
"""

import sys
sys.stdout.reconfigure(encoding='utf-8')

import os
import io
import re
import base64
import warnings
import unicodedata
from pathlib import Path

import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import contextily as cx
import geopandas as gpd
from shapely.geometry import box
from pyproj import Transformer
from jinja2 import Environment, FileSystemLoader
from playwright.sync_api import sync_playwright

warnings.filterwarnings('ignore')

# ── Chemins ──────────────────────────────────────────────────────────────────
ROOT        = Path(__file__).resolve().parent.parent
DATA        = ROOT / 'public' / 'data'
OUT_DIR     = ROOT / 'public' / 'fiches'
TMPL_DIR    = Path(__file__).resolve().parent / 'templates'
LOGO_PATH   = ROOT / 'public' / 'Logo client.png'  # à remplacer

OUT_DIR.mkdir(parents=True, exist_ok=True)

# ── À CONFIGURER POUR CHAQUE PROJET ──────────────────────────────────────────
# DEMO_BBOX : zone d'extraction des cartes [lat_min, lon_min, lat_max, lon_max]
DEMO_BBOX = [43.804312, 4.454409, 43.840692, 4.515345]  # lat_S, lon_W, lat_N, lon_E

# Métadonnées des classes (adapter selon le projet)
CLASSE_META = {
    'refuge_territorial':          {'label': 'Refuge territorial',          'color': '#16a34a'},
    'refuge_communal':             {'label': 'Refuge communal',             'color': '#4ade80'},
    'refuge_local':                {'label': 'Refuge local',                'color': '#86efac'},
    'aire_exposee':                {'label': 'Aire exposée',                'color': '#ef4444'},
    'mobilisable_sous_conditions': {'label': 'Mobilisable sous conditions', 'color': '#f97316'},
}

# Filtre catégorie à générer (adapter selon le CCTP)
CATEGORIES_A_GENERER = ['public']  # ex: ['public', 'mobilisable_prix2']

# ── Utilitaires ───────────────────────────────────────────────────────────────

def slugify(text):
    text = unicodedata.normalize('NFD', str(text))
    text = text.encode('ascii', 'ignore').decode('ascii')
    text = re.sub(r'[^\w\s-]', '', text).strip().lower()
    return re.sub(r'[\s-]+', '_', text)


def encode_png(fig):
    """Convertit une figure matplotlib en base64 PNG pour l'embarquer en HTML."""
    buf = io.BytesIO()
    fig.savefig(buf, format='png', bbox_inches='tight', dpi=150, facecolor='#0d1b38')
    buf.seek(0)
    return base64.b64encode(buf.read()).decode('utf-8')


def bbox_from_geom(geom, margin_m=200):
    """Calcule une bbox en WGS84 autour d'une géométrie, avec marge en mètres."""
    tf = Transformer.from_crs('EPSG:4326', 'EPSG:3857', always_xy=True)
    tf_inv = Transformer.from_crs('EPSG:3857', 'EPSG:4326', always_xy=True)
    minx, miny, maxx, maxy = geom.bounds
    cx_m, cy_m = tf.transform((minx + maxx) / 2, (miny + maxy) / 2)
    dx = max((maxx - minx) * 111320 * 0.5 + margin_m, margin_m)
    dy = max((maxy - miny) * 110540 * 0.5 + margin_m, margin_m)
    return tf_inv.transform(cx_m - dx, cy_m - dy) + tf_inv.transform(cx_m + dx, cy_m + dy)


def make_map(gdf_parking, gdf_context=None, title='', figsize=(6, 4)):
    """
    Génère une carte matplotlib avec fond de plan contextily.
    gdf_context : couche supplémentaire optionnelle (ex: zones aléa).
    Retourne une figure matplotlib.
    """
    fig, ax = plt.subplots(figsize=figsize, facecolor='#0d1b38')
    ax.set_facecolor('#0d1b38')

    # Projet en Web Mercator pour contextily
    gdf_m = gdf_parking.to_crs(epsg=3857)

    # Fond de plan (IGN ou ESRI Satellite — choisir selon la zone)
    try:
        cx.add_basemap(ax, source=cx.providers.GeoportailFrance.orthos, zoom=17)
    except Exception:
        cx.add_basemap(ax, source=cx.providers.Esri.WorldImagery, zoom=17)

    # Couche parking
    gdf_m.plot(ax=ax, facecolor='#22c55e44', edgecolor='#22c55e', linewidth=2)

    # Couche contexte optionnelle (ex: zone inondable)
    if gdf_context is not None:
        gdf_context.to_crs(epsg=3857).plot(
            ax=ax, facecolor='#60a5fa22', edgecolor='#60a5fa', linewidth=1.5, alpha=0.7
        )

    # Emprise
    bounds = gdf_m.total_bounds
    margin = max((bounds[2] - bounds[0]) * 0.3, 50)
    ax.set_xlim(bounds[0] - margin, bounds[2] + margin)
    ax.set_ylim(bounds[1] - margin, bounds[3] + margin)

    ax.set_axis_off()
    if title:
        ax.set_title(title, color='#c0d8ff', fontsize=9, pad=4)

    plt.tight_layout(pad=0)
    return fig


# ── Génération principale ─────────────────────────────────────────────────────

def main():
    # Chargement des données
    gdf = gpd.read_file(DATA / 'features.geojson')

    # Filtrage par catégorie
    gdf = gdf[gdf['categorie_cctp'].isin(CATEGORIES_A_GENERER)].copy()
    print(f"{len(gdf)} features à traiter")

    # Chargement Jinja2
    env = Environment(loader=FileSystemLoader(TMPL_DIR))
    template = env.get_template('fiche.html')  # adapter le nom du template

    # Logo client en base64 (optionnel)
    logo_b64 = ''
    if LOGO_PATH.exists():
        with open(LOGO_PATH, 'rb') as f:
            logo_b64 = base64.b64encode(f.read()).decode('utf-8')

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width': 794, 'height': 1123})  # A4 px

        for _, row in gdf.iterrows():
            pk_id = row.get('id', 'unknown')
            nom   = row.get('nom', pk_id)
            print(f"  → {pk_id} — {nom}")

            # Carte principale (situation)
            gdf_pk = gdf[gdf['id'] == pk_id]
            fig_situation = make_map(gdf_pk, title='Situation')
            img_situation = encode_png(fig_situation)
            plt.close(fig_situation)

            # Contexte template : adapter selon les champs du projet
            ctx = {
                'id':            pk_id,
                'nom':           nom,
                'commune':       row.get('commune', ''),
                'classe_label':  row.get('classe_label', ''),
                'classe_color':  CLASSE_META.get(row.get('classe_finale', ''), {}).get('color', '#888'),
                'capacite':      row.get('capacite_places', ''),
                'justif':        row.get('justif_finale', ''),
                'img_situation': img_situation,
                'logo_b64':      logo_b64,
            }

            html = template.render(**ctx)
            page.set_content(html, wait_until='networkidle')

            out_path = OUT_DIR / f"{pk_id}.pdf"
            page.pdf(path=str(out_path), format='A4', print_background=True)
            print(f"     ✓ {out_path.name}")

        browser.close()

    print(f"\n{len(gdf)} fiches générées dans {OUT_DIR}")


if __name__ == '__main__':
    main()
