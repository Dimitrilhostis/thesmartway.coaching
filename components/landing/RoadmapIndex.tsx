'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { BLOCKS, blockOf } from '@/lib/roadmapBlocks'
import type { Roadmap } from '@/lib/roadmaps'
import { ease } from './Video'

export default function RoadmapIndex({ roadmaps }: { roadmaps: Roadmap[] }) {
  return (
    <section id="roadmaps" className="max-w-6xl mx-auto px-5 lg:px-16 py-28 scroll-mt-24">
      <div className="grid lg:grid-cols-[1fr_2fr] gap-12">
        <div className="lg:sticky lg:top-32 self-start">
          <p className="section-label mb-3">Les roadmaps</p>
          <h2 className="font-display text-5xl md:text-7xl text-cream leading-[0.9] text-balance">
            Plus qu’un corps.<br />
            <span className="neon-text">Une vie.</span>
          </h2>
          <p className="text-mist leading-relaxed mt-5 max-w-sm text-pretty">
            Parce que bien vivre, c’est aussi savoir cuisiner, se masser, jouer de la musique ou se couper les cheveux.
            Chaque roadmap te guide étape par étape.
          </p>
          <Link href="/login" className="neon-btn inline-block px-6 py-2.5 rounded-full mt-8 text-sm">Débloquer les roadmaps</Link>
        </div>

        <div className="flex flex-col gap-12">
          {BLOCKS.map(block => {
            const items = roadmaps.filter(r => blockOf(r.slug) === block)
            if (!items.length) return null
            return (
              <div key={block}>
                <h3 className="text-xs uppercase tracking-[0.25em] text-muted mb-2">{block}</h3>
                <ul className="border-t border-cream/10">
                  {items.map((r, i) => (
                    <motion.li
                      key={r.slug}
                      initial={{ opacity: 0, x: 40 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.5 }}
                      transition={{ duration: 0.6, delay: i * 0.06, ease }}
                    >
                      <Link
                        href="/login"
                        className="group relative grid grid-cols-[auto_1fr_auto] md:grid-cols-[auto_minmax(0,14rem)_1fr_auto] items-center gap-x-4 gap-y-1 py-5 border-b border-cream/10 overflow-hidden"
                      >
                        <span
                          aria-hidden
                          className="absolute inset-0 origin-left scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100 transition-transform duration-500 ease-out"
                          style={{ background: `linear-gradient(90deg, ${r.color}40, transparent 80%)` }}
                        />
                        <span aria-hidden className="relative w-2.5 h-2.5 rounded-full" style={{ background: r.color, boxShadow: `0 0 12px ${r.color}` }} />
                        <span className="relative font-display text-4xl md:text-5xl text-cream leading-none transition-transform duration-500 group-hover:translate-x-2">
                          {r.title}
                        </span>
                        <span className="relative text-xs uppercase tracking-widest text-mist md:order-last">Niv. {r.level}</span>
                        <span className="relative col-span-3 md:col-span-1 text-sm text-mist leading-relaxed md:pl-4">{r.description}</span>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
