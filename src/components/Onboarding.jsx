import React, { useState, useEffect } from 'react'

export default function Onboarding() {
  const [step, setStep] = useState('welcome')
  const [cardTop2, setCardTop2] = useState(220)
  const [cardTop3, setCardTop3] = useState(400)
  const [cardTop4, setCardTop4] = useState(380)

  useEffect(() => {
    function computePositions() {
      if (step === 2) {
        const el = document.querySelector('[data-ob-anchor="stats"]')
        if (el) {
          const rect = el.getBoundingClientRect()
          setCardTop2(Math.max(80, Math.min(Math.round(rect.top + rect.height / 2), window.innerHeight - 230)))
        }
      }
      if (step === 3) {
        const el = document.querySelector('[data-ob-anchor="export"]')
        if (el) {
          const rect = el.getBoundingClientRect()
          setCardTop3(Math.max(80, Math.min(Math.round(rect.top + rect.height / 2 - 85), window.innerHeight - 260)))
        }
      }
      if (step === 4) {
        const el = document.querySelector('[data-ob-anchor="legend"]')
        if (el) {
          const rect = el.getBoundingClientRect()
          setCardTop4(Math.max(80, Math.min(Math.round(rect.top - 60), window.innerHeight - 260)))
        }
      }
    }
    computePositions()
    window.addEventListener('resize', computePositions)
    return () => window.removeEventListener('resize', computePositions)
  }, [step])

  function next() {
    if (step === 'welcome') { setStep(window.innerWidth <= 640 ? 'done' : 1); return }
    if (step === 1) setStep(2)
    else if (step === 2) setStep(3)
    else if (step === 3) setStep(4)
    else if (step === 4) setStep(5)
    else setStep('done')
  }

  if (step === 'done') return null

  return (
    <div className="ob-overlay">

      {step === 'welcome' && (
        <div className="ob-welcome-card">
          <div className="ob-glow" />
          <div className="ob-welcome-title">Accessibilité des cheminements piétons</div>
          <div className="ob-welcome-subtitle">Carte42 · CC Erdre et Gesvres · Démo CNIG</div>
          <div className="ob-welcome-text">
            Interface de visualisation des données collectées selon le standard
            CNIG Accessibilité v2021-10. Consultez l'accessibilité des tronçons,
            nœuds, obstacles et traversées sur le territoire de la communauté de communes.
          </div>
          <button className="ob-start" onClick={next}>Explorer →</button>
        </div>
      )}

      {step === 1 && (
        <div className="ob-card ob-card--bottom">
          <div className="ob-glow" />
          <div className="ob-body">
            <div className="ob-emoji">🗺</div>
            <div className="ob-title">Fond de plan</div>
            <div className="ob-text">
              Basculez entre le plan OSM, la BD ORTHO IGN et la vue satellite
              pour contextualiser chaque objet.
            </div>
          </div>
          <button className="ob-ok" onClick={next}>OK →</button>
          <div className="ob-arrow--down">▼</div>
        </div>
      )}

      {step === 2 && (
        <div className="ob-card ob-card--left" style={{ top: cardTop2 }}>
          <div className="ob-glow" />
          <div className="ob-arrow--left-ext">◀</div>
          <div className="ob-body">
            <div className="ob-emoji">📊</div>
            <div className="ob-title">Accessibilité</div>
            <div className="ob-text">
              Statistiques en temps réel selon le standard CNIG :
              largeur des tronçons et hauteur de ressaut aux nœuds.
            </div>
          </div>
          <button className="ob-ok" onClick={next}>OK →</button>
        </div>
      )}

      {step === 3 && (
        <div className="ob-card ob-card--left-low" style={{ top: cardTop3 }}>
          <div className="ob-glow" />
          <div className="ob-body">
            <div className="ob-emoji">📥</div>
            <div className="ob-title">Export GeoJSON</div>
            <div className="ob-text">
              Téléchargez chaque couche (tronçons, nœuds, obstacles, traversées)
              au format GeoJSON — compatible QGIS et ArcGIS.
            </div>
          </div>
          <button className="ob-ok" onClick={next}>OK →</button>
          <div className="ob-arrow--left-ext-bottom">◀</div>
        </div>
      )}

      {step === 4 && (
        <div className="ob-card ob-card--right-low">
          <div className="ob-glow" />
          <div className="ob-body">
            <div className="ob-emoji">🗂</div>
            <div className="ob-title">Légende</div>
            <div className="ob-text">
              Chaque couche est colorée selon le niveau d'accessibilité.
              Vert = conforme, orange = gêné, rouge = inadapté.
            </div>
          </div>
          <button className="ob-ok" onClick={next}>OK →</button>
          <div className="ob-arrow--right-ext">▶</div>
        </div>
      )}

      {step === 5 && (
        <div className="ob-card ob-card--bottom">
          <div className="ob-glow" />
          <div className="ob-body">
            <div className="ob-emoji">📋</div>
            <div className="ob-title">Attributs CNIG</div>
            <div className="ob-text">
              Cliquez sur n'importe quel objet pour consulter l'ensemble
              de ses attributs selon le standard CNIG Accessibilité.
            </div>
          </div>
          <button className="ob-ok" onClick={next}>C'est parti ✓</button>
        </div>
      )}
    </div>
  )
}
