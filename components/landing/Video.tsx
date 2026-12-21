'use client'
import { useEffect, useRef, useState } from 'react'
import { cn } from './cn'

// Vidéo muette, lue quand elle est à l'écran. Fichier attendu : public/videos/<name>.mp4
export function Video({ name, className }: { name: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current!
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.4 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <div className={cn('relative aspect-video rounded-3xl overflow-hidden border border-pop/70 bg-forest-mid shadow-[0_0_15px_#FF1F8F,0_0_70px_-10px_#FF1F8F]', className)}>
      <span className="absolute inset-0 grid place-items-center text-sm text-mist">Vidéo à venir</span>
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
