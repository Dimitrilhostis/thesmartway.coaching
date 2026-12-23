'use client'
import Link from 'next/link'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import type { Product } from '@/lib/types'
import { formatPrice } from '@/lib/types'
import { ease } from './Video'

const cardClass =
  'relative flex flex-col h-full rounded-3xl border border-border bg-surface/90 backdrop-blur-xl p-7 transition-all duration-200 hover:-translate-y-1 hover:border-accent/55 hover:bg-forest-mid/30'

function TiltCard({ href, index, children }: { href: string; index: number; children: React.ReactNode }) {
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 200, damping: 20 })
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-7, 7]), { stiffness: 200, damping: 20 })

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 60, rotate: index % 2 ? 2 : -2 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={reduce ? { duration: 0 } : { duration: 0.8, delay: index * 0.1, ease }}
      style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
      onMouseMove={e => {
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width - 0.5)
        my.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onMouseLeave={() => { mx.set(0); my.set(0) }}
    >
      <Link href={href} className={cardClass}>{children}</Link>
    </motion.div>
  )
}

export default function Programmes({ programmes }: { programmes: Product[] }) {
  return (
    <section id="programmes" className="max-w-6xl mx-auto px-5 lg:px-16 py-28 scroll-mt-24">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
        <div>
          <p className="section-label mb-3">Les programmes</p>
          <h2 className="font-display text-5xl md:text-7xl text-cream leading-[0.9] text-balance">
            Choisis ton <span className="text-accent">point de départ</span>
          </h2>
        </div>
        <p className="text-mist leading-relaxed max-w-sm text-pretty">
          Chaque programme est ensuite affiné avec ton coach. Tu commences là où tu en es, pas là où tu devrais être.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {programmes.map((p, i) => (
          <TiltCard key={p.id} href="/login" index={i}>
            <div className="flex items-start justify-between gap-4">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Programme</p>
              {p.badge && <span className="glass-pill text-accent text-xs px-3 py-0.5">{p.badge}</span>}
            </div>
            <h3 className="font-display text-4xl text-cream leading-none mt-6 text-balance">{p.name}</h3>
            {p.description && <p className="text-sm text-mist leading-relaxed mt-4 line-clamp-3">{p.description}</p>}
            <div className="flex items-end justify-between gap-4 mt-auto pt-8">
              <div>
                {p.original_price_cents && p.original_price_cents > p.price_cents && (
                  <p className="text-xs text-muted line-through">{formatPrice(p.original_price_cents)}</p>
                )}
                <p className="text-accent font-display text-4xl leading-none">{formatPrice(p.price_cents)}</p>
              </div>
              <span className="text-sm text-accent">Découvrir →</span>
            </div>
          </TiltCard>
        ))}

        <TiltCard href="/rejoindre" index={programmes.length}>
          <p className="text-xs uppercase tracking-[0.2em] text-muted">Sur mesure</p>
          <h3 className="font-display text-4xl text-cream leading-none mt-6 text-balance">Un programme construit avec ton coach</h3>
          <p className="text-sm text-mist leading-relaxed mt-4">
            Tu remplis un questionnaire, on échange, et ton plan est conçu de zéro pour toi.
          </p>
          <span className="text-sm text-accent mt-auto pt-8">Faire une demande →</span>
        </TiltCard>
      </div>
    </section>
  )
}
