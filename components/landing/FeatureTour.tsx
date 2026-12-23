'use client'
import { useRef, useState } from 'react'
import Link from 'next/link'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Video, ease, useMediaQuery } from './Video'
import { cn } from './cn'

const FEATURES = [
  {
    id: 'programmes',
    kicker: 'Programmes',
    title: 'Un plan qui te ressemble',
    desc: 'Construit avec ton coach à partir de tes objectifs, ton rythme et ton matériel. Tu sais exactement quoi faire, chaque jour.',
    points: ['Séances détaillées semaine par semaine', 'Planning ajusté selon tes retours', 'Progression visible dans ton espace'],
    href: '/rejoindre',
    cta: 'Demander mon programme',
  },
  {
    id: 'roadmaps',
    kicker: 'Roadmaps',
    title: 'Apprendre, niveau après niveau',
    desc: 'Des parcours visuels pour maîtriser ce qui compte vraiment : cuisine, sport, mais aussi massage, musique, dessin et bien plus.',
    points: ['Des étapes claires, rien de superflu', 'Des niveaux pour aller toujours plus loin', 'Pensées par des passionnés'],
    href: '#roadmaps',
    cta: 'Voir les roadmaps',
  },
  {
    id: 'outils',
    kicker: 'Outils',
    title: 'Le Timer, ton partenaire de séance',
    desc: 'Chronomètre, minuteur et intervalles type Pomodoro. Tu lances, tu bouges, il s’occupe du reste. D’autres outils arrivent.',
    points: ['Mode immersif plein écran', 'Intervalles et repos personnalisables', 'Signaux sonores clairs'],
    href: '/login',
    cta: 'Essayer le Timer',
  },
  {
    id: 'infos',
    kicker: 'Actu du jour',
    title: '5 articles. Pas un de plus.',
    desc: 'Chaque jour, l’essentiel des avancées en science, nutrition, sport et mental. De quoi nourrir ta tête sans te noyer.',
    points: ['Sélectionnés et résumés', 'Lus en moins de 10 minutes', 'Directement dans tes notifications'],
    href: '/login',
    cta: 'Lire l’actu',
  },
  {
    id: 'messagerie',
    kicker: 'Messagerie',
    title: 'Ton coach, à un message',
    desc: 'Une question, un doute, une victoire à partager ? Tu écris depuis ton espace, ton coach répond et ajuste ton plan.',
    points: ['Échange direct et privé', 'Suivi constant, pas de robot', 'Tes documents au même endroit'],
    href: '/login',
    cta: 'Rejoindre l’espace',
  },
]

function Panel({ f, horizontal, reduce }: { f: (typeof FEATURES)[number]; horizontal: boolean; reduce: boolean }) {
  const content = (
    <div className="grid lg:grid-cols-[1fr_1.25fr] gap-8 lg:gap-14 items-center max-w-6xl mx-auto w-full">
      <div>
        <p className="text-accent text-xs uppercase tracking-[0.25em] mb-4">{f.kicker}</p>
        <h3 className="font-display text-5xl md:text-7xl leading-[0.9] text-cream text-balance">{f.title}</h3>
        <p className="text-mist leading-relaxed mt-5 max-w-md text-pretty">{f.desc}</p>
        <ul className="mt-6 flex flex-col gap-2.5">
          {f.points.map(p => (
            <li key={p} className="flex items-center gap-3 text-sm text-cream/90">
              <span aria-hidden className="w-4 h-px bg-accent" />
              {p}
            </li>
          ))}
        </ul>
        <Link href={f.href} className="group inline-flex items-center gap-2 mt-8 text-sm text-accent hover:text-pop transition-colors">
          {f.cta}
          <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </div>
      <Video name={f.id} />
    </div>
  )

  if (horizontal) return <div className="w-screen shrink-0 px-16 flex items-center">{content}</div>

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 50 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={reduce ? { duration: 0 } : { duration: 0.8, ease }}
      className="rounded-3xl border border-border bg-forest-mid/30 backdrop-blur-xl p-6"
    >
      {content}
    </motion.div>
  )
}

export default function FeatureTour() {
  const ref = useRef<HTMLElement>(null)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const reduce = useReducedMotion() ?? false
  const horizontal = isDesktop && !reduce
  const n = FEATURES.length

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, v => `${-v * (n - 1) * 100}vw`)
  const bar = useTransform(scrollYProgress, [0, 1], [1 / n, 1])
  const [active, setActive] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', v => setActive(Math.min(n - 1, Math.round(v * (n - 1)))))

  function goTo(i: number) {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + (i / (n - 1)) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' })
  }

  const heading = (
    <div className="max-w-6xl mx-auto w-full px-5 lg:px-16">
      <p className="section-label mb-3">L’écosystème</p>
      <h2 className="font-display text-5xl md:text-6xl text-cream leading-none text-balance">
        Tout ton coaching <span className="text-accent">au même endroit</span>
      </h2>
    </div>
  )

  return (
    <section
      id="ecosysteme"
      ref={ref}
      className="relative scroll-mt-24"
      style={horizontal ? { height: `${n * 100}vh` } : undefined}
    >
      {horizontal ? (
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center gap-8 pt-20">
          {heading}
          <motion.div style={{ x }} className="flex w-max">
            {FEATURES.map(f => <Panel key={f.id} f={f} horizontal reduce={reduce} />)}
          </motion.div>
          <div className="max-w-6xl mx-auto w-full px-16">
            <div className="h-px bg-cream/10 relative">
              <motion.div style={{ scaleX: bar }} className="absolute inset-0 origin-left bg-pop" />
            </div>
            <div className="flex justify-between mt-4">
              {FEATURES.map((f, i) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={active === i}
                  className={cn('text-xs uppercase tracking-[0.2em] transition-colors', active === i ? 'text-pop' : 'text-muted hover:text-cream')}
                >
                  {f.kicker}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="py-20 flex flex-col gap-10">
          {heading}
          <div className="px-5 flex flex-col gap-6">
            {FEATURES.map(f => <Panel key={f.id} f={f} horizontal={false} reduce={reduce} />)}
          </div>
        </div>
      )}
    </section>
  )
}
