'use client'

import { useMemo, useState } from 'react'
import { CalendarClock, Dumbbell, Timer } from 'lucide-react'
import Link from 'next/link'
import PlanningPanel, { resolveCalendar } from '@/components/client/PlanningPanel'
import { getWeekProgress } from '@/lib/programProgress'
import type { Program, ScheduleOverride } from '@/lib/types'

const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

export default function ProgrammeView({
  program, initialOverrides, clientId,
}: { program: Program | null; initialOverrides: ScheduleOverride[]; clientId: string }) {
  const [overrides, setOverrides] = useState<ScheduleOverride[]>(initialOverrides)

  function handleOverrideCreated(o: ScheduleOverride) {
    setOverrides(prev => [...prev.filter(x => x.original_day_id !== o.original_day_id), o])
  }

  const progress = program ? getWeekProgress(program) : null

  // Prochaine séance dans les 14 jours
  const nextSession = useMemo(() => {
    if (!program) return null
    const from = new Date(); from.setHours(0, 0, 0, 0)
    const to = new Date(from); to.setDate(to.getDate() + 14)
    return resolveCalendar(program, overrides, from, to)
      .find(d => d.programDay?.type === 'training') ?? null
  }, [program, overrides])

  if (!program) {
    return (
      <div>
        <h1 className="font-display text-3xl tracking-wide text-cream mb-1">PROGRAMME</h1>
        <div className="glass shadow-glass-sm p-5 text-sm text-muted mt-4">
          Ton coach n&apos;a pas encore publié de programme.
        </div>
      </div>
    )
  }

  const typical = program.weeks?.[0]?.days ?? []

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <div>
        <h1 className="font-display text-3xl tracking-wide text-cream">PROGRAMME</h1>
        <p className="text-muted text-sm mt-0.5">{program.phase_name}</p>
      </div>

      {/* Résumé : temps, progression, prochaine séance */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="glass shadow-glass-sm p-4">
          <p className="text-xs text-muted uppercase tracking-wider mb-1">Progression</p>
          <p className="font-display text-3xl text-cream leading-none">
            {progress?.started ? `Semaine ${progress.current}/${progress.total}` : progress?.total ? `${progress.total} semaines` : '—'}
          </p>
          <div className="h-1.5 rounded-full bg-white/8 mt-3 overflow-hidden">
            <div className="h-full bg-accent rounded-full" style={{ width: `${progress?.percent ?? 0}%` }} />
          </div>
          {!progress?.started && program.start_date && (
            <p className="text-xs text-dim mt-2">
              Début le {new Date(program.start_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
            </p>
          )}
        </div>

        <div className="glass shadow-glass-sm p-4">
          <p className="text-xs text-muted uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <CalendarClock size={12} /> Prochaine séance
          </p>
          {nextSession ? (
            <>
              <p className="font-display text-3xl text-cream leading-none">{nextSession.programDay!.label}</p>
              <p className="text-xs text-muted mt-2 capitalize">
                {new Date(nextSession.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
            </>
          ) : (
            <p className="text-sm text-muted mt-1">Aucune séance prévue.</p>
          )}
        </div>

        <Link href="/outils/timer" className="glass shadow-glass-sm p-4 hover:border-accent/30 transition-all group">
          <p className="text-xs text-muted uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <Timer size={12} /> Chrono
          </p>
          <p className="font-display text-3xl text-cream leading-none group-hover:text-accent transition-colors">Lancer le timer</p>
          <p className="text-xs text-muted mt-2">Pour tes temps de repos et intervalles.</p>
        </Link>
      </div>

      {/* Planning */}
      <PlanningPanel
        program={program}
        overrides={overrides}
        clientId={clientId}
        onOverrideCreated={handleOverrideCreated}
      />

      {/* Semaine type */}
      {typical.length > 0 && (
        <div className="glass shadow-glass-sm p-4">
          <h3 className="text-xs text-accent uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Dumbbell size={12} /> Semaine type
          </h3>
          <div className="flex flex-col">
            {typical.map(day => (
              <div key={day.id} className="flex flex-col gap-2 py-2.5 border-b border-border last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted w-7 shrink-0 uppercase">{DAYS[day.day_index]}</span>
                  <span className={`text-sm ${day.type === 'training' ? 'text-cream font-medium' : 'text-dim italic'}`}>
                    {day.label || 'Repos'}
                  </span>
                </div>
                {day.type === 'training' && day.exercises?.length > 0 && (
                  <div className="ml-10 flex flex-col gap-1">
                    {day.exercises.map((ex, i) => (
                      <div key={i} className="flex items-center justify-between text-xs text-muted">
                        <span>{ex.name}</span>
                        <span className="text-dim">{ex.sets} × {ex.reps}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
