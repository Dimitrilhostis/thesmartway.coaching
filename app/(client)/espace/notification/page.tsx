import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import NotificationsView from '@/components/client/espace/NotificationsView'
import type { Notification } from '@/lib/types'

export default async function NotificationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: client } = await supabase
    .from('clients').select('id').eq('user_id', user.id).maybeSingle()

  const { data: notifications } = client?.id
    ? await supabase
        .from('notifications')
        .select('*')
        .eq('client_id', client.id)
        .lte('scheduled_at', new Date().toISOString())
        .order('scheduled_at', { ascending: false })
        .limit(50)
    : { data: [] }

  return <NotificationsView initial={(notifications ?? []) as Notification[]} />
}
