'use client'
import { motion, useReducedMotion } from 'framer-motion'
import { cn } from './cn'

const ITEMS = ['Programmes', 'Roadmaps', 'Timer', 'Actu du jour', 'Messagerie', 'Nutrition', 'Mental', 'Sport']

function Row({ reverse, className, itemClass }: { reverse?: boolean; className: string; itemClass: string }) {
  const reduce = useReducedMotion()
  return (
    <div className={cn('flex overflow-hidden py-4', className)}>
      <motion.div
        className="flex shrink-0"
        animate={reduce ? undefined : { x: reverse ? ['-50%', '0%'] : ['0%', '-50%'] }}
        transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
      >
        {[...ITEMS, ...ITEMS].map((item, i) => (
          <span key={i} className={cn('font-display text-4xl md:text-6xl tracking-wide whitespace-nowrap flex items-center gap-8 pr-8', itemClass)}>
            {item}
            <span className="w-3 h-3 rotate-45 bg-current opacity-60" />
          </span>
        ))}
      </motion.div>
    </div>
  )
}

export default function Marquee() {
  return (
    <div aria-hidden className="relative py-20 overflow-hidden">
      <Row className="bg-pop -rotate-3 scale-110 shadow-[0_0_60px_-10px_#FF1F8F]" itemClass="text-forest" />
      <Row reverse className="rotate-2 scale-110 -mt-4 bg-forest/80 backdrop-blur-md border-y border-accent/20" itemClass="text-cream/80" />
    </div>
  )
}
