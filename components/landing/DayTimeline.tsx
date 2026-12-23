'use client'
import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { cn } from './cn'
import { ease } from './Video'

const DAY = [
  { time: '07:00', title: 'Séance', text: 'Ton programme du jour est prêt, le Timer rythme tes intervalles. Zéro réflexion, juste l’effort.', tag: 'Programme · Timer' },
  { time: '12:30', title: 'Une vraie assiette', text: 'Tu cuisines simple, bon et équilibré grâce à la roadmap Cuisine. Manger devient un plaisir, pas une contrainte.', tag: 'Roadmap Nutrition' },
  { time: '16:00', title: 'Pause cerveau', text: 'Cinq articles choisis pour toi : science, sport, mental. Dix minutes pour apprendre un truc utile.', tag: 'Actu du jour' },
  { time: '19:00', title: 'Check-in', text: 'Un message à ton coach pour raconter ta journée. Il répond, il ajuste. Tu n’avances jamais seul.', tag: 'Messagerie' },
  { time: '22:00', title: 'Récupération', text: 'Respiration, auto-massage, un peu de musique. Récupérer fait aussi partie du plan.', tag: 'Roadmaps Bien-être' },
]

export default function DayTimeline() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  return (
    <section ref={ref} aria-labelledby="journee-title" className="max-w-6xl mx-auto px-5 lg:px-16 py-28">
      <div className="text-center mb-16">
        <p className="section-label mb-3">Le lifestyle</p>
        <h2 id="journee-title" className="font-display text-5xl md:text-7xl text-cream leading-[0.9] text-balance">
          Une journée <span className="text-accent">The Smart Way</span>
        </h2>
      </div>

      <ol className="relative">
        <div aria-hidden className="absolute left-3 md:left-1/2 top-0 bottom-0 w-px bg-cream/10">
          <motion.div style={reduce ? { scaleY: 1 } : { scaleY: line }} className="absolute inset-0 origin-top bg-lime" />
        </div>

        {DAY.map((d, i) => {
          const right = i % 2 === 1
          return (
            <motion.li
              key={d.time}
              initial={reduce ? false : { opacity: 0, y: 40 }}
              whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={reduce ? { duration: 0 } : { duration: 0.7, ease }}
              className="relative grid md:grid-cols-2 gap-6 pl-12 md:pl-0 pb-14 last:pb-0"
            >
              <span aria-hidden className="absolute left-3 md:left-1/2 top-3 w-3 h-3 -translate-x-1/2 rounded-full bg-forest border-2 border-pop" />
              <div className={cn('md:px-12', right ? 'md:col-start-2' : 'md:text-right')}>
                <p className="font-display text-6xl md:text-7xl leading-none text-cream/20">{d.time}</p>
                <h3 className="font-display text-3xl text-cream mt-1">{d.title}</h3>
                <p className="text-mist leading-relaxed mt-2 text-pretty">{d.text}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-accent mt-3">{d.tag}</p>
              </div>
            </motion.li>
          )
        })}
      </ol>
    </section>
  )
}
