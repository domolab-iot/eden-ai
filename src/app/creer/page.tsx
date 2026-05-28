'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import type {
  PlanFormData, SpaceType, Superficie, Exposition, TypeSol, Style,
  FormesMassif, Infrastructure, ConsommationEau, SalonJardin, TableChaises,
  NbTransat, CadastreParcelle, PhotoPosition,
} from '@/types'
import { fetchCadastreParcelle } from '@/lib/cadastre'
import AnnotationCanvas from '@/components/annotation-canvas'
import { createBrowserSupabase } from '@/lib/supabase-client'

const CadastreMap = dynamic(() => import('@/components/cadastre-map'), { ssr: false })

const INITIAL: PlanFormData = {
  spaceType: 'jardin',
  superficie: '10-25',
  dimensions: '',
  adresse: '',
  exposition: 'plein-soleil',
  typeSol: 'limoneux',
  massifBas: false,
  formesMassif: 'organique',
  infrastructures: [],
  salonJardin: 'aucun',
  tableChaises: 'aucun',
  nbTransat: 0,
  parasol: false,
  voileOmbrage: false,
  hamac: false,
  style: 'naturel',
  couleursEviter: '',
  couleursUtiliser: '',
  niveauEntretien: 3,
  consommationEau: 'moderee',
  photoUrls: [],
  photoPositions: [],
  annotationUrl: null,
  budget: 1500,
}

const SPACE_TYPES: { value: SpaceType; label: string; emoji: string }[] = [
  { value: 'jardin', label: 'Jardin', emoji: '🌳' },
  { value: 'terrasse', label: 'Terrasse', emoji: '🪴' },
  { value: 'balcon', label: 'Balcon', emoji: '🌺' },
  { value: 'cour', label: 'Cour', emoji: '🧱' },
]

const SUPERFICIES: { value: Superficie; label: string }[] = [
  { value: '<10', label: '< 10 m²' },
  { value: '10-25', label: '10–25 m²' },
  { value: '25-50', label: '25–50 m²' },
  { value: '50-100', label: '50–100 m²' },
  { value: '100-200', label: '100–200 m²' },
  { value: '200+', label: '200+ m²' },
]

const EXPOSITIONS: { value: Exposition; label: string; emoji: string }[] = [
  { value: 'plein-soleil', label: 'Plein soleil', emoji: '☀️' },
  { value: 'mi-ombre', label: 'Mi-ombre', emoji: '⛅' },
  { value: 'ombre', label: 'Ombre', emoji: '🌥️' },
]

const SOLS: { value: TypeSol; label: string; desc: string }[] = [
  { value: 'limoneux', label: 'Limoneux', desc: 'Sol équilibré, fertile' },
  { value: 'argileux', label: 'Argileux', desc: 'Lourd, retient l\'eau' },
  { value: 'sableux', label: 'Sableux', desc: 'Léger, drainant' },
  { value: 'calcaire', label: 'Calcaire', desc: 'Sec, pH élevé' },
  { value: 'tourbeux', label: 'Tourbeux', desc: 'Acide, humide' },
]

const STYLES: { value: Style; label: string; emoji: string; desc: string }[] = [
  { value: 'naturel', label: 'Naturel', emoji: '🌿', desc: 'Sauvage et champêtre' },
  { value: 'contemporain', label: 'Contemporain', emoji: '⬛', desc: 'Épuré et structuré' },
  { value: 'potager', label: 'Potager', emoji: '🥕', desc: 'Productif et comestible' },
  { value: 'zen', label: 'Zen', emoji: '🪨', desc: 'Minimaliste et apaisant' },
  { value: 'provencal', label: 'Provençal', emoji: '💜', desc: 'Méditerranéen et sec' },
]

const INFRASTRUCTURES: { value: Infrastructure; label: string; emoji: string }[] = [
  { value: 'terrasse', label: 'Terrasse', emoji: '🪵' },
  { value: 'pergola', label: 'Pergola', emoji: '🏗️' },
  { value: 'sentier-pave', label: 'Sentier pavé', emoji: '🪨' },
  { value: 'rochers', label: 'Rochers / minéraux', emoji: '⛰️' },
]

const EAU_OPTIONS: { value: ConsommationEau; label: string; emoji: string; desc: string }[] = [
  { value: 'faible', label: 'Faible', emoji: '💧', desc: 'Plantes rustiques, peu d\'arrosage' },
  { value: 'moderee', label: 'Modérée', emoji: '💧💧', desc: 'Arrosage régulier' },
  { value: 'elevee', label: 'Élevée', emoji: '💧💧💧', desc: 'Jardin luxuriant, besoin en eau important' },
  { value: 'ecologique', label: 'Écologique 🌿', emoji: '♻️', desc: 'Zéro arrosage après installation' },
]

