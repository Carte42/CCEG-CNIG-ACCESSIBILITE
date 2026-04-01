import React, { useState, useEffect } from 'react'

// Adapter les textes de chaque étape selon le projet et le contexte AO
export default function Onboarding() {
  const [step, setStep] = useState('welcome')
  const [cardTop2, setCardTop2] = useState(230)
  const [cardTop3, setCardTop3] = useState(430)
  const [cardTop4, setCardTop4] = useState(400)

  useEffect(() => {
    function computePositions() {
      if (step === 2) {
        const el = document.querySelector('[data-ob-anchor="slider"]')
        if (el) {
          const rect = el.getBoundingClientRect()
          const ideal = Math.round(rect.top + rect.height / 2)
          setCardTop2(Math.max(80, Math.min(ideal, window.innerHeight - 230)))
        }
      }
      if (step === 3) {
        const el = document.querySelector('[data-ob-anchor="export"]')
        if (el) {
          const rect = el.getBoundingClientRect()
          const ideal = Math.round(rect.top + rect.height / 2 - 85)
          setCardTop3(Math.max(80, Math.min(ideal, window.innerHeight - 260)))
        }
      }
      if (step === 4) {
        const el = document.querySelector('[data-ob-anchor="legend"]')
        if (el) {
          const rect = el.getBoundingClientRect()
          const ideal = Math.round(rect.top - 60)
          setCardTop4(Math.max(80, Math.min(ideal, window.innerHeight - 260)))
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

      {/* ── Écran de bienvenue ── */}
      {step === 'welcome' && (
        <div className="ob-welcome-card">
          <div className="ob-glow" />
          {/* Adapter : titre, sous-titre, texte d'introduction */}
          <div className="ob-welcome-title">Bienvenue sur l'interface de démonstration</div>
          <div className="ob-welcome-subtitle">Carte42 — [Nom de la consultation]</div>
          <div className="ob-welcome-text">
            Démonstration de la méthodologie Carte42 en réponse à [la consultation].
            [Description courte du périmètre et de l'enjeu.]
          </div>
          <button className="ob-start" onClick={next}>Découvrir →</button>
        </div>
      )}

      {/* ── Étape 1 : fond de plan ── */}
      {step === 1 && (
        <div className="ob-card ob-card--bottom">
          <div className="ob-glow" />
          <div className="ob-body">
            <div className="ob-emoji">🗺</div>
            <div className="ob-title">Choisissez votre fond de plan</div>
            <div className="ob-text">
              Basculez entre le plan OSM, les orthophotos IGN 2024
              et la vue satellite Google pour contextualiser chaque objet
              dans son environnement.
            </div>
          </div>
          <button className="ob-ok" onClick={next}>OK, compris →</button>
          <div className="ob-arrow--down">▼</div>
        </div>
      )}

      {/* ── Étape 2 : sélecteur de scénario ── */}
      {step === 2 && (
        <div className="ob-card ob-card--left" style={{ top: cardTop2 }}>
          <div className="ob-glow" />
          <div className="ob-arrow--left-ext">◀</div>
          <div className="ob-body">
            <div className="ob-emoji">📊</div>
            <div className="ob-title">Sélectionnez un scénario</div>
            <div className="ob-text">
              Trois scénarios disponibles. Chaque scénario colore
              les objets selon leur classification pour le scénario actif.
            </div>
          </div>
          <button className="ob-ok" onClick={next}>OK, compris →</button>
        </div>
      )}

      {/* ── Étape 3 : export ── */}
      {step === 3 && (
        <div className="ob-card ob-card--left-low" style={{ top: cardTop3 }}>
          <div className="ob-glow" />
          <div className="ob-body">
            <div className="ob-emoji">📥</div>
            <div className="ob-title">Téléchargez les données</div>
            <div className="ob-text">
              Exportez le classement complet au format GeoJSON
              (compatible QGIS, ArcGIS) avec l'ensemble des attributs.
            </div>
          </div>
          <button className="ob-ok" onClick={next}>OK, compris →</button>
          <div className="ob-arrow--left-ext-bottom">◀</div>
        </div>
      )}

      {/* ── Étape 4 : légende ── */}
      {step === 4 && (
        <div className="ob-card ob-card--right-low">
          <div className="ob-glow" />
          <div className="ob-body">
            <div className="ob-emoji">🅿</div>
            <div className="ob-title">Activez la couche secondaire</div>
            <div className="ob-text">
              Le toggle dans la légende affiche les objets de la couche secondaire,
              colorés selon leur classification pour le scénario actif.
            </div>
          </div>
          <button className="ob-ok" onClick={next}>OK, compris →</button>
          <div className="ob-arrow--right-ext">▶</div>
        </div>
      )}

      {/* ── Étape 5 : clic sur un objet ── */}
      {step === 5 && (
        <div className="ob-card ob-card--bottom">
          <div className="ob-glow" />
          <div className="ob-body">
            <div className="ob-emoji">📋</div>
            <div className="ob-title">Consultez la fiche détaillée</div>
            <div className="ob-text">
              Cliquez sur n'importe quel objet pour afficher ses caractéristiques
              et télécharger sa fiche au format PDF.
            </div>
          </div>
          <button className="ob-ok" onClick={next}>C'est parti ✓</button>
        </div>
      )}
    </div>
  )
}
