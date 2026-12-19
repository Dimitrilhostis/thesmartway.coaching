import { createServiceClient } from '@/lib/supabase/server'

export type AdminNotifType = 'candidature' | 'schedule_override' | 'message' | 'purchase' | 'news' | 'questionnaire'

// Crée une notification visible par tous les admins.
// Ne lève jamais : une notif ratée ne doit pas casser l'action principale.
export async function notifyAdmins(n: {
  type: AdminNotifType
  title: string
  body?: string | null
  link?: string | null
}): Promise<void> {
  try {
    const { error } = await createServiceClient().from('admin_notifications').insert({
      type: n.type,
      title: n.title.slice(0, 200),
      body: n.body ? n.body.slice(0, 500) : null,
      link: n.link ?? null,
    })
    if (error) console.error('[notifyAdmins]', error.message)
  } catch (err) {
    console.error('[notifyAdmins]', err)
  }
}
