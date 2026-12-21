'use client'

import { useRef, useState } from 'react'
import { SECTIONS, type Answers, type Question } from '@/lib/questionnaire'

interface Props {
  token: string
  firstName: string
  initialAnswers: Answers
}

const TOTAL = SECTIONS.length + 1 // intro + sections

export default function QuestionnaireForm({ token, firstName, initialAnswers }: Props) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>(initialAnswers)
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const top = useRef<HTMLDivElement>(null)

  const section = step > 0 ? SECTIONS[step - 1] : null
  const isLast = step === SECTIONS.length

  function set(id: string, value: string | number | undefined) {
    setAnswers(prev => {
      const next = { ...prev }
      if (value === undefined || value === '') delete next[id]
      else next[id] = value
      return next
    })
    setError('')
  }

  function sectionValid(): boolean {
    if (!section) return consent
    return section.questions.every(q => q.optional || answers[q.id] !== undefined)
  }

  async function saveDraft() {
    try {
      await fetch(`/api/questionnaire/${token}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      })
    } catch { /* brouillon non bloquant */ }
  }

  function go(to: number) {
    setStep(to)
    setError('')
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function next() {
    if (!sectionValid()) {
      setError(section ? 'Réponds à toutes les questions obligatoires.' : 'Coche la case pour continuer.')
      return
    }
    if (step > 0) saveDraft()
    go(step + 1)
  }

  async function submit() {
    if (!sectionValid()) { setError('Réponds à toutes les questions obligatoires.'); return }
    setLoading(true); setError('')
    try {
      const res = await fetch(`/api/questionnaire/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers, consent }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) { setError(data.error ?? 'Envoi impossible. Réessaie.'); setLoading(false); return }
      setDone(true)
    } catch {
      setError('Problème de connexion. Réessaie.')
      setLoading(false)
    }
  }

  if (done) {
    return (
      <div className="glass shadow-glass p-7 text-center flex flex-col gap-3">
        <h2 className="font-display text-2xl tracking-wide text-cream">MERCI{firstName ? `, ${firstName.toUpperCase()}` : ''} ✓</h2>
        <p className="text-sm text-muted leading-relaxed">
          Tes réponses ont bien été transmises à ton coach. Il les analyse et te recontacte personnellement très vite.
        </p>
      </div>
    )
  }

  return (
    <div ref={top} className="scroll-mt-6">
      {/* Progression */}
      <div className="flex gap-1.5 mb-5">
        {Array.from({ length: TOTAL }).map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? 'bg-accent' : 'bg-white/10'}`} />
        ))}
      </div>

      <div className="glass shadow-glass p-6 md:p-7 flex flex-col gap-5" style={{ animation: 'qIn .25s ease' }}>
        {!section ? (
          <>
            <div>
              <h2 className="font-display text-2xl tracking-wide text-cream mb-2">
                {firstName ? `SALUT ${firstName.toUpperCase()}` : 'QUESTIONNAIRE'}
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                Ta candidature est retenue. Ce questionnaire prend 5 à 10 minutes et me permet de construire un coaching vraiment adapté à toi.
                Tes réponses sont enregistrées au fil des étapes : tu peux fermer la page et reprendre plus tard avec le même lien.
              </p>
            </div>
            <label className="flex items-start gap-3 text-sm text-cream cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={e => { setConsent(e.target.checked); setError('') }}
                className="mt-1 h-4 w-4 accent-[#C88A84] shrink-0"
              />
              <span className="leading-relaxed text-muted">
                J’accepte que The Smart Way collecte et conserve mes réponses (dont des informations liées à ma santé :
                poids, sommeil, énergie…) dans le seul but de construire mon coaching. Seul mon coach y a accès,
                et je peux demander leur suppression à tout moment.
              </span>
            </label>
          </>
        ) : (
          <>
            <div>
              <p className="text-xs tracking-[0.25em] uppercase text-accent mb-1">
                Étape {step} / {SECTIONS.length}
              </p>
              <h2 className="font-display text-2xl tracking-wide text-cream">{section.title.toUpperCase()}</h2>
              {section.subtitle && <p className="text-sm text-muted mt-1">{section.subtitle}</p>}
            </div>
            {section.questions.map(q => (
              <QuestionField key={q.id} q={q} value={answers[q.id]} onChange={v => set(q.id, v)} />
            ))}
          </>
        )}

        {error && (
          <div className="glass-light px-4 py-2.5 text-sm text-danger border border-danger/20 rounded-xl">{error}</div>
        )}

        <div className="flex gap-3 mt-1">
          {step > 0 && (
            <button onClick={() => { saveDraft(); go(step - 1) }} className="btn-ghost py-3.5 px-5 text-sm rounded-xl">
              ← Retour
            </button>
          )}
          {isLast ? (
            <button onClick={submit} disabled={loading} className="btn-primary py-3.5 text-sm flex-1">
              {loading ? 'Envoi…' : 'Envoyer à mon coach ✓'}
            </button>
          ) : (
            <button onClick={next} className="btn-primary py-3.5 text-sm flex-1">
              {step === 0 ? 'Commencer →' : 'Suivant →'}
            </button>
          )}
        </div>
      </div>

      <style>{`@keyframes qIn { from { opacity:0; transform: translateY(10px) } to { opacity:1; transform: translateY(0) } }`}</style>
    </div>
  )
}

function QuestionField({
  q, value, onChange,
}: { q: Question; value: string | number | undefined; onChange: (v: string | number | undefined) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs text-muted uppercase tracking-widest pl-1">
        {q.label}{q.optional && <span className="normal-case tracking-normal text-dim"> · facultatif</span>}
      </label>

      {q.type === 'text' && (
        <input
          value={(value as string) ?? ''}
          onChange={e => onChange(e.target.value)}
          maxLength={200}
          placeholder={q.placeholder}
          style={{ fontSize: '16px' }}
          className="glass-input px-4 py-3 w-full"
        />
      )}

      {q.type === 'long' && (
        <textarea
          value={(value as string) ?? ''}
          onChange={e => onChange(e.target.value)}
          maxLength={2000}
          rows={4}
          placeholder={q.placeholder}
          style={{ fontSize: '16px' }}
          className="glass-input px-4 py-3 w-full resize-none"
        />
      )}

      {q.type === 'int' && (
        <div className="relative">
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={value ?? ''}
            onChange={e => {
              const digits = e.target.value.replace(/\D/g, '').slice(0, 4)
              onChange(digits === '' ? undefined : Number(digits))
            }}
            style={{ fontSize: '16px' }}
            className="glass-input px-4 py-3 w-full pr-14"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-dim pointer-events-none">{q.unit}</span>
        </div>
      )}

      {q.type === 'scale' && (
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
            <button
              key={n}
              type="button"
              onClick={() => onChange(n)}
              className={`py-2.5 rounded-xl text-sm border transition-all ${
                value === n
                  ? 'bg-accent text-[#111713] border-accent font-semibold'
                  : 'bg-white/[0.03] text-muted border-border hover:border-accent/40'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
