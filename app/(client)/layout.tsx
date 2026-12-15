import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ClientNav from '@/components/client/ClientNav'
import EspaceShell from '@/components/client/espace/EspaceShell'
import { headers } from 'next/headers'

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers()
  const pathname = headersList.get('x-pathname') ?? ''

  if (pathname.startsWith('/boutique')) {
    return <>{children}</>
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile = null
  if (user) {
    const { data } = await supabase.from('users').select('*').eq('id', user.id).single()
    profile = data
  }

  if (profile?.role === 'admin') redirect('/admin/dashboard')

  // Détecter si on est sur une page roadmap individuelle
  const isWhiteboard = /^\/roadmaps\/[^/]+$/.test(pathname)

  const isTimer = pathname === '/outils/timer'

  if (isWhiteboard || isTimer) {
    return <>{children}</>
  }

  if (user) {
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

  return (
    <div className="min-h-screen flex flex-col">
      <ClientNav user={profile} />
      <main className="flex-1">{children}</main>
    </div>
  )
}