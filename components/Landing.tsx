'use client'
import Link from 'next/link'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import type { Roadmap } from '@/lib/roadmaps'
import type { Product } from '@/lib/types'
import Hero from './landing/Hero'
import Manifesto from './landing/Manifesto'
import Marquee from './landing/Marquee'
import FeatureTour from './landing/FeatureTour'
import RoadmapIndex from './landing/RoadmapIndex'
import Programmes from './landing/Programmes'
import DayTimeline from './landing/DayTimeline'
import FinalCta from './landing/FinalCta'

export default function Landing({ roadmaps, programmes }: { roadmaps: Roadmap[]; programmes: Product[] }) {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.25])
  const veil = useTransform(scrollYProgress, [0, 0.12], [0, 0.55])

  return (
    <main className="relative overflow-x-clip">
      <motion.div
        aria-hidden
        style={reduce ? undefined : { scale: bgScale }}
        className="fixed inset-0 -z-10 bg-cover bg-center [background-image:linear-gradient(rgba(13,17,14,.72),rgba(13,17,14,.92)),url(/hero-bg-web.jpg)]"
      />
      <motion.div aria-hidden style={reduce ? { opacity: 0 } : { opacity: veil }} className="fixed inset-0 -z-10 bg-forest" />

      <nav aria-label="Navigation principale" className="sticky top-[calc(env(safe-area-inset-top)+12px)] z-50 mt-3 mx-4">
        <div className="max-w-6xl mx-auto min-h-14 px-5 md:px-6 flex items-center justify-between gap-5 rounded-2xl border border-border bg-forest/90 backdrop-blur-xl shadow-lg shadow-black/30">
          <a href="#top" className="shrink-0 font-display font-bold text-lg tracking-tight text-cream">THE <span className="text-accent">SMART</span> WAY</a>
          <div className="hidden md:flex items-center gap-6 text-sm text-muted">
            <a href="#ecosysteme" className="hover:text-cream transition-colors">L’écosystème</a>
            <a href="#programmes" className="hover:text-cream transition-colors">Programmes</a>
            <a href="#roadmaps" className="hover:text-cream transition-colors">Roadmaps</a>
          </div>
          <Link href="/login?view=login" className="btn-ghost px-4 py-2 text-sm">Se connecter</Link>
        </div>
      </nav>

      <Hero />
      <Manifesto />
      <Marquee />
      <FeatureTour />
      <RoadmapIndex roadmaps={roadmaps} />
      <Programmes programmes={programmes} />
      <DayTimeline />
      <FinalCta />
    </main>
  )
}
