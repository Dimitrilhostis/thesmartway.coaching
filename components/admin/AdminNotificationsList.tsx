'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CalendarClock, MessageCircleMore, Newspaper, ShoppingBag, UserPlus, Bell, ClipboardCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { AdminNotification } from '@/lib/types'

const ICONS = {
  candidature:       UserPlus,
  schedule_override: CalendarClock,
  message:           MessageCircleMore,
  purchase:          ShoppingBag,
  news:              Newspaper,
  questionnaire:     ClipboardCheck,
} as const

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.floor(diff / 60000)
  if (min < 1) return "À l'instant"
  if (min < 60) return `Il y a ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `Il y a ${h} h`
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
}

export default function AdminNotificationsList({ initial }: { initial: AdminNotification[] }) {
  const router = useRouter()
  const supabase = createClient()
  const [items, setItems] = useState(initial)
  const unread = items.filter(n => !n.read_at).length

  async function markRead(ids: string[]) {
    const now = new Date().toISOString()
    const { error } = await supabase.from('admin_notifications').update({ read_at: now }).in('id', ids)
    if (error) return
    setItems(prev => prev.map(n => (ids.includes(n.id) ? { ...n, read_at: now } : n)))
    router.refresh() // met à jour le badge de la barre de navigation
  }

  async function open(n: AdminNotification) {
    if (!n.read_at) await markRead([n.id])
    if (n.link) router.push(n.link)
  }

  if (items.length === 0) {
    return (
      <div className="glass shadow-glass-sm p-8 text-center text-sm text-muted flex flex-col items-center gap-2">
        <Bell size={20} className="text-dim" />
        Aucune notification pour le moment.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {unread > 0 && (
        <div className="flex justify-end">
          <button
            onClick={() => markRead(items.filter(n => !n.read_at).map(n => n.id))}
            className="text-xs text-accent hover:underline">
            Tout marquer comme lu ({unread})
          </button>
        </div>
      )}

      <ul className="glass shadow-glass overflow-hidden">
        {items.map(n => {
          const Icon = ICONS[n.type] ?? Bell
          return (
            <li key={n.id} className="border-b border-border last:border-0">
              <button onClick={() => open(n)}
                className={`w-full flex items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/5 ${
                  n.read_at ? 'opacity-60' : ''
                }`}>
                <span className="mt-0.5 w-8 h-8 rounded-full bg-accent/10 border border-border flex items-center justify-center shrink-0">
                  <Icon size={14} className="text-accent" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-cream">{n.title}</span>
                  {n.body && <span className="block text-xs text-muted mt-0.5 line-clamp-2">{n.body}</span>}
                  <span className="block text-xs text-dim mt-1">{timeAgo(n.created_at)}</span>
                </span>
                {!n.read_at && <span className="mt-2 w-2 h-2 rounded-full bg-accent shrink-0" />}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