function StepDot({ step, current }: { step: number; current: number }) {
  const done = step < current
  const active = step === current
  return (
    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
      done ? 'bg-emerald-600 text-white' : active ? 'bg-stone-900 text-white' : 'bg-stone-200 text-stone-500'
    }`}>
      {done ? '✓' : step}
    </div>
  )
}

export default function CreerPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<PlanFormData>(INITIAL)
  const [cadastre, setCadastre] = useState<CadastreParcelle | null>(null)
  const [loadingCadastre, setLoadingCadastre] = useState(false)
  const [uploadingPhotos, setUploadingPhotos] = useState(false)
  const [annotated, setAnnotated] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [photoPreviewUrls, setPhotoPreviewUrls] = useState<string[]>([])

  const set = <K extends keyof PlanFormData>(key: K, value: PlanFormData[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const toggleInfra = (v: Infrastructure) =>
    set('infrastructures', form.infrastructures.includes(v)
      ? form.infrastructures.filter((x) => x !== v)
      : [...form.infrastructures, v])

  const handleAddressBlur = async () => {
    if (form.adresse.length < 10) return
    setLoadingCadastre(true)
    const parcelle = await fetchCadastreParcelle(form.adresse)
    setCadastre(parcelle)
    setLoadingCadastre(false)
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 6)
    if (!files.length) return
    setUploadingPhotos(true)

    const previews = files.map((f) => URL.createObjectURL(f))
    setPhotoPreviewUrls(previews)

    const supabase = createBrowserSupabase()
    const urls: string[] = []
    for (const file of files) {
      const ext = file.name.split('.').pop()
      const path = `photos/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
      const { error } = await supabase.storage.from('plan-uploads').upload(path, file)
      if (!error) {
        const { data } = supabase.storage.from('plan-uploads').getPublicUrl(path)
        urls.push(data.publicUrl)
      }
    }
    set('photoUrls', urls)
    setUploadingPhotos(false)
  }

  const handleAnnotationExport = useCallback(async (dataUrl: string) => {
    const supabase = createBrowserSupabase()
    const base64 = dataUrl.split(',')[1]
    const byteArray = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
    const path = `annotations/${Date.now()}.png`
    const { error } = await supabase.storage.from('plan-uploads').upload(path, byteArray, { contentType: 'image/png' })
    if (!error) {
      const { data } = supabase.storage.from('plan-uploads').getPublicUrl(path)
      set('annotationUrl', data.publicUrl)
    }
    setAnnotated(true)
  }, [])

  const handleSubmit = async () => {
    setSubmitting(true)
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ formData: form }),
    })
    if (!res.ok) { setSubmitting(false); return }
    const { planId } = await res.json()
    router.push(`/chargement?id=${planId}`)
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white border-b border-stone-100">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <a href="/" className="text-lg font-bold text-emerald-700">🌿 Edenia</a>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <StepDot step={s} current={step} />
                {s < 4 && <div className={`h-px w-8 ${s < step ? 'bg-emerald-400' : 'bg-stone-200'}`} />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-10">

        {/* Step 1 */}
        {step === 1 && (
          <div className="flex flex-col gap-8">
            <div>
              <h2 className="text-2xl font-bold text-stone-900 mb-1">Votre espace</h2>
              <p className="text-stone-500">Dites-nous où vous jardinez.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-3">Type d&apos;espace</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {SPACE_TYPES.map((s) => (
                  <button key={s.value} onClick={() => set('spaceType', s.value)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${form.spaceType === s.value ? 'border-emerald-600 bg-emerald-50' : 'border-stone-200 hover:border-stone-300 bg-white'}`}>
                    <span className="text-3xl">{s.emoji}</span>
                    <span className="text-sm font-medium text-stone-700">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-3">Superficie approximative</label>
              <div className="grid grid-cols-3 gap-3">
                {SUPERFICIES.map((s) => (
                  <button key={s.value} onClick={() => set('superficie', s.value)}
                    className={`py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${form.superficie === s.value ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-stone-200 hover:border-stone-300 bg-white text-stone-700'}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">Dimensions (optionnel)</label>
              <input type="text" placeholder="ex : 4m × 8m"
                value={form.dimensions} onChange={(e) => set('dimensions', e.target.value)}
                className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">Adresse complète</label>
              <input type="text" placeholder="12 rue des Lilas, 75020 Paris"
                value={form.adresse}
                onChange={(e) => set('adresse', e.target.value)}
                onBlur={handleAddressBlur}
                className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              {loadingCadastre && <p className="text-xs text-stone-400 mt-1">Récupération du cadastre...</p>}
              {!loadingCadastre && cadastre && <p className="text-xs text-emerald-600 mt-1">✓ Parcelle cadastrale trouvée ({cadastre.superficieM2} m²)</p>}
            </div>

            <button onClick={() => setStep(2)}
              disabled={!form.spaceType || !form.superficie}
              className="w-full py-4 bg-stone-900 text-white font-semibold rounded-2xl hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              Continuer →
            </button>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="flex flex-col gap-8">
            <div>
              <h2 className="text-2xl font-bold text-stone-900 mb-1">Conditions & contraintes</h2>
              <p className="text-stone-500">Pour sélectionner les plantes les plus adaptées.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-3">Exposition</label>
              <div className="grid grid-cols-3 gap-3">
                {EXPOSITIONS.map((e) => (
                  <button key={e.value} onClick={() => set('exposition', e.value)}
                    className={`flex flex-col items-center gap-2 py-4 rounded-xl border-2 transition-all ${form.exposition === e.value ? 'border-emerald-600 bg-emerald-50' : 'border-stone-200 hover:border-stone-300 bg-white'}`}>
                    <span className="text-2xl">{e.emoji}</span>
                    <span className="text-sm font-medium text-stone-700">{e.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-3">Type de sol</label>
              <div className="grid grid-cols-1 gap-2">
                {SOLS.map((s) => (
                  <button key={s.value} onClick={() => set('typeSol', s.value)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all text-left ${form.typeSol === s.value ? 'border-emerald-600 bg-emerald-50' : 'border-stone-200 hover:border-stone-300 bg-white'}`}>
                    <span className="font-medium text-stone-800">{s.label}</span>
                    <span className="text-xs text-stone-500">{s.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-3">Préférence de hauteur</label>
              <div className="flex gap-3">
                {[
                  { val: false, label: '🌸 Massifs bas', desc: 'Vue dégagée' },
                  { val: true, label: '🌿 Haie écran', desc: 'Intimité' },
                ].map((opt) => (
                  <button key={String(opt.val)} onClick={() => set('massifBas', opt.val)}
                    className={`flex-1 flex flex-col items-center gap-1 py-4 rounded-xl border-2 transition-all ${form.massifBas === opt.val ? 'border-emerald-600 bg-emerald-50' : 'border-stone-200 hover:border-stone-300 bg-white'}`}>
                    <span className="text-lg">{opt.label}</span>
                    <span className="text-xs text-stone-500">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 py-4 border border-stone-200 text-stone-700 font-semibold rounded-2xl hover:bg-stone-100 transition-colors">← Retour</button>
              <button onClick={() => setStep(3)} className="flex-1 py-4 bg-stone-900 text-white font-semibold rounded-2xl hover:bg-stone-800 transition-colors">Continuer →</button>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="flex flex-col gap-8">
            <div>
              <h2 className="text-2xl font-bold text-stone-900 mb-1">Style & aménagement</h2>
              <p className="text-stone-500">Pour un jardin qui vous ressemble.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-3">Style souhaité</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {STYLES.map((s) => (
                  <button key={s.value} onClick={() => set('style', s.value)}
                    className={`flex flex-col items-start gap-1 p-4 rounded-xl border-2 transition-all ${form.style === s.value ? 'border-emerald-600 bg-emerald-50' : 'border-stone-200 hover:border-stone-300 bg-white'}`}>
                    <span className="text-2xl">{s.emoji}</span>
                    <span className="font-medium text-stone-800 text-sm">{s.label}</span>
                    <span className="text-xs text-stone-500">{s.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">Forme des massifs</label>
              <div className="flex gap-3">
                {[
                  { val: 'organique' as FormesMassif, label: '〰️ Organique', desc: 'Courbes naturelles' },
                  { val: 'geometrique' as FormesMassif, label: '📐 Géométrique', desc: 'Lignes droites' },
                ].map((opt) => (
                  <button key={opt.val} onClick={() => set('formesMassif', opt.val)}
                    className={`flex-1 flex flex-col items-center gap-1 py-4 rounded-xl border-2 transition-all ${form.formesMassif === opt.val ? 'border-emerald-600 bg-emerald-50' : 'border-stone-200 hover:border-stone-300 bg-white'}`}>
                    <span className="font-medium text-stone-800">{opt.label}</span>
                    <span className="text-xs text-stone-500">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-3">Infrastructures à intégrer</label>
              <div className="grid grid-cols-2 gap-3">
                {INFRASTRUCTURES.map((i) => (
                  <button key={i.value} onClick={() => toggleInfra(i.value)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${form.infrastructures.includes(i.value) ? 'border-emerald-600 bg-emerald-50' : 'border-stone-200 hover:border-stone-300 bg-white'}`}>
                    <span>{i.emoji}</span>
                    <span className="text-sm font-medium text-stone-700">{i.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-stone-50 border border-stone-200 rounded-xl p-5 flex flex-col gap-4">
              <h3 className="font-semibold text-stone-800">Mobilier de jardin</h3>

              {[
                { label: 'Salon lounge', key: 'salonJardin', opts: ['aucun', '4', '6', '8+'] as SalonJardin[] },
                { label: 'Table + chaises', key: 'tableChaises', opts: ['aucun', '4', '6', '8+'] as TableChaises[] },
              ].map((item) => (
                <div key={item.key}>
                  <label className="text-sm text-stone-600 mb-2 block">{item.label}</label>
                  <div className="flex gap-2">
                    {item.opts.map((o) => (
                      <button key={o} onClick={() => set(item.key as 'salonJardin' | 'tableChaises', o)}
                        className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${form[item.key as 'salonJardin' | 'tableChaises'] === o ? 'bg-stone-800 text-white border-stone-800' : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'}`}>
                        {o === 'aucun' ? 'Aucun' : `${o} pers.`}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div>
                <label className="text-sm text-stone-600 mb-2 block">Transats / bains de soleil</label>
                <div className="flex gap-2">
                  {([0, 1, 2, 3] as NbTransat[]).map((n) => (
                    <button key={n} onClick={() => set('nbTransat', n)}
                      className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${form.nbTransat === n ? 'bg-stone-800 text-white border-stone-800' : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'}`}>
                      {n === 0 ? 'Aucun' : n === 3 ? '3+' : n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {[
                  { key: 'parasol', label: '☂️ Parasol' },
                  { key: 'voileOmbrage', label: '⛱️ Voile d\'ombrage' },
                  { key: 'hamac', label: '🪢 Hamac' },
                ].map((item) => (
                  <button key={item.key} onClick={() => set(item.key as 'parasol' | 'voileOmbrage' | 'hamac', !form[item.key as 'parasol' | 'voileOmbrage' | 'hamac'])}
                    className={`px-4 py-2 rounded-full border text-sm font-medium transition-all ${form[item.key as 'parasol' | 'voileOmbrage' | 'hamac'] ? 'bg-stone-800 text-white border-stone-800' : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'}`}>
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-3">Consommation en eau</label>
              <div className="grid grid-cols-1 gap-2">
                {EAU_OPTIONS.map((o) => (
                  <button key={o.value} onClick={() => set('consommationEau', o.value)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all text-left ${form.consommationEau === o.value ? 'border-emerald-600 bg-emerald-50' : 'border-stone-200 hover:border-stone-300 bg-white'}`}>
                    <div className="flex items-center gap-3">
                      <span>{o.emoji}</span>
                      <span className="font-medium text-stone-800">{o.label}</span>
                    </div>
                    <span className="text-xs text-stone-500">{o.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">
                Niveau d&apos;entretien : {['', 'Minime', 'Réduit', 'Modéré', 'Régulier', 'Passionné'][form.niveauEntretien]}
              </label>
              <input type="range" min={1} max={5} value={form.niveauEntretien}
                onChange={(e) => set('niveauEntretien', Number(e.target.value))}
                className="w-full accent-emerald-600" />
              <div className="flex justify-between text-xs text-stone-400 mt-1">
                <span>Minime</span><span>Passionné</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Couleurs à éviter</label>
                <input type="text" placeholder="ex : rouge, orange"
                  value={form.couleursEviter} onChange={(e) => set('couleursEviter', e.target.value)}
                  className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Couleurs à favoriser</label>
                <input type="text" placeholder="ex : blanc, violet, vert"
                  value={form.couleursUtiliser} onChange={(e) => set('couleursUtiliser', e.target.value)}
                  className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm" />
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 py-4 border border-stone-200 text-stone-700 font-semibold rounded-2xl hover:bg-stone-100 transition-colors">← Retour</button>
              <button onClick={() => setStep(4)} className="flex-1 py-4 bg-stone-900 text-white font-semibold rounded-2xl hover:bg-stone-800 transition-colors">Continuer →</button>
            </div>
          </div>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <div className="flex flex-col gap-8">
            <div>
              <h2 className="text-2xl font-bold text-stone-900 mb-1">Photos & annotation</h2>
              <p className="text-stone-500">Pour que l&apos;IA comprenne votre espace existant.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">Photos de votre espace (1–6 photos)</label>
              <label className={`flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${uploadingPhotos ? 'border-stone-200 bg-stone-50' : 'border-stone-300 hover:border-emerald-400 hover:bg-emerald-50'}`}>
                <span className="text-4xl">{uploadingPhotos ? '⏳' : '📸'}</span>
                <span className="text-sm font-medium text-stone-700">
                  {uploadingPhotos ? 'Upload en cours...' : form.photoUrls.length > 0 ? `${form.photoUrls.length} photo(s) uploadée(s)` : 'Cliquez pour sélectionner vos photos'}
                </span>
                <span className="text-xs text-stone-400">JPG, PNG, HEIC, PDF • Max 10 MB par fichier</span>
                <input type="file" accept="image/*,.pdf" multiple max={6} onChange={handlePhotoUpload} className="hidden" />
              </label>
              {photoPreviewUrls.length > 0 && (
                <div className="flex gap-2 mt-3 overflow-x-auto">
                  {photoPreviewUrls.map((url, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={url} alt={`Photo ${i + 1}`} className="h-16 w-24 object-cover rounded-lg border border-stone-200 flex-shrink-0" />
                  ))}
                </div>
              )}
            </div>

            {cadastre && photoPreviewUrls.length > 0 && (
              <div className="flex flex-col gap-3">
                <h3 className="font-semibold text-stone-800">📍 Positionnement des prises de vue</h3>
                <p className="text-xs text-stone-500">Parcelle cadastrale : {cadastre.superficieM2} m² · Placez vos marqueurs sur la carte</p>
                <CadastreMap
                  parcelle={cadastre}
                  photoCount={photoPreviewUrls.length}
                  onChange={(positions: PhotoPosition[]) => set('photoPositions', positions)}
                />
              </div>
            )}

            {photoPreviewUrls.length > 0 && (
              <div className="flex flex-col gap-3">
                <h3 className="font-semibold text-stone-800">🎨 Annotez votre première photo</h3>
                <p className="text-xs text-stone-500">
                  Indiquez les zones à <span className="text-emerald-600 font-medium">conserver</span>,{' '}
                  <span className="text-red-500 font-medium">remodeliser</span> ou protéger des{' '}
                  <span className="text-orange-500 font-medium">vis-à-vis</span>.
                </p>
                <AnnotationCanvas imageSrc={photoPreviewUrls[0]} onExport={handleAnnotationExport} />
                {annotated && <p className="text-xs text-emerald-600">✓ Annotation sauvegardée</p>}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">
                Budget : {form.budget.toLocaleString('fr-FR')} €
              </label>
              <input type="range" min={100} max={10000} step={100} value={form.budget}
                onChange={(e) => set('budget', Number(e.target.value))}
                className="w-full accent-emerald-600" />
              <div className="flex justify-between text-xs text-stone-400 mt-1">
                <span>100 €</span><span>10 000 €</span>
              </div>
            </div>

            <div className="bg-emerald-50 rounded-xl p-5 border border-emerald-100 text-sm text-stone-700 flex flex-col gap-1">
              <p className="font-semibold text-emerald-800 mb-2">Récapitulatif</p>
              <p>🏡 {SPACE_TYPES.find(s => s.value === form.spaceType)?.label} · {SUPERFICIES.find(s => s.value === form.superficie)?.label}</p>
              <p>☀️ {EXPOSITIONS.find(e => e.value === form.exposition)?.label} · Sol {SOLS.find(s => s.value === form.typeSol)?.label}</p>
              <p>🎨 Style {STYLES.find(s => s.value === form.style)?.label} · {form.formesMassif === 'organique' ? 'Formes organiques' : 'Formes géométriques'}</p>
              <p>💰 Budget {form.budget.toLocaleString('fr-FR')} €</p>
              {form.photoUrls.length > 0 && <p>📸 {form.photoUrls.length} photo(s) uploadée(s){annotated ? ' · annotée' : ''}</p>}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="flex-1 py-4 border border-stone-200 text-stone-700 font-semibold rounded-2xl hover:bg-stone-100 transition-colors">← Retour</button>
              <button onClick={handleSubmit} disabled={form.photoUrls.length === 0 || submitting}
                className="flex-2 flex-grow py-4 bg-emerald-600 text-white font-bold rounded-2xl hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-lg">
                {submitting ? '⏳ Génération en cours...' : '✨ Générer mon plan'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
