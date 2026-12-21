'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Video, ease } from './Video'

const WORDS = ['sportif', 'nutrition', 'mental', 'lifestyle']

function RotatingWord() {
  const [i, setI] = useState(0)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => setI(n => (n + 1) % WORDS.length), 2200)
    return () => clearInterval(id)
  }, [reduce])
  return (
    <span className="relative inline-grid overflow-hidden text-pop font-semibold">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={WORDS[i]}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.45, ease }}
          className="[grid-area:1/1]"
        >
          {WORDS[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function Line({ children, delay, className }: { children: React.ReactNode; delay: number; className?: string }) {
  return (
    <span className="block overflow-hidden pb-2">
      <motion.span
        className={`block ${className ?? ''}`}
        initial={{ y: '110%' }}
        animate={{ y: 0 }}
        transition={{ duration: 0.9, delay, ease }}
      >
        {children}
      </motion.span>
    </span>
  )
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const textY = useTransform(scrollYProgress, [0, 0.5], ['0%', '-25%'])
  const textOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0])
  const videoScale = useTransform(scrollYProgress, [0, 0.45], [0.86, 1])
  const videoY = useTransform(scrollYProgress, [0, 0.45], [40, 0])

  return (
    <header ref={ref} id="top" className="relative px-5 pt-16 md:pt-24 pb-10">
      <motion.div style={{ y: textY, opacity: textOpacity }} className="max-w-5xl mx-auto text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-forest/50 backdrop-blur-md px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-mist"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-pop shadow-[0_0_10px_#FF1F8F]" aria-hidden />
          Coaching <RotatingWord />
        </motion.p>

        <h1 className="font-display text-[18vw] md:text-[10rem] leading-[0.85] tracking-wide text-cream mt-8">
          <Line delay={0.1}>Pas plus dur.</Line>
          <Line delay={0.25} className="neon-text">Plus malin.</Line>
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-mist text-base md:text-lg leading-relaxed max-w-xl mx-auto mt-6 text-pretty"
        >
          Sport, nutrition, mental et savoir-faire du quotidien. Un coach, une méthode,
          et une app qui réunit tout pour que tu avances sans te prendre la tête.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.75, ease }}
          className="flex flex-wrap items-center justify-center gap-4 mt-9"
        >
          <Link href="/login" className="neon-btn inline-block px-7 py-3 rounded-full">Créer mon compte</Link>
          <a href="#ecosysteme" className="btn-ghost px-6 py-3 rounded-full">Voir ce qu’il y a dedans</a>
        </motion.div>
      </motion.div>

      <motion.div style={{ scale: videoScale, y: videoY }} className="max-w-6xl mx-auto mt-16 origin-top">
        <Video name="hero" />
      </motion.div>
    </header>
  )
}
