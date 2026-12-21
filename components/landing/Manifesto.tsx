'use client'
import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'

// Les mots précédés de * sont mis en valeur.
const TEXT =
  'Pas de régime miracle. Pas de programme copié-collé. On construit avec toi une *façon *de *vivre : bouger avec intention, manger avec plaisir, récupérer sans culpabilité, apprendre chaque jour. Le calme d’une forêt, *l’énergie *d’un *néon.'

function Word({ word, progress, range, hot }: { word: string; progress: MotionValue<number>; range: [number, number]; hot: boolean }) {
  const opacity = useTransform(progress, range, [0.14, 1])
  return (
    <motion.span style={{ opacity }} className={hot ? 'text-accent' : 'text-cream'}>
      {word}{' '}
    </motion.span>
  )
}

export default function Manifesto() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const words = TEXT.split(' ')

  return (
    <section ref={ref} aria-label="Notre état d’esprit" className={reduce ? 'py-32' : 'relative h-[220vh]'}>
      <div className={reduce ? '' : 'sticky top-0 h-screen flex items-center'}>
        <div className="max-w-5xl mx-auto px-5">
          <p className="section-label mb-6">Le mindset</p>
          <p className="font-display text-4xl md:text-7xl leading-[1.02] tracking-wide text-balance">
            {words.map((raw, i) => {
              const hot = raw.startsWith('*')
              const word = raw.replace('*', '')
              const start = (i / words.length) * 0.85
              return reduce ? (
                <span key={i} className={hot ? 'text-accent' : 'text-cream'}>{word} </span>
              ) : (
                <Word key={i} word={word} hot={hot} progress={scrollYProgress} range={[start, start + 0.08]} />
              )
            })}
          </p>
        </div>
      </div>
    </section>
  )
}
