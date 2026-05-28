import Link from 'next/link'

const FEATURES = [
  { icon: '🌱', title: 'Sélection sur mesure', desc: 'Des plantes adaptées à votre sol, exposition et niveau de soin souhaité.' },
  { icon: '🤝', title: 'Associations compagnes', desc: 'Groupements végétaux qui se renforcent mutuellement, sans plantes incompatibles.' },
  { icon: '🎨', title: 'Visualisation IA', desc: "Une image réaliste de votre jardin générée avant même de planter la première bouture." },
  { icon: '📋', title: 'Plan clé en main', desc: "Étapes d'installation, conseils d'arrosage, évolution dans le temps et budget précis." },
]

const STEPS = [
  { num: '01', title: 'Décrivez votre espace', desc: 'Type de jardin, superficie, exposition, sol, style souhaité.' },
  { num: '02', title: 'Uploadez vos photos', desc: 'Annotez les zones à conserver, transformer ou protéger des regards.' },
  { num: '03', title: "L'IA crée votre plan", desc: 'Claude sélectionne les plantes, Gemini génère la visualisation.' },
  { num: '04', title: 'Débloquez et jardinez', desc: 'Plan complet avec liste de plantes, étapes et conseils personnalisés.' },
]

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Nav */}
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-stone-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="text-xl font-bold text-emerald-700">🌿 Edenia</span>
          <Link
            href="/creer"
            className="px-4 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-full hover:bg-emerald-700 transition-colors"
          >
            Créer mon plan
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex flex-col items-center text-center px-6 py-24 bg-gradient-to-b from-emerald-50 to-stone-50">
        <span className="inline-block px-4 py-1.5 bg-emerald-100 text-emerald-800 text-sm font-medium rounded-full mb-6">
          Paysagiste IA • Résultat en 2 minutes
        </span>
        <h1 className="text-5xl md:text-6xl font-bold text-stone-900 leading-tight max-w-3xl mb-6">
          Votre jardin parfait,<br />
          <span className="text-emerald-600">designé par l&apos;IA</span>
        </h1>
        <p className="text-xl text-stone-600 max-w-2xl mb-10 leading-relaxed">
          Décrivez votre espace, uploadez vos photos et obtenez un plan de jardin complet et personnalisé — plantes, associations, visualisation et budget.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/creer"
            className="px-8 py-4 bg-emerald-600 text-white text-lg font-semibold rounded-2xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
          >
            Créer mon plan jardin →
          </Link>
          <a
            href="#comment"
            className="px-8 py-4 bg-white text-stone-700 text-lg font-semibold rounded-2xl border border-stone-200 hover:border-stone-300 hover:bg-stone-50 transition-colors"
          >
            Comment ça marche
          </a>
        </div>
        <p className="text-sm text-stone-400 mt-4">À partir de 29€ • Satisfaction garantie</p>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {FEATURES.map((f) => (
          <div key={f.title} className="flex flex-col gap-3">
            <span className="text-4xl">{f.icon}</span>
            <h3 className="font-bold text-stone-900">{f.title}</h3>
            <p className="text-stone-500 text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* How it works */}
      <section id="comment" className="bg-white py-20">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-stone-900 mb-12">Comment ça marche</h2>
          <div className="grid sm:grid-cols-2 gap-8">
            {STEPS.map((s) => (
              <div key={s.num} className="flex gap-4">
                <span className="text-3xl font-black text-emerald-200 leading-none">{s.num}</span>
                <div>
                  <h3 className="font-bold text-stone-900 mb-1">{s.title}</h3>
                  <p className="text-stone-500 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h2 className="text-3xl font-bold text-stone-900 mb-4">Tarifs selon votre espace</h2>
        <p className="text-stone-500 mb-10">Paiement unique, plan valable à vie, téléchargeable.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {[
            { range: '< 10 m²', price: '29€' },
            { range: '10–25 m²', price: '49€' },
            { range: '25–50 m²', price: '79€' },
            { range: '50–100 m²', price: '99€' },
            { range: '100–200 m²', price: '149€' },
            { range: '200+ m²', price: '199€' },
          ].map((p) => (
            <div key={p.range} className="bg-stone-50 rounded-xl p-4 border border-stone-100">
              <div className="text-2xl font-bold text-emerald-700">{p.price}</div>
              <div className="text-xs text-stone-500 mt-1">{p.range}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-emerald-700 py-16 text-center px-6">
        <h2 className="text-3xl font-bold text-white mb-4">Prêt à transformer votre espace ?</h2>
        <p className="text-emerald-200 mb-8 text-lg">Résultat en 2 minutes. Satisfaction garantie ou remboursé.</p>
        <Link
          href="/creer"
          className="inline-block px-10 py-4 bg-white text-emerald-700 text-lg font-bold rounded-2xl hover:bg-emerald-50 transition-colors"
        >
          Commencer maintenant
        </Link>
      </section>

      <footer className="text-center text-sm text-stone-400 py-8">
        © {new Date().getFullYear()} Edenia · Jardin sur mesure par IA
      </footer>
    </div>
  )
}
