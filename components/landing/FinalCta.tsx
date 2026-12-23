'use client'
import { useRef } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ease } from './Video'

const STEPS = [
  { label: 'Étape 1', title: 'Tu candidates', text: 'Quelques infos sur toi et tes objectifs.' },
  { label: 'Étape 2', title: 'On fait le point', text: 'Un questionnaire précis, puis un échange avec ton coach.' },
  { label: 'Étape 3', title: 'Tu avances', text: 'Ton espace s’ouvre : programme, outils, roadmaps et messagerie.' },
]

export default function FinalCta() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.8, 1])
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0, 1])

  return (
    <section ref={ref} className="max-w-6xl mx-auto px-5 lg:px-16 pt-16 pb-24">
      <div className="grid md:grid-cols-3 gap-4 mb-28">
        {STEPS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={reduce ? false : { opacity: 0, y: 30 }}
            whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={reduce ? { duration: 0 } : { duration: 0.6, delay: i * 0.12, ease }}
            className="rounded-2xl border border-border bg-surface/90 backdrop-blur-xl p-6 transition-colors duration-200 hover:border-border-light"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-accent">{s.label}</p>
            <h3 className="font-display text-3xl text-cream mt-3">{s.title}</h3>
            <p className="text-sm text-mist leading-relaxed mt-2">{s.text}</p>
          </motion.div>
        ))}
      </div>

      <motion.div style={reduce ? { scale: 1, opacity: 1 } : { scale, opacity }} className="text-center">
        <h2 className="font-display text-[17vw] md:text-[9rem] leading-[0.85] text-cream">
          Fais-le<br />
          <span className="text-accent">intelligemment.</span>
        </h2>
        <p className="text-mist leading-relaxed max-w-md mx-auto mt-6 text-pretty">
          Rejoins The Smart Way et transforme ton corps, ton assiette et ton quotidien, sans t’épuiser.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
          <Link href="/rejoindre" className="btn-primary inline-block px-8 py-3.5 rounded-full">Rejoindre le coaching</Link>
          <Link href="/contact" className="btn-ghost px-6 py-3.5 rounded-full">Nous contacter</Link>
        </div>
      </motion.div>

      <footer className="mt-28 pt-8 border-t border-cream/10 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted">
        <p className="font-display text-xl text-cream">THE <span className="text-accent">SMART</span> WAY</p>
        <nav aria-label="Liens de pied de page" className="flex gap-6">
          <Link href="/contact" className="hover:text-cream transition-colors">Contact</Link>
          <Link href="/rejoindre" className="hover:text-cream transition-colors">Rejoindre</Link>
          <Link href="/login?view=login" className="hover:text-cream transition-colors">Se connecter</Link>
        </nav>
      </footer>
    </section>
  )
}
