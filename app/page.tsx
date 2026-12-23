import Landing from '@/components/Landing'
import { getRoadmaps } from '@/lib/roadmaps'
import { BLOCKS, blockOf } from '@/lib/roadmapBlocks'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { formatPrice, type Product } from '@/lib/types'
import ClientNav from '@/components/client/ClientNav'
import {
  CalendarDays,
  Clock,
  MessageCircleMore,
  Salad,
  Hand,
  Book,
  Newspaper
} from 'lucide-react'

export default async function HomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const previewRoadmaps = getRoadmaps()

  if (!user) {
    const { data: programmes } = await supabase
      .from('products').select('*').eq('published', true).eq('category', 'programme')
    return <Landing roadmaps={getRoadmaps()} programmes={programmes ?? []} />
  }

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false })
    .limit(3)

  let profile = null
  if (user) {
    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()

    profile = data
  }

  const services = [
    {
      icon: CalendarDays,
      title: 'Planning personnalisé',
      desc: 'Emploi du temps adapté, mis à jour chaque semaine.',
      href: '/espace',
    },
    {
      icon: MessageCircleMore,
      title: 'Échange direct',
      desc: 'Messagerie avec ton coach. Suivi constant.',
      href: '/contact',
    },
    {
      icon: Clock,
      title: 'Timer',
      desc: 'Un excellent outil pour tes ses sessions.',
      href: '/outils/timer',
    },
    {
      icon: Book,
      title: 'E-book',
      desc: 'Des ressources pour développer tes connaissances et reprendre le contrôle.',
      href: '/boutique',
    },
    {
      icon: Salad,
      title: 'Nutrition',
      desc: 'Une roadmap conçue par nos experts pour vous guider vers la liberté alimentaire.',
      href: '#roadmaps',
    },
    {
      icon: Newspaper,
      title: 'Actu du jour',
      desc: "5 articles par jour : progrès scientifiques, nutrition, sport et mental. L'essentiel, sans te noyer.",
      href: '/espace/notification?tab=actu',
    },
  ]

  return (
    <div className="min-h-screen text-cream">
      {/* Nav */}
      <ClientNav user={profile} />

      {/* Hero */}
      <section className="relative isolate max-w-6xl mx-auto px-5 md:px-8 pt-20 md:pt-28 pb-16 md:pb-24 grid lg:grid-cols-[1.1fr_.9fr] gap-12 items-center overflow-hidden">
        <div className="relative text-center lg:text-left">
          <div className="inline-flex items-center gap-2 border border-border bg-forest-mid/30 text-muted text-xs uppercase tracking-[0.18em] px-4 py-2 rounded-full mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-lime" aria-hidden />
            Coaching • Nutrition
          </div>

          <h1 className="font-display font-bold text-[clamp(2.65rem,7.5vw,7rem)] leading-[0.9] tracking-[-0.06em] mb-6">
            TRANSFORME
            <br />
            TON <span className="text-accent">CORPS,</span>
            <br />
            TRANSFORME
            <br />
            TA VIE.
          </h1>

          <p className="text-muted text-base max-w-lg mx-auto lg:mx-0 mb-8 leading-relaxed">
            Un accompagnement sur mesure, des programmes éprouvés, des outils utiles
            et des prestations pensées pour t’aider à mieux bouger, mieux récupérer
            et mieux vivre dans ton corps.
          </p>

          <div className="flex gap-3 flex-wrap justify-center lg:justify-start">
            <Link href="/contact" className="btn-primary py-3 px-7 text-sm">
              Contacter le coach
            </Link>
          </div>
        </div>
        <div
          role="img"
          aria-label="Forêt brumeuse, dans l’univers visuel de The Smart Way"
          className="hidden lg:block relative aspect-[4/5] max-h-[34rem] rounded-2xl border border-border overflow-hidden bg-cover bg-center shadow-glass"
          style={{ backgroundImage: "linear-gradient(180deg,rgba(7,17,13,0.06),rgba(7,17,13,0.76)),url('/hero-bg-web.jpg')" }}
        >
          <div className="absolute inset-x-0 bottom-0 p-7">
            <p className="section-label mb-2">The Smart Way</p>
            <p className="font-display font-semibold text-3xl leading-tight text-cream">Une méthode claire.<br />Un progrès durable.</p>
          </div>
          <div aria-hidden className="absolute top-6 right-6 w-14 h-14 rounded-full border border-cream/25 grid place-items-center text-xs tracking-widest text-cream">TSW</div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-forest-mid/25 py-9 md:py-11">
        <div className="max-w-4xl mx-auto flex justify-center gap-10 md:gap-24 flex-wrap px-6">
          {[
            { value: '+20', label: 'Clients transformés' },
            { value: '2 ans', label: "D'expérience" },
            { value: '100%', label: 'Objectifs atteints' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-display font-semibold text-4xl md:text-5xl text-lime">{s.value}</p>
              <p className="text-xs text-muted mt-2">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="max-w-6xl mx-auto px-5 md:px-8 py-20 md:py-28">
        <div className="mb-10 md:mb-12">
          <p className="section-label mb-3">Ce qu'on fait ensemble</p>
          <h2 className="page-title">TOUT POUR <span className="text-accent">RÉUSSIR</span></h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((item) => {
            const Icon = item.icon
            return (
              <Link key={item.title} href={item.href} className="group">
                <div className="card p-5 md:p-6 border border-border rounded-2xl transition-all duration-200 hover:border-accent/45 hover:bg-forest-mid/25 hover:-translate-y-1 cursor-pointer h-full flex flex-col justify-between">
                  <div>
                    <div className="w-9 h-9 bg-white/5 border border-border rounded-xl flex items-center justify-center mb-4 group-hover:border-accent/40 group-hover:bg-accent/8 transition-all duration-200">
                      <Icon className="w-4 h-4 text-lime" />
                    </div>
                    <h3 className="text-sm font-medium text-cream mb-1.5">{item.title}</h3>
                    <p className="text-xs text-muted leading-relaxed">{item.desc}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-xs text-dim">Accéder</span>
                    <span className="text-accent text-sm opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Roadmaps */}
      <section id="roadmaps" className="max-w-6xl mx-auto px-5 md:px-8 pb-20 scroll-mt-24">
        <p className="section-label mb-3">Progression</p>
        <h2 className="page-title mb-6">LES ROADMAPS</h2>
        {BLOCKS.map(block => (
          <div key={block} className="mb-6">
            <h3 className="text-xs text-muted uppercase tracking-wider mb-2">{block}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {previewRoadmaps.filter(rm => blockOf(rm.slug) === block).map(rm => (
                <Link key={rm.slug} href="/boutique" className="card p-4 md:p-5 rounded-2xl border border-border transition-all duration-200 hover:border-accent/40 hover:-translate-y-1" style={{ borderTopColor: rm.color, borderTopWidth: 2 }}>
                  <div className="text-2xl mb-3">{rm.emoji}</div>
                  <p className="text-xs font-medium text-cream">{rm.title} · Niveau {rm.level}</p>
                  <p className="text-xs text-dim mt-1">{rm.description}</p>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Produits mis en avant */}
      {products && products.length > 0 && (
        <section className="max-w-6xl mx-auto px-5 md:px-8 pb-24">
          <p className="section-label mb-3">Boutique</p>
          <div className="flex items-end justify-between mb-8">
            <h2 className="page-title">PROGRAMMES &amp; RESSOURCES</h2>
            <Link href="/boutique" className="text-xs text-accent hover:text-cream transition-colors tracking-wide">
              Tout voir →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {products.map((p: Product) => (
              <div key={p.id} className="card overflow-hidden group border border-border rounded-2xl hover:border-accent/35 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-glass">
                <div className="h-32 m-2 bg-white/4 rounded-xl flex items-center justify-center relative">
                  <span className="text-5xl">
                    {p.category === 'programme' ? '💪' : p.category === 'ebook' ? '📖' : '🗺️'}
                  </span>
                  {p.badge && (
                    <span className="absolute top-2.5 right-2.5 text-xs px-2.5 py-0.5 rounded-full glass-pill text-accent">
                      {p.badge}
                    </span>
                  )}
                </div>
                <div className="p-4 pt-2">
                  <p className="section-label mb-1">{p.category}</p>
                  <p className="text-sm font-medium text-cream mb-3 leading-snug">{p.name}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-2xl text-cream">{formatPrice(p.price_cents)}</span>
                    <Link href="/boutique" className="text-xs text-dim group-hover:text-accent transition-colors">Voir →</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Témoignages */}
      <section className="max-w-6xl mx-auto px-5 md:px-8 pb-24">
        <p className="section-label mb-3">Résultats</p>
        <h2 className="page-title mb-8">ILS ONT CHANGÉ</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: 'Sarah B', result: '−10 kg en 3 mois', quote: '"Un coaching exceptionnel, les résultats sont là et je me sens revivre."' },
          ].map((t) => (
            <div key={t.name} className="card p-5 rounded-2xl border border-border">
              <p className="text-sm font-semibold text-cream">{t.name}</p>
              <p className="text-xs text-lime mt-0.5 mb-3 font-medium">{t.result}</p>
              <p className="text-xs text-muted leading-relaxed italic">{t.quote}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="brand-panel max-w-6xl mx-5 md:mx-auto mb-20 px-6 md:px-12 py-16 md:py-24 text-center">
          <p className="section-label mb-4">Le prochain pas</p>
          <h2 className="page-title mb-4">Prêt à transformer ta vie ?</h2>
          <p className="text-muted max-w-xl mx-auto mb-8">Rejoins la communauté The Smart Way et commence ton parcours de transformation dès aujourd'hui.</p>
          <Link href="/rejoindre" className="btn-primary py-3 px-7 text-sm">
            Rejoindre maintenant
          </Link>
        </div>
      </section>
    </div>
  )
}