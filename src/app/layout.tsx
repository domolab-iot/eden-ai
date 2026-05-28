import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })

export const metadata: Metadata = {
  title: 'Edenia — Votre jardin sur mesure par IA',
  description:
    "Décrivez votre espace et obtenez un plan de jardin personnalisé en quelques minutes : sélection de plantes, associations, étapes d'installation et budget estimé.",
  keywords: ['jardin', 'paysagiste', 'IA', 'plan jardin', 'plantes'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-stone-50 text-stone-900">{children}</body>
    </html>
  )
}
