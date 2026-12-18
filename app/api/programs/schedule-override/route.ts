// app/api/programs/schedule-override/route.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { notifyAdmins } from '@/lib/adminNotify'

export async function POST(req: Request) {
  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll() } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { programId, clientId, originalDayId, newDate } = await req.json()

  if (!programId || !clientId || !originalDayId || !newDate) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }
  if (typeof newDate !== 'string' || Number.isNaN(Date.parse(newDate))) {
    return NextResponse.json({ error: 'Invalid date' }, { status: 400 })
  }

  // Vérifier que le client est bien le demandeur
  const { data: client } = await supabase
    .from('clients')
    .select('id, coach_id')
    .eq('id', clientId)
    .eq('user_id', user.id)
    .single()

  if (!client) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // Le programme doit bien appartenir à ce client
  const { data: ownProgram } = await supabase
    .from('programs')
    .select('id')
    .eq('id', programId)
    .eq('client_id', clientId)
    .maybeSingle()

  if (!ownProgram) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { data: originalDay } = await supabase
    .from('program_days')
    .select('id, program_id, week_id')
    .eq('id', originalDayId)
    .maybeSingle()

  let dayBelongsToProgram = originalDay?.program_id === programId
  if (originalDay?.week_id) {
    const { data: originalWeek } = await supabase
      .from('program_weeks')
      .select('id')
      .eq('id', originalDay.week_id)
      .eq('program_id', programId)
      .maybeSingle()
    dayBelongsToProgram ||= !!originalWeek
  }
  if (!dayBelongsToProgram) {
    return NextResponse.json({ error: 'Invalid originalDayId' }, { status: 400 })
  }

  // Upsert de l'override (un seul override par originalDayId)
  const { data: override, error } = await supabase
    .from('schedule_overrides')
    .upsert({
      program_id: programId,
      client_id: clientId,
      original_day_id: originalDayId,
      new_date: newDate,
      moved_at: new Date().toISOString(),
      seen_by_coach: false,
    }, {
      onConflict: 'program_id,original_day_id',
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Notification pour le coach (table admin_notifications)
  const { data: me } = await supabase
    .from('users').select('name, last_name').eq('id', user.id).maybeSingle()
  const who = [me?.name, me?.last_name].filter(Boolean).join(' ') || 'Un client'
  const when = new Date(newDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })

  await notifyAdmins({
    type: 'schedule_override',
    title: `${who} a déplacé une séance`,
    body: `Nouvelle date : ${when}.`,
    link: `/admin/clients?id=${clientId}`,
  })

  return NextResponse.json({ override })
}