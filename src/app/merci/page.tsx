import { notFound, redirect } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase-server'
import type { Plan } from '@/types'
import CopyLink from './copy-link'

export default async function MerciPage({ searchParams }: { searchParams: Promise<{ plan_id?: string }> }) {
  const { plan_id } = await searchParams
  if (!plan_id) redirect('/')

  const supabase = createServiceClient()
  const { data: plan } = await supabase
    .from('plans')
    .select('*')
    .eq('id', plan_id)
    .single()

  if (!plan) notFound()
  const p = plan as Plan
  if (!p.paid) redirect(`/plan/${plan_id}`)

  const result = p.claude_result

  return (
    <div className="min-h-screen bg-stone-50">
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-stone-100">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="/" className="text-xl font-bold text-emerald-700">🌿 Edenia</a>
          <CopyLink planId={plan_id} />
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 mb-8 text-center">
          <div className="text-4xl mb-2">🎉</div>
          <h1 className="text-2xl font-bold text-emerald-900 mb-1">Votre plan est prêt !</h1>
          <p className="text-emerald-700 text-sm">Merci pour votre confiance. Voici votre plan jardin complet.</p>
        </div>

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

        {result && (
          <>
            <h1 className="text-3xl font-bold text-stone-900 mb-2">{result.titre}</h1>
            <p className="text-stone-500 mb-8 leading-relaxed">{result.description}</p>

            {result.stats && (
              <div className="flex flex-wrap gap-4 bg-white rounded-2xl p-5 border border-stone-100 shadow-sm mb-8">
                <StatChip emoji="🌿" value={`${result.stats.nombrePlantes} plantes`} sub={`${result.stats.nombreVarietes} variétés`} />
                <StatChip emoji="💧" value={result.stats.consommationEauAnnuelle} sub="eau/an" />
                <StatChip emoji="⏱" value={result.stats.tempsInstallation} sub="installation" />
                <StatChip emoji="📦" value={`${result.stats.m3Transport} m³`} sub="transport" />
                <StatChip emoji="💰" value={`~${result.stats.fourchettePrix.min.toLocaleString('fr-FR')}–${result.stats.fourchettePrix.max.toLocaleString('fr-FR')} €`} sub="budget estimé" />
              </div>
            )}

            {/* All plants */}
            <Section title={`🌱 Les ${result.plantes.length} plantes de votre jardin`}>
              <div className="grid sm:grid-cols-2 gap-4">
                {result.plantes.map((plant) => (
                  <div key={plant.nom} className="bg-white rounded-xl p-5 border border-stone-100">
                    <div className="font-bold text-stone-900 mb-0.5">{plant.nom}</div>
                    <div className="text-xs text-stone-400 italic mb-3">{plant.nomLatin}</div>
                    <p className="text-sm text-stone-600 mb-3 leading-relaxed">{plant.description}</p>
                    <div className="bg-emerald-50 rounded-lg p-3 text-xs text-emerald-800">
                      <span className="font-medium">Conseil : </span>{plant.conseils}
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            {/* Installation steps */}
            <Section title="📋 Étapes d'installation">
              <ol className="flex flex-col gap-3">
                {result.etapesInstallation.map((step, i) => (
                  <li key={i} className="flex gap-4 bg-white rounded-xl p-4 border border-stone-100">
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 font-bold text-sm flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="text-stone-700 text-sm leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </Section>

            {/* Watering */}
            <Section title="💧 Conseils d'arrosage">
              <div className="bg-white rounded-xl p-5 border border-stone-100">
                <p className="text-stone-700 leading-relaxed">{result.conseilsArrosage}</p>
              </div>
            </Section>

            {/* Evolution */}
            <Section title="⏳ Évolution dans le temps">
              <div className="bg-white rounded-xl p-5 border border-stone-100">
                <p className="text-stone-700 leading-relaxed">{result.evolutionDansLeTemps}</p>
              </div>
            </Section>

            {/* Budget */}
            <Section title="💰 Budget estimé">
              <div className="bg-emerald-50 rounded-xl p-5 border border-emerald-100">
                <p className="text-emerald-900 font-medium">{result.budgetEstime}</p>
              </div>
            </Section>
          </>
        )}
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h2 className="text-xl font-bold text-stone-900 mb-4">{title}</h2>
      {children}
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
