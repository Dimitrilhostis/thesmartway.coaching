'use client'
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { cn } from './cn'

// Vidéo muette, lue quand elle est à l'écran. Fichier attendu : public/videos/<name>.mp4
export function Video({ name, className }: { name: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const v = ref.current!
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !reduce) v.play().catch(() => {})
      else v.pause()
    }, { threshold: 0.4 })
    io.observe(v)
    return () => io.disconnect()
  }, [reduce])
  return (
    <div
      className={cn('relative aspect-video rounded-2xl overflow-hidden border border-border bg-cover bg-center shadow-glass-sm', className)}
      style={{ backgroundImage: "linear-gradient(115deg,rgba(7,17,13,0.42),rgba(7,17,13,0.18)),url('/hero-bg-web.jpg')" }}
    >
      <span className="absolute inset-0 grid place-items-center text-xs uppercase tracking-[0.2em] text-cream/75">Vidéo à venir</span>
      <video ref={ref} src={`/videos/${name}.mp4`} muted loop playsInline preload="metadata" className="relative w-full h-full object-cover" />
    </div>
  )
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const update = () => setMatches(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [query])
  return matches
}

export const ease = [0.2, 0.8, 0.2, 1] as const
