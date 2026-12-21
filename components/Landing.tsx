'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { BLOCKS, blockOf } from '@/lib/roadmapBlocks'
import type { Roadmap } from '@/lib/roadmaps'
import type { Product } from '@/lib/types'
import { formatPrice } from '@/lib/types'

const panel = 'relative rounded-3xl border border-accent/15 bg-white/[0.03] backdrop-blur-xl p-6 transition duration-300 hover:border-accent/50 hover:shadow-[0_0_50px_-15px_#4ADE80]'
const LINKS = [['programmes', 'Programmes'], ['outils', 'Outils'], ['roadmaps', 'Roadmaps'], ['infos', 'Infos'], ['messagerie', 'Messagerie']]

// Vidéo muette, lue quand elle est à l'écran. Fichier attendu : public/videos/<name>.mp4
function Video({ name }: { name: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current!
    const io = new IntersectionObserver(([e]) => e.isIntersecting ? v.play().catch(() => {}) : v.pause(), { threshold: 0.4 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <div className="relative aspect-video rounded-3xl overflow-hidden border border-accent/25 bg-forest-mid shadow-[0_0_80px_-25px_#4ADE80] mb-5">
      <span className="absolute inset-0 grid place-items-center text-sm text-mist">Vidéo à venir</span>
      <video ref={ref} src={`/videos/${name}.mp4`} muted loop playsInline preload="metadata" className="relative w-full h-full object-cover" />
    </div>
  )
}
const h2 = 'font-display text-3xl md:text-5xl text-cream mb-5'

export default function Landing({ roadmaps, programmes }: { roadmaps: Roadmap[]; programmes: Product[] }) {
  const menu = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return
      e.target.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' })
      io.unobserve(e.target)
    }), { threshold: 0.08 })
    document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <main className="relative overflow-x-clip">
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#4ADE80_1px,transparent_1px),linear-gradient(90deg,#4ADE80_1px,transparent_1px)] [background-size:48px_48px]" />
      <nav className="sticky top-0 z-50 border-b border-accent/10 bg-forest/70 backdrop-blur-xl pt-[env(safe-area-inset-top)]">
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between gap-4 text-sm">
          <a href="#top" className="font-display text-xl text-cream">THE SMART WAY</a>
          <div className="hidden md:flex gap-6">
            {LINKS.map(([id, t]) => <a key={id} href={`#${id}`} className="text-mist hover:text-accent">{t}</a>)}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login?view=login" className="btn-ghost px-4 py-2 rounded-full">Se connecter</Link>
            <details ref={menu} className="md:hidden">
              <summary aria-label="Menu" className="list-none cursor-pointer text-2xl text-cream">≡</summary>
              <div className="absolute left-0 right-0 top-full bg-forest border-b border-accent/20 p-5 flex flex-col gap-4">
                {LINKS.map(([id, t]) => <a key={id} href={`#${id}`} onClick={() => menu.current?.removeAttribute('open')} className="text-cream">{t}</a>)}
              </div>
            </details>
          </div>
        </div>
      </nav>
      <div id="top" className="relative max-w-5xl mx-auto px-5">
        <header className="py-16 md:py-24 text-center">
          <h1 className="font-display text-6xl md:text-8xl leading-[0.9] text-cream">Tout ton coaching au même endroit</h1>
          <p className="text-mist mt-5">Programmes, outils, roadmaps, actu et messagerie avec ton coach.</p>
          <Link href="/login" className="btn-primary inline-block my-8 px-7 py-3 rounded-full">Créer mon compte</Link>
          <Video name="hero" />
        </header>

        <section id="programmes" data-reveal className="py-10 scroll-mt-16">
          <h2 className={h2}>Les programmes</h2>
          <Video name="programmes" />
          <div className="grid md:grid-cols-3 gap-3">
            {programmes.map(p => (
              <Link key={p.id} href="/login" className={panel}>
                <h3 className="text-cream font-medium">{p.name}</h3>
                <p className="text-sm text-mist mt-2 line-clamp-3">{p.description}</p>
                <p className="text-accent mt-4">{formatPrice(p.price_cents)}</p>
              </Link>
            ))}
            {!programmes.length && <Link href="/rejoindre" className={panel}>Un programme construit avec ton coach. Faire une demande</Link>}
          </div>
        </section>

        <section id="outils" data-reveal className="py-10 scroll-mt-16">
          <h2 className={h2}>Les outils</h2>
          <p className="text-mist mb-5">Un timer pour rythmer tes séances. D’autres outils arriveront.</p>
          <Video name="outils" />
        </section>

        <section id="roadmaps" data-reveal className="py-10 scroll-mt-16">
          <h2 className={h2}>Les roadmaps</h2>
          <Video name="roadmaps" />
          {BLOCKS.map(block => (
            <div key={block} className="mb-5">
              <h3 className="text-accent mb-2">{block}</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {roadmaps.filter(r => blockOf(r.slug) === block).map(r => (
                  <Link key={r.slug} href="/login" className={panel} style={{ borderTopColor: r.color }}>
                    <span className="text-2xl">{r.emoji}</span>
                    <p className="text-sm text-cream mt-2">{r.title}, niveau {r.level}</p>
                    <p className="text-xs text-mist mt-1">{r.description}</p>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section id="infos" data-reveal className="py-10 scroll-mt-16">
          <h2 className={h2}>Les infos</h2>
          <p className="text-mist mb-5">5 articles par jour : science, nutrition, sport et mental.</p>
          <Video name="infos" />
        </section>

        <section id="messagerie" data-reveal className="py-10 scroll-mt-16">
          <h2 className={h2}>La messagerie</h2>
          <p className="text-mist mb-5">Écris à ton coach directement depuis ton espace.</p>
          <Video name="messagerie" />
        </section>

        <footer className="py-14 text-center">
          <Link href="/rejoindre" className="btn-primary inline-block px-7 py-3 rounded-full">Rejoindre le coaching</Link>
          <Link href="/contact" className="block mt-4 text-sm text-mist">Nous contacter</Link>
        </footer>
      </div>
    </main>
  )
}
