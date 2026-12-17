import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ClientFrame from '@/components/client/ClientFrame'

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile = null
  if (user) {
    const { data } = await supabase.from('users').select('*').eq('id', user.id).single()
    profile = data
  }

  if (profile?.role === 'admin') redirect('/admin/dashboard')

  let unread = 0
  if (user) {
    const { data: client } = await supabase
      .from('clients').select('id').eq('user_id', user.id).maybeSingle()

    if (client?.id) {
      const { count } = await supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('client_id', client.id)
        .is('read_at', null)
        .lte('scheduled_at', new Date().toISOString())
      unread = count ?? 0
    }
  }

  const displayName = [profile?.name, profile?.last_name].filter(Boolean).join(' ') || profile?.email || 'Client'

  return (
    <ClientFrame authed={!!user} displayName={displayName} unread={unread}>
      {children}
    </ClientFrame>
  )
}
