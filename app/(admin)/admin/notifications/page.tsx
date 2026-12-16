import { createClient } from '@/lib/supabase/server'
import AdminNotificationsList from '@/components/admin/AdminNotificationsList'
import type { AdminNotification } from '@/lib/types'

export default async function AdminNotificationsPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('admin_notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <h1 className="font-display text-2xl md:text-3xl tracking-wide text-cream mb-1">NOTIFICATIONS</h1>
      <p className="text-muted text-sm mb-5">Candidatures, séances déplacées, messages et achats.</p>
      <AdminNotificationsList initial={(data ?? []) as AdminNotification[]} />
    </div>
  )
}
