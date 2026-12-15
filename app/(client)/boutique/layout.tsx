import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ClientNav from '@/components/client/ClientNav'
import EspaceShell from '@/components/client/espace/EspaceShell'

export default async function BoutiqueLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <ClientNav user={null} />
        <main className="flex-1">{children}</main>
      </div>
    )
  }

  const { data: profile } = await supabase
    .from('users').select('name, last_name, email, role').eq('id', user.id).single()
  if (profile?.role === 'admin') redirect('/admin/dashboard')

  const { data: client } = await supabase
    .from('clients').select('id').eq('user_id', user.id).maybeSingle()

  let unread = 0
  if (client?.id) {
    const { count } = await supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('client_id', client.id)
      .is('read_at', null)
      .lte('scheduled_at', new Date().toISOString())
    unread = count ?? 0
  }

  const displayName = [profile?.name, profile?.last_name].filter(Boolean).join(' ') || profile?.email || 'Client'

  return (
    <EspaceShell displayName={displayName} unread={unread}>
      {children}
    </EspaceShell>
  )
}
