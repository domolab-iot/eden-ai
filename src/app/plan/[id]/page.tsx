import { notFound } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase-server'
import { getPrice } from '@/lib/pricing'
import type { Plan } from '@/types'
import UnlockButton from './unlock-button'

export default async function PlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = createServiceClient()

  const { data: plan } = await supabase
    .from('plans')
    .select('*')
    .eq('id', id)
    .single()

  if (!plan) notFound()

  const p = plan as Plan
  const result = p.claude_result
  const { label } = getPrice(p.form_data.superficie)

  const previewPlants = result?.plantes?.slice(0, 2) ?? []
  const stats = result?.stats

  return (
    <div className="min-h-screen bg-stone-50">
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-stone-100">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="/" className="text-xl font-bold text-emerald-700">🌿 Edenia</a>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10">
        {/* Garden image */}
        {p.gemini_image_url && (
          <div className="mb-8 rounded-2xl overflow-hidden aspect-video bg-stone-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.gemini_image_url}
              alt="Visualisation de votre jardin"
              className="w-full h-full object-cover"
            />
          </div>
        )}
        {!p.gemini_image_url && (
          <div className="mb-8 rounded-2xl bg-gradient-to-br from-emerald-100 to-stone-100 aspect-video flex items-center justify-center text-6xl">
            🌿
          </div>
        )}

        <h1 className="text-3xl font-bold text-stone-900 mb-2">
          {result?.titre ?? 'Votre plan jardin personnalisé'}
        </h1>
        {result?.description && (
          <p className="text-stone-500 mb-6">{result.description}</p>
        )}

        {/* Stats bar */}
        {stats && (
          <div className="flex flex-wrap gap-4 bg-white rounded-2xl p-5 border border-stone-100 shadow-sm mb-8">
            <StatChip emoji="🌿" value={`${stats.nombrePlantes} plantes`} sub={`${stats.nombreVarietes} variétés`} />
            <StatChip emoji="💧" value={stats.consommationEauAnnuelle} sub="eau/an" />
            <StatChip emoji="⏱" value={stats.tempsInstallation} sub="installation" />
            <StatChip emoji="📦" value={`${stats.m3Transport} m³`} sub="transport" />
            <StatChip emoji="💰" value={`~${stats.fourchettePrix.min.toLocaleString('fr-FR')}–${stats.fourchettePrix.max.toLocaleString('fr-FR')} €`} sub="budget estimé" />
          </div>
        )}

        {/* Preview plants (free) */}
        {previewPlants.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-stone-800 mb-3">Aperçu des plantes</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {previewPlants.map((plant) => (
                <div key={plant.nom} className="bg-white rounded-xl p-4 border border-stone-100">
                  <div className="font-semibold text-stone-900">{plant.nom}</div>
                  <div className="text-xs text-stone-400 italic mb-2">{plant.nomLatin}</div>
                  <p className="text-sm text-stone-600 line-clamp-2">{plant.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Locked content */}
        <div className="relative">
          <div className="blur-sm pointer-events-none select-none" aria-hidden>
            <div className="bg-white rounded-2xl p-6 border border-stone-100 mb-4">
              <h2 className="text-lg font-semibold mb-4">Toutes les plantes ({result?.plantes?.length ?? '—'})</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-20 bg-stone-100 rounded-xl" />
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-stone-100 mb-4">
              <h2 className="text-lg font-semibold mb-4">Étapes d&apos;installation</h2>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-8 bg-stone-100 rounded mb-2" />
              ))}
            </div>
          </div>

          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-stone-50 via-stone-50/80 to-transparent rounded-2xl">
            <div className="text-center px-6">
              <div className="text-4xl mb-3">🔒</div>
              <h2 className="text-2xl font-bold text-stone-900 mb-2">Débloquer le plan complet</h2>
              <p className="text-stone-500 mb-6 text-sm max-w-sm mx-auto">
                Liste complète des plantes, étapes d&apos;installation, conseils d&apos;arrosage, évolution dans le temps.
              </p>
              <UnlockButton planId={p.id} priceLabel={label} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatChip({ emoji, value, sub }: { emoji: string; value: string; sub: string }) {
  return (
    <div className="flex items-center gap-2 flex-1 min-w-[130px]">
      <span className="text-xl">{emoji}</span>
      <div>
        <div className="font-semibold text-stone-900 text-sm">{value}</div>
        <div className="text-xs text-stone-400">{sub}</div>
      </div>
    </div>
  )
}
