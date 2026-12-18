// app/api/programs/[id]/route.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll() } }
  )

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) return NextResponse.json({ error: authError.message }, { status: 500 })
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()
  if (profileError) return NextResponse.json({ error: profileError.message }, { status: 500 })
  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const programId = params.id
  const body = await req.json()
  const { phaseName, scheduleMode, weekCount, startDate, status, week, freeDays } = body
  const programStatus = status ?? 'draft'

  if (!['recurring', 'free'].includes(scheduleMode)) {
    return NextResponse.json({ error: 'Invalid scheduleMode' }, { status: 400 })
  }
  if (!['draft', 'published'].includes(programStatus)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
  }

  const { data: existing, error: existingError } = await supabase
    .from('programs')
    .select('id, created_by')
    .eq('id', programId)
    .single()

  if (existingError) {
    return NextResponse.json({ error: existingError.message }, { status: 500 })
  }
  if (!existing || existing.created_by !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { data: oldWeeks, error: weeksError } = await supabase
    .from('program_weeks')
    .select('id')
    .eq('program_id', programId)
  if (weeksError) return NextResponse.json({ error: weeksError.message }, { status: 500 })

  const oldWeekIds = (oldWeeks ?? []).map(item => item.id)
  const { data: directDays, error: directDaysError } = await supabase
    .from('program_days')
    .select('id')
    .eq('program_id', programId)
  if (directDaysError) return NextResponse.json({ error: directDaysError.message }, { status: 500 })

  let weekDays: { id: string }[] = []
  if (oldWeekIds.length) {
    const { data, error } = await supabase
      .from('program_days')
      .select('id')
      .in('week_id', oldWeekIds)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    weekDays = data ?? []
  }
  const oldDayIds = Array.from(new Set([...(directDays ?? []), ...weekDays].map(day => day.id)))

  // Create the replacement structure before removing the existing one.
  if (scheduleMode === 'recurring' && week?.days) {
    const { data: programWeek, error: weekError } = await supabase
      .from('program_weeks')
      .insert({ program_id: programId, week_number: 1 })
      .select()
      .single()
    if (weekError || !programWeek) {
      return NextResponse.json({ error: weekError?.message ?? 'Insert week failed' }, { status: 500 })
    }

    for (const day of week.days) {
      const { data: programDay, error: dayError } = await supabase
        .from('program_days')
        .insert({ week_id: programWeek.id, day_index: day.day_index, label: day.label, type: day.type })
        .select()
        .single()
      if (dayError || !programDay) {
        return NextResponse.json({ error: dayError?.message ?? 'Insert day failed' }, { status: 500 })
      }

      if (day.exercises?.length) {
        const { error } = await supabase.from('program_exercises').insert(
          day.exercises.map((e: any) => ({
            day_id: programDay.id, name: e.name, sets: e.sets, reps: e.reps,
            notes: e.notes ?? null, order: e.order,
          }))
        )
        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      }
    }
  }

  if (scheduleMode === 'free' && freeDays?.length) {
    for (const day of freeDays) {
      const { data: programDay, error: dayError } = await supabase
        .from('program_days')
        .insert({ program_id: programId, day_number: day.day_number, label: day.label, type: day.type })
        .select()
        .single()
      if (dayError || !programDay) {
        return NextResponse.json({ error: dayError?.message ?? 'Insert day failed' }, { status: 500 })
      }

      if (day.exercises?.length) {
        const { error } = await supabase.from('program_exercises').insert(
          day.exercises.map((e: any) => ({
            day_id: programDay.id, name: e.name, sets: e.sets, reps: e.reps,
            notes: e.notes ?? null, order: e.order,
          }))
        )
        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      }
    }
  }

  const { error: programError } = await supabase.from('programs').update({
    phase_name: phaseName,
    schedule_mode: scheduleMode,
    week_count: weekCount,
    start_date: startDate ?? null,
    status: programStatus,
  }).eq('id', programId)
  if (programError) return NextResponse.json({ error: programError.message }, { status: 500 })

  if (oldDayIds.length) {
    const { error } = await supabase.from('program_days').delete().in('id', oldDayIds)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  }
  if (oldWeekIds.length) {
    const { error } = await supabase.from('program_weeks').delete().in('id', oldWeekIds)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const { data: full, error: fullError } = await supabase
    .from('programs')
    .select(`
      *,
      weeks:program_weeks(
        *,
        days:program_days(*, exercises:program_exercises(*))
      ),
      free_days:program_days!program_id(*, exercises:program_exercises(*))
    `)
    .eq('id', programId)
    .single()
  if (fullError) return NextResponse.json({ error: fullError.message }, { status: 500 })

  return NextResponse.json({ program: full })
}
