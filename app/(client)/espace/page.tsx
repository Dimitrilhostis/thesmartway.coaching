import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProgrammeView from '@/components/client/espace/ProgrammeView'

export default async function EspaceProgrammePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: client } = await supabase
    .from('clients').select('id').eq('user_id', user.id).maybeSingle()

  const { data: program } = await supabase
    .from('programs')
    .select(`*, weeks:program_weeks(*, days:program_days(*, exercises:program_exercises(*)))`)
    .eq('client_id', client?.id ?? '')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data: overrides } = program?.id
    ? await supabase.from('schedule_overrides').select('*').eq('program_id', program.id)
    : { data: [] }

  return (
    <ProgrammeView
      program={program ?? null}
      initialOverrides={overrides ?? []}
      clientId={client?.id ?? ''}
    />
  )
}
