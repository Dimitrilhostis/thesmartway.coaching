'use client'
import Link from 'next/link'
import { motion, useScroll, useTransform } from 'framer-motion'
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
  const { scrollYProgress } = useScroll()
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.25])
  const veil = useTransform(scrollYProgress, [0, 0.12], [0, 0.55])

  return (
    <main className="relative overflow-x-clip">
      <motion.div
        aria-hidden
        style={{ scale: bgScale }}
        className="fixed inset-0 -z-10 bg-cover bg-center [background-image:linear-gradient(rgba(13,17,14,.72),rgba(13,17,14,.92)),url(/hero-bg-web.jpg)]"
      />
      <motion.div aria-hidden style={{ opacity: veil }} className="fixed inset-0 -z-10 bg-forest" />

      <nav className="sticky top-[calc(env(safe-area-inset-top)+12px)] z-50 mt-3 mx-4">
        <div className="max-w-5xl mx-auto h-14 pl-6 pr-2 flex items-center justify-between rounded-full border border-[#28332B] bg-forest/60 backdrop-blur-xl shadow-lg shadow-black/30">
          <a href="#top" className="font-display text-xl text-cream">THE <span className="text-accent">SMART</span> WAY</a>
          <Link href="/login?view=login" className="btn-ghost px-4 py-2 rounded-full text-sm">Se connecter</Link>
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
