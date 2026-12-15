'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Notification } from '@/lib/types'

const ICONS: Record<string, string> = {
  workout: '🏋', message: '💬', program: '📋', promo: '🎁', custom: '📌',
}

type Tab = 'important' | 'notifs'

export default function NotificationsView({ initial }: { initial: Notification[] }) {
  const [items, setItems] = useState<Notification[]>(initial)
  const [tab, setTab] = useState<Tab>('important')
  const router = useRouter()
  const supabase = createClient()

  const important = items.filter(n => n.important)
  const others = items.filter(n => !n.important)
  const list = tab === 'important' ? important : others
  const unreadOf = (l: Notification[]) => l.filter(n => !n.read_at).length

  async function markRead(ids: string[]) {
    if (!ids.length) return
    const now = new Date().toISOString()
    setItems(prev => prev.map(n => ids.includes(n.id) ? { ...n, read_at: now } : n))
    await supabase.from('notifications').update({ read_at: now }).in('id', ids)
    router.refresh() // met à jour le badge de la sidebar
  }

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'important', label: 'Important', count: unreadOf(important) },
    { id: 'notifs',    label: 'Notifs',    count: unreadOf(others) },
  ]
  const unreadInTab = list.filter(n => !n.read_at).map(n => n.id)

  return (
    <div className="max-w-2xl">
      <div className="flex items-end justify-between gap-3 mb-4">
        <div>
          <h1 className="font-display text-3xl tracking-wide text-cream">NOTIFICATIONS</h1>
          <p className="text-muted text-sm mt-0.5">Messages de ton coach et rappels.</p>
        </div>
        {unreadInTab.length > 0 && (
          <button onClick={() => markRead(unreadInTab)} className="text-xs text-accent hover:underline shrink-0">
            Tout marquer comme lu
          </button>
        )}
      </div>

      <div className="flex gap-1 glass-pill p-1 w-fit mb-4">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 rounded-full text-xs transition-all flex items-center gap-2 ${
              tab === t.id ? 'bg-accent/15 text-cream border border-border' : 'text-muted hover:text-cream'
            }`}>
            {t.label}
            {t.count > 0 && <span className="text-accent">{t.count}</span>}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {list.length === 0 && (
          <div className="glass shadow-glass-sm p-4 text-sm text-muted">
            {tab === 'important' ? 'Aucun message important.' : 'Aucune notification pour le moment.'}
          </div>
        )}
        {list.map(n => {
          const unread = !n.read_at
          return (
            <button key={n.id} onClick={() => unread && markRead([n.id])}
              className={`glass-light p-3.5 flex items-start gap-3 text-left w-full ${unread ? 'border-accent/25' : ''}`}>
              <div className="w-8 h-8 rounded-xl bg-white/5 border border-accent/15 flex items-center justify-center shrink-0" style={{ fontSize: '14px' }}>
                {ICONS[n.type] ?? '📌'}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${unread ? 'font-medium text-cream' : 'text-muted'}`}>{n.title}</p>
                {n.body && <p className="text-xs text-muted mt-0.5 whitespace-pre-line">{n.body}</p>}
                <p className="text-xs text-dim mt-1">
                  {new Date(n.scheduled_at).toLocaleDateString('fr-FR', {
                    weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
                  })}
                </p>
              </div>
              {unread && <div className="w-2 h-2 rounded-full bg-accent mt-1 shrink-0" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
