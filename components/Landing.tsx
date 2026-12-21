import Link from 'next/link'
import { BLOCKS, blockOf } from '@/lib/roadmapBlocks'
import type { Roadmap } from '@/lib/roadmaps'
import type { Product } from '@/lib/types'
import { formatPrice } from '@/lib/types'

const panel = 'relative rounded-3xl border border-accent/15 bg-white/[0.03] backdrop-blur-xl p-6'
const h2 = 'font-display text-3xl md:text-5xl text-cream mb-5'

export default function Landing({ roadmaps, programmes }: { roadmaps: Roadmap[]; programmes: Product[] }) {
  return (
    <main className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#4ADE80_1px,transparent_1px),linear-gradient(90deg,#4ADE80_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="relative max-w-5xl mx-auto px-5">
        <nav className="flex justify-between items-center py-5 text-sm">
          <span className="font-display text-xl text-cream">THE SMART WAY</span>
          <Link href="/login?view=login" className="btn-ghost px-4 py-2 rounded-full">Se connecter</Link>
        </nav>

        <header className="py-16 grid md:grid-cols-[1.4fr_1fr] gap-10 items-center">
          <div>
            <h1 className="font-display text-6xl md:text-8xl leading-[0.9] text-cream">Tout ton coaching au même endroit</h1>
            <p className="text-mist mt-5 max-w-md">Programmes, roadmaps, outils, actu et messagerie avec ton coach.</p>
            <Link href="/login" className="btn-primary inline-block mt-7 px-7 py-3 rounded-full">Créer mon compte</Link>
          </div>
          <div aria-hidden className="mx-auto w-64 h-64 rounded-full p-[3px] bg-[conic-gradient(#4ADE80_0_70%,transparent_70%)] shadow-[0_0_80px_-10px_#4ADE80]">
            <div className="w-full h-full rounded-full bg-forest flex flex-col items-center justify-center">
              <span className="font-display text-6xl text-cream tabular-nums">00:42</span>
              <span className="text-xs text-mist">Timer d’entraînement</span>
            </div>
          </div>
        </header>

        <section className="py-10">
          <h2 className={h2}>Les programmes</h2>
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

        <section className="py-10">
          <h2 className={h2}>Les roadmaps</h2>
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

        <section className="py-10 grid md:grid-cols-3 gap-3">
          {[
            ['Outils', 'Un timer pour rythmer tes séances. D’autres outils arriveront.'],
            ['Les infos', '5 articles par jour : science, nutrition, sport et mental.'],
            ['Messagerie', 'Écris à ton coach directement depuis ton espace.'],
          ].map(([t, d]) => (
            <div key={t} className={panel}>
              <h2 className="font-display text-3xl text-cream">{t}</h2>
              <p className="text-sm text-mist mt-2">{d}</p>
            </div>
          ))}
        </section>

        <footer className="py-14 text-center">
          <Link href="/rejoindre" className="btn-primary inline-block px-7 py-3 rounded-full">Rejoindre le coaching</Link>
          <Link href="/contact" className="block mt-4 text-sm text-mist">Nous contacter</Link>
        </footer>
      </div>
    </main>
  )
}
