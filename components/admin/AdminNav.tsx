'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@/lib/types'

export default function AdminNav({ user, unreadNotifs = 0 }: { user: User; unreadNotifs?: number }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [open, setOpen] = useState(false)

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const links = [
    { href: '/admin/dashboard',      label: 'Vue d\'ensemble' },
    { href: '/admin/clients',        label: 'Clients' },
    { href: '/admin/boutique', label: 'Boutique' },
    { href: '/admin/roadmaps', label: 'Roadmaps' },
    { href: '/admin/actu', label: 'Actu' },
    { href: '/admin/notifications', label: 'Notifications' },
  ]

  const badge = (href: string) =>
    href === '/admin/notifications' && unreadNotifs > 0 ? (
      <span className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-forest align-middle"
        style={{ fontSize: '10px', fontWeight: 600 }}>
        {unreadNotifs > 99 ? '99+' : unreadNotifs}
      </span>
    ) : null

  return (
    <>
      <nav className="glass-nav sticky top-0 z-50 h-14 flex items-center justify-between px-4 md:px-6">
        <Link href="/admin/dashboard" className="font-display text-xl tracking-widest text-cream">
          THE <span className="text-accent">SMART</span> WAY
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-1">
          {links.map(link => (
            <Link key={link.href} href={link.href}
              className={`px-3.5 py-1.5 rounded-xl text-sm transition-all ${
                pathname.startsWith(link.href)
                  ? 'bg-accent/15 text-cream border border-border'
                  : 'text-muted hover:text-cream hover:bg-white/5'
              }`}>
              {link.label}{badge(link.href)}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <span className="glass-pill text-xs text-accent px-3 py-1">Coach Admin</span>
          <button onClick={logout} className="text-xs text-dim hover:text-danger transition-colors">Quitter</button>
        </div>

        {/* Mobile burger */}
        <button onClick={() => setOpen(!open)}
          className="md:hidden flex flex-col gap-1.5 p-2 rounded-lg hover:bg-white/5 transition-colors">
          <span className={`block w-5 h-0.5 bg-cream transition-all duration-200 ${open ? 'rotate-45 translate-y-2' : ''}`} />
          <span className={`block w-5 h-0.5 bg-cream transition-all duration-200 ${open ? 'opacity-0' : ''}`} />
          <span className={`block w-5 h-0.5 bg-cream transition-all duration-200 ${open ? '-rotate-45 -translate-y-2' : ''}`} />
        </button>
      </nav>

      {open && (
        <div className="md:hidden fixed inset-0 z-40" onClick={() => setOpen(false)}>
          <div className="absolute top-14 left-0 right-0 glass-dark border-b border-border px-4 py-4 flex flex-col gap-2"
            onClick={e => e.stopPropagation()}>
            {links.map(link => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)}
                className={`px-4 py-3 rounded-xl text-sm transition-all ${
                  pathname.startsWith(link.href)
                    ? 'bg-accent/15 text-cream border border-border'
                    : 'text-muted hover:text-cream hover:bg-white/5'
                }`}>
                {link.label}{badge(link.href)}
              </Link>
            ))}
            <div className="h-px bg-accent/10 my-1" />
            <div className="flex items-center justify-between px-4 py-2">
              <span className="glass-pill text-xs text-accent px-3 py-1">Coach Admin</span>
              <button onClick={() => { setOpen(false); logout() }}
                className="text-sm text-danger">Déconnexion</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}