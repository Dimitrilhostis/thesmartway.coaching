'use client'

import { fmt } from './utils'
import type { Mode, ImmersiveTheme } from './types'

type Props = {
  mode: Mode
  time: number
  running: boolean
  intervalPhase: 1 | 2
  currentRep: number
  intervalReps: number
  reps: number
  timerDuration: number
  work: number
  pause: number
  theme: ImmersiveTheme
  onClose: () => void
}

export default function ImmersiveOverlay({
  mode,
  time,
  running,
  intervalPhase,
  currentRep,
  intervalReps,
  reps,
  timerDuration,
  work,
  pause,
  theme,
  onClose,
}: Props) {
  if (!running) return null

  const progress =
    mode === 'timer'
      ? timerDuration > 0
        ? (time / timerDuration) * 100
        : 0
      : mode === 'interval'
        ? intervalPhase === 1
          ? work > 0
            ? (time / work) * 100
            : 0
          : pause > 0
            ? (time / pause) * 100
            : 0
        : 0

  const themeStyles = {
    dark: {
      shell: 'bg-[#0D110E] text-cream',
      panel:
        'bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03),transparent_45%)]',
      blur: 'backdrop-blur-[12px]',
      vignette:
        'bg-[radial-gradient(circle,transparent_38%,rgba(0,0,0,0.52)_100%)]',

      mainText: 'text-cream',
      softText: 'text-mist',

      badge: 'border-accent/20 bg-accent/10 text-accent',
      badgeSoft: 'border-white/10 bg-white/5 text-mist',

      progressTrack: 'bg-white/8 ring-1 ring-white/6',
      progressBar: 'bg-accent',

      button:
        'border border-accent bg-accent/10 text-accent hover:bg-accent/15',
    },

    light: {
      shell: 'bg-[#f6f3ea] text-[#28332B]',
      panel:
        'bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.7),transparent_50%)]',
      blur: 'backdrop-blur-[16px] bg-white/25',
      vignette:
        'bg-[radial-gradient(circle,transparent_38%,rgba(255,255,255,0.24)_100%)]',

      mainText: 'text-[#28332B]',
      softText: 'text-[#626A61]',

      badge: 'border-[#C88A84]/30 bg-[#C88A84]/10 text-[#28332B]',
      badgeSoft: 'border-black/8 bg-white/55 text-[#626A61]',

      progressTrack: 'bg-black/5 ring-1 ring-black/6',
      progressBar: 'bg-[#C88A84]',

      button:
        'border border-[#8E968C] bg-white/55 text-[#28332B] hover:bg-white/75',
    },

    chill: {
      shell: 'text-black',
      panel:
        'bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08),transparent_45%)]',
      vignette:
        'bg-[radial-gradient(circle,transparent_38%,rgba(0,0,0,0.28)_100%)]',

      mainText: 'text-black',
      softText: 'text-black',

      badge: 'border-black text-black',
      badgeSoft: 'border-black/10 bg-white/28 text-black/75',

      progressTrack: 'bg-white/20 ring-black/8',
      progressBar: 'bg-[#C88A84]',

      button:
        'text-black border border-black/10 bg-white/28 hover:bg-sage/40',
    },
  } as const

  const ui = themeStyles[theme]

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden">
      {theme === 'chill' ? (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center scale-110"
            style={{ backgroundImage: "url('/hero-bg.jpg')" }}
          />
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(30,26,22,0.72)_0%,rgba(40,36,28,0.6)_40%,rgba(24,34,26,0.55)_70%,rgba(14,22,16,0.82)_100%)]" />
        </>
      ) : (
        <div className={`absolute inset-0 ${ui.shell}`} />
      )}

      <div className={`absolute inset-0 ${ui.panel}`} />

      <div
        className={`pointer-events-none absolute inset-0 ${ui.vignette}`}
      />

      <div className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-4 text-center md:px-6">
        <div className="mb-5 h-10 flex items-center md:mb-8">
          {mode === 'interval' && (
            <div
              className={`rounded-full border px-4 py-2 text-[10px] font-medium uppercase tracking-[0.22em] backdrop-blur-xl transition-all duration-500 md:px-5 md:text-[11px] md:tracking-[0.28em] ${ui.badge}`}
            >
              {intervalPhase === 1 ? 'Work phase' : 'Pause phase'} · Rep{' '}
              {currentRep}/{intervalReps}
            </div>
          )}

          {mode === 'timer' && (
            <div
              className={`rounded-full border px-4 py-2 text-[10px] font-medium uppercase tracking-[0.22em] backdrop-blur-xl md:px-5 md:text-[11px] md:tracking-[0.28em] ${ui.badgeSoft}`}
            >
              Timer · Rep {currentRep}/{reps}
            </div>
          )}

          {mode === 'chronometer' && (
            <div
              className={`rounded-full border px-4 py-2 text-[10px] font-medium uppercase tracking-[0.22em] backdrop-blur-xl md:px-5 md:text-[11px] md:tracking-[0.28em] ${ui.badgeSoft}`}
            >
              Chronometer
            </div>
          )}
        </div>

        <div className="relative mb-5 flex items-center justify-center md:mb-8">

          <div
            className={`relative font-display tracking-[0.08em] transition-all duration-500 ${ui.mainText}`}
            style={{
              fontSize: 'clamp(4.2rem, 19vw, 11rem)',
              lineHeight: 0.92,
            }}
          >
            {fmt(time)}
          </div>
        </div>

        <div className="mb-6 h-6 flex items-center justify-center md:mb-8">
          {mode === 'interval' ? (
            <p
              className={`text-xs font-medium tracking-[0.18em] uppercase md:text-sm md:tracking-[0.2em] ${ui.softText}`}
            >
              {intervalPhase === 1 ? 'Focus' : 'Take a break'}
            </p>
          ) : mode === 'timer' ? (
            <p
              className={`text-xs uppercase tracking-[0.18em] md:text-sm md:tracking-[0.2em] ${ui.softText}`}
            >
              Focus
            </p>
          ) : (
            <p
              className={`text-xs uppercase tracking-[0.18em] md:text-sm md:tracking-[0.2em] ${ui.softText}`}
            >
              Keep going
            </p>
          )}
        </div>

        {mode !== 'chronometer' && (
          <div className="mb-8 w-full max-w-[18rem] md:mb-10 md:max-w-md">
            <div
              className={`h-2 overflow-hidden rounded-full backdrop-blur-xl ${ui.progressTrack}`}
            >
              <div
                className={`h-full rounded-full transition-all duration-1000 ${ui.progressBar}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex flex-col items-center gap-3">
          <button
            onClick={onClose}
            className={`fixed rounded-full bottom-12 px-5 py-2 text-sm transition-all ${ui.button}`}
          >
            Quitter le mode immersif
          </button>
        </div>
      </div>
    </div>
  )
}