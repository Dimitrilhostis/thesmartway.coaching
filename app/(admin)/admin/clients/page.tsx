import { createClient } from '@/lib/supabase/server'
import ClientsView from '@/components/admin/ClientsView'

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: { id?: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: clients } = await supabase
    .from('clients')
    .select('*, user:users!user_id(id, name, last_name, email)')
    .order('created_at', { ascending: false })

  const activeId = searchParams.id ?? clients?.[0]?.id
  const selected = clients?.find((c: any) => c.id === activeId) ?? clients?.[0]

  const [{ data: program }, { data: note }, { data: files }, { data: questionnaires }] = await Promise.all([
    supabase.from('programs').select('*').eq('client_id', activeId ?? '').order('updated_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('coach_notes').select('*').eq('client_id', activeId ?? '').maybeSingle(),
    supabase.from('client_files').select('*').eq('client_id', activeId ?? '').order('created_at', { ascending: false }),
    supabase.from('questionnaires').select('*').eq('client_id', activeId ?? '').order('created_at', { ascending: false }),
  ])

  return (
    <ClientsView
      clients={clients ?? []}
      selected={selected ?? null}
      activeId={activeId ?? null}
      program={program ?? null}
      note={note ?? null}
      files={files ?? []}
      questionnaires={questionnaires ?? []}
      currentUserId={user!.id}
    />
  )
}