'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, ClipboardList, Library, ShoppingBag, UserRound } from 'lucide-react'

const NAV = [
  { href: '/espace',               label: 'Programme',     icon: ClipboardList, exact: true },
  { href: '/espace/library',       label: 'Library',       icon: Library,       exact: false },
  { href: '/boutique',             label: 'Boutique',      icon: ShoppingBag,   exact: false },
  { href: '/espace/notification',  label: 'Notifications', icon: Bell,          exact: false },
  { href: '/compte',               label: 'Compte',        icon: UserRound,     exact: false },
] as const

export default function EspaceShell({
  children, displayName, unread,
}: { children: React.ReactNode; displayName: string; unread: number }) {
  const pathname = usePathname()

  const initials = displayName
    .split(' ')
    .map(name => name[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
  const isActive = (item: typeof NAV[number]) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href)

  return (
    <div className="min-h-screen">
      {/* Panel gauche — desktop */}
      <aside className="hidden md:flex fixed top-0 bottom-0 left-0 w-56 glass-dark !rounded-none border-y-0 border-l-0 border-r border-border p-4 flex-col gap-1 z-40">
        <Link href="/espace" className="font-display text-xl tracking-widest text-cream mb-6 px-1">
          THE <span className="text-accent">SMART</span> WAY
        </Link>
        {NAV.map(item => {
          const Icon = item.icon
          const active = isActive(item)
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all ${
                active ? 'bg-white/8 text-cream border border-accent/25' : 'text-muted hover:text-cream hover:bg-white/5'
              }`}>
              <Icon size={16} strokeWidth={2} />
              {item.label}
              {item.href === '/espace/notification' && unread > 0 && (
                <span className="ml-auto glass-pill text-xs text-accent px-2 py-0.5">{unread}</span>
              )}
            </Link>
          )
        })}
      </aside>

      {/* Contenu */}
      <main className="md:pl-56 pt-14 pb-20 md:pb-0 min-h-screen">
        <div className="fixed top-0 right-0 z-50 h-14 flex items-center px-4 md:px-6">
          <Link
            href="/compte"
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl transition-all ${
              pathname.startsWith('/compte')
                ? 'bg-accent/15 border border-accent/25'
                : 'hover:bg-white/5'
            }`}
          >
            <span className="w-7 h-7 rounded-full bg-sage/60 border border-accent/20 flex items-center justify-center text-xs font-medium text-cream">
              {initials || <UserRound size={13} />}
            </span>
            <span className="text-sm text-muted">Compte</span>
          </Link>
        </div>
        <div className="p-4 md:p-6">{children}</div>
      </main>

      {/* Barre du bas — mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 glass-nav border-b-0 border-t border-border flex pb-safe z-40">
        {NAV.map(item => {
          const Icon = item.icon
          const active = isActive(item)
          return (
            <Link key={item.href} href={item.href}
              className={`flex-1 flex flex-col items-center gap-1 py-2.5 transition-all ${active ? 'text-accent' : 'text-dim'}`}>
              <span className="relative">
                <Icon size={18} strokeWidth={2} />
                {item.href === '/espace/notification' && unread > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 bg-accent rounded-full flex items-center justify-center text-forest"
                    style={{ fontSize: '9px', fontWeight: 600 }}>{unread}</span>
                )}
              </span>
              <span style={{ fontSize: '10px' }}>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
