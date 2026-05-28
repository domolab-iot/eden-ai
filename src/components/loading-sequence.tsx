'use client'

import { useEffect, useState } from 'react'

const MESSAGES = [
  { text: 'Analyse de votre espace...', emoji: '🔍' },
  { text: 'Sélection des plantes adaptées...', emoji: '🌱' },
  { text: 'Création de votre palette végétale...', emoji: '🎨' },
  { text: 'Calcul des associations compagnes...', emoji: '🤝' },
  { text: 'Génération de l\'image 3D...', emoji: '🖼️' },
  { text: 'Optimisation des massifs...', emoji: '✨' },
  { text: 'Finalisation de votre plan...', emoji: '📋' },
]

export default function LoadingSequence() {
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false)
      setTimeout(() => {
        setIndex((i) => (i + 1) % MESSAGES.length)
        setVisible(true)
      }, 300)
    }, 2800)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center gap-6 py-12">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-emerald-100" />
        <div className="absolute inset-0 rounded-full border-4 border-emerald-600 border-t-transparent animate-spin" />
        <div className="absolute inset-2 rounded-full bg-emerald-50 flex items-center justify-center text-2xl">
          {MESSAGES[index].emoji}
        </div>
      </div>

      <p
        className="text-lg font-medium text-stone-700 transition-opacity duration-300"
        style={{ opacity: visible ? 1 : 0 }}
      >
        {MESSAGES[index].text}
      </p>

      <div className="flex gap-1.5">
        {MESSAGES.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i === index ? 'w-6 bg-emerald-600' : 'w-1.5 bg-stone-200'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
