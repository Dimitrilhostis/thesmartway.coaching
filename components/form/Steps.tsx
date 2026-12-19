'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Field, TextArea, Title, Text, Option } from './Fields'
import Link from 'next/link'
import { FormData, INITIAL, STEPS, GOALS, GOAL_LABELS, LEVEL_LABELS } from './types'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/* -------------------- RECAP ROW -------------------- */

function RecapRow({ label, value }: { label: string; value: string }) {
  if (!value) return null
  return (
    <div className="flex justify-between gap-4 py-2 border-b border-white/5 text-sm">
      <span className="text-dim shrink-0">{label}</span>
      <span className="text-cream text-right">{value}</span>
    </div>
  )
}

function RecapSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <p className="text-xs tracking-[0.25em] uppercase text-accent mb-2">{title}</p>
      {children}
    </div>
  )
}

function CredentialRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="flex items-center justify-between gap-3 py-3 border-b border-white/5">
      <div className="flex flex-col gap-0.5">
        <span className="text-xs text-dim uppercase tracking-wider">{label}</span>
        <span className={`text-sm text-cream ${mono ? 'font-mono' : ''}`}>{value}</span>
      </div>
      <button onClick={copy}
        className="shrink-0 text-xs px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-dim hover:text-cream transition-colors">
        {copied ? '✓' : 'Copier'}
      </button>
    </div>
  )
}

/* -------------------- COMPONENT -------------------- */

// Extend FormData to include password fields
interface ExtendedFormData extends FormData {
  password: string
  password_confirm: string
}

const EXTENDED_INITIAL: ExtendedFormData = {
  ...INITIAL,
  password: '',
  password_confirm: '',
}

export default function Steps() {
  const router = useRouter()
  const params = useSearchParams()
  // Arrivée depuis « Continuer avec Google » avec un email encore inconnu :
  // l'email est déjà vérifié par Google, on saute l'écran d'entrée.
  const googleEmail = (params.get('email') ?? '').trim().toLowerCase()
  const fromGoogle = params.get('google') === '1' && EMAIL_RE.test(googleEmail) && googleEmail.length <= 254

  // Écran d'entrée : on demande l'email avant tout (compte existant → connexion)
  const [gate, setGate] = useState<'email' | 'form'>(fromGoogle ? 'form' : 'email')
  const [gateLoading, setGateLoading] = useState(false)
  const [gateError, setGateError] = useState('')
  const [mailOk, setMailOk] = useState(true)
  const [step, setStep] = useState(0)
  // goal = classement ordonné des objectifs (du + important au - important)
  const [goal, setGoal] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState<ExtendedFormData>(
    fromGoogle
      ? {
          ...EXTENDED_INITIAL,
          email: googleEmail,
          prénom: (params.get('prenom') ?? '').slice(0, 80),
          nom: (params.get('nom') ?? '').slice(0, 80),
        }
      : EXTENDED_INITIAL
  )

  function isStepValid(step: number) {
    switch (step) {
      case 1:  return !!(form.nom && form.prénom)
      case 3:  return goal.length === GOALS.length
      case 4:  return !!(form.email && form.number && form.password && form.password.length >= 6 && form.password === form.password_confirm)
      default: return true
    }
  }

  function updateField(field: keyof ExtendedFormData, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  // Ajoute l'objectif au bout du classement, ou le retire (les rangs se recalculent)
  function toggleGoal(id: string) {
    setGoal(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  function goToLogin(email: string) {
    router.push(`/login?view=login&exists=1&email=${encodeURIComponent(email.trim().toLowerCase())}`)
  }

  async function handleEmailGate() {
    const email = form.email.trim().toLowerCase()
    if (!EMAIL_RE.test(email)) { setGateError('Entre une adresse email valide.'); return }
    setGateLoading(true); setGateError('')
    try {
      const res = await fetch('/api/auth/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.status === 429) { setGateError(data.error ?? 'Trop de tentatives.'); setGateLoading(false); return }
      if (data.exists) { goToLogin(email); return }
    } catch {
      // Vérification impossible : on laisse continuer, /api/register refuse de toute façon les doublons
    }
    updateField('email', email)
    setGate('form')
    setGateLoading(false)
  }

  async function handleSubmit() {
    setLoading(true)
    setError('')

    // Classement lisible : "1. … · 2. … · 3. … · 4. …"
    const goalOrdered = goal.map((id, i) => `${i + 1}. ${GOAL_LABELS[id] ?? id}`).join(' · ')

    try {
      const { password_confirm, ...rest } = form
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...rest, goal: goalOrdered }),
      })
      const data = await res.json().catch(() => ({}))

      if (res.status === 409) { goToLogin(form.email); return }
      if (!res.ok) {
        setError(data.error ?? "Erreur lors de l'envoi. Réessaie dans un instant.")
        setLoading(false)
        return
      }

      setMailOk(data.mail?.client !== false)
      setSubmitted(true)
    } catch {
      setError('Erreur réseau. Vérifie ta connexion et réessaie.')
    }

    setLoading(false)
  }

  // ── SUCCESS : Credentials screen ──────────────────────────────────

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 min-h-[400px] text-center animate-fade">
        <div className="text-5xl">🔥</div>
        <Title>C'est parti, {form.prénom} !</Title>
        <p className="text-dim text-sm leading-relaxed max-w-sm">
          Ton profil a été transmis au coach. Voici tes informations de connexion — note-les bien, tu en auras besoin dès que ton accès sera activé.
        </p>

        <div className="w-full max-w-sm glass rounded-2xl px-4 py-1 border border-white/5 text-left">
          <CredentialRow label="Nom d'utilisateur" value={`${form.prénom} ${form.nom}`} />
          <CredentialRow label="Email" value={form.email} />
          <CredentialRow label="Mot de passe" value={form.password} mono />
          <div className="py-3">
            <span className="text-xs text-dim uppercase tracking-wider">Connexion Google</span>
            <p className="text-sm text-cream mt-0.5">Disponible avec {form.email}</p>
          </div>
        </div>

        <div className="w-full max-w-sm glass rounded-2xl px-4 py-3 border border-accent/15 text-left">
          <p className="text-xs text-accent uppercase tracking-wider mb-1">À retenir</p>
          <p className="text-xs text-dim leading-relaxed">
            Ton compte est créé mais en attente d'activation par le coach. Tu recevras un email dès que ton accès est ouvert.
          </p>
          {!mailOk && (
            <p className="text-xs text-amber-400 leading-relaxed mt-2">
              L'email de confirmation n'a pas pu t'être envoyé, mais ta candidature est bien reçue par le coach.
            </p>
          )}
        </div>

        <Link href="/login?view=login"
          className="px-6 py-3 rounded-2xl bg-accent text-black font-semibold text-sm hover:opacity-90 transition">
          Accéder à la connexion →
        </Link>

        <p className="text-xs text-dim tracking-widest uppercase">The Smart Way Coaching</p>
        <Link href="/" className="text-xs text-dim tracking-widest border-b border-dim hover:text-dim/80 hover:border-dim/80">
          Revenir au site
        </Link>
      </div>
    )
  }

  // ── ÉCRAN D'ENTRÉE : email ────────────────────────────────────────

  if (gate === 'email') {
    return (
      <div className="min-h-[340px] flex items-center justify-center">
        <div className="w-full max-w-xl text-center space-y-6 animate-fade">
          <Title>Commence ici</Title>
          <Text>Entre ton email. Si tu as déjà un compte, on te connecte directement. Sinon, on te pose quelques questions.</Text>
          <Field
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="Email"
            value={form.email}
            onChange={e => { updateField('email', e.target.value); setGateError('') }}
            onKeyDown={e => { if (e.key === 'Enter') handleEmailGate() }}
          />
          {gateError && <p className="text-red-400 text-sm">{gateError}</p>}
          <button
            onClick={handleEmailGate}
            disabled={gateLoading || !form.email.trim()}
            className="w-full py-3 rounded-2xl bg-accent text-black font-semibold hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed">
            {gateLoading ? 'Vérification...' : 'Continuer →'}
          </button>
        </div>

        <style jsx>{`
          .animate-fade { animation: fade 0.35s ease-out; }
          @keyframes fade {
            from { opacity: 0; transform: translateY(8px); filter: blur(6px); }
            to   { opacity: 1; transform: translateY(0);   filter: blur(0); }
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">

      {/* PROGRESS */}
      <div className="space-y-2">
        <p className="text-xs tracking-[0.3em] text-dim uppercase text-center">
          {STEPS[step]}
        </p>
        <div className="h-[2px] bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-accent transition-all duration-500"
            style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
          />
        </div>
      </div>

      {/* CONTENT */}
      <div className="min-h-[340px] font-medium flex items-center justify-center">
        <div className="w-full max-w-xl text-center space-y-6 animate-fade">

          {step === 0 && (
            <>
              {fromGoogle && (
                <p className="text-sm text-accent border border-accent/20 rounded-xl px-4 py-2.5">
                  Ton compte Google n'est pas encore lié à un dossier. Remplis ce formulaire pour candidater : on utilisera {googleEmail}.
                </p>
              )}
              <Title>Formulaire - 2 min</Title>
              <Text>The Smart Way n'est pas juste une agence de coaching basique. Nous suivons une méthode précise, arrangée en fonction des objectifs et des sportifs avec lesquels nous travaillons.</Text>
              <Text>La santé mentale et physique, la longévité, le développement musculaire et l'évolution personnelle sont maîtres de notre accompagnement.</Text>
              <Text>Dans tous les cas, nous développerons ensemble un corps plus esthétique, de meilleures capacités, une énergie nouvelle, une routine contrôlée et plaisante, et pour finir, une indépendance pour continuer ce voyage dans les meilleures conditions.</Text>
            </>
          )}

          {step === 1 && (
            <>
              <Title>Qui es-tu ?</Title>
              <div className='inline-flex gap-4 w-full justify-center'>
                <Field placeholder="Nom"    value={form.nom}    onChange={e => updateField('nom', e.target.value)} />
                <Field placeholder="Prénom" value={form.prénom} onChange={e => updateField('prénom', e.target.value)} />
              </div>
              <input type="number" inputMode="numeric" pattern="[0-9]*" min="0" max="120"
                value={form.age} onChange={e => updateField('age', e.target.value)} placeholder="Âge"
                className={`w-full p-3 font-medium text-s rounded-xl bg-white/5 border border-white/10 ${form.age ? 'text-cream' : 'text-dim'}`} />
              <select value={form.sex} onChange={e => updateField('sex', e.target.value)}
                className={`w-full p-3 font-medium text-s rounded-xl bg-white/5 border border-white/10 ${form.sex ? 'text-cream' : 'text-dim'}`}>
                <Option value="" disabled>Sexe</Option>
                <Option value="Homme">Homme</Option>
                <Option value="Femme">Femme</Option>
              </select>
            </>
          )}

          {step === 2 && (
            <>
              <Title>Santé & sport</Title>
              <select value={form.level} onChange={e => updateField('level', e.target.value)}
                className={`w-full p-3 font-medium text-s rounded-xl bg-white/5 border border-white/10 ${form.level ? 'text-cream' : 'text-dim'}`}>
                <Option value="" disabled>Niveau sportif (1-5)</Option>
                <Option value="1">1 - Non Sportif</Option><Option value="2">2 - Sportif Débutant</Option>
                <Option value="3">3 - Sportif Loisir</Option><Option value="4">4 - Sportif de Compétition</Option>
                <Option value="5">5 - Athlète</Option>
              </select>
              <TextArea placeholder="Blessures (ou aucune)" value={form.injuries} onChange={e => updateField('injuries', e.target.value)} />
              <TextArea placeholder="Maladies / problèmes de santé (ou aucuns)" value={form.maladies} onChange={e => updateField('maladies', e.target.value)} />
            </>
          )}

          {step === 3 && (
            <>
              <Title>Classe tes objectifs</Title>
              <p className="text-dim text-sm -mt-2">
                Touche-les du plus important (1) au moins important. Re-touche pour retirer.
              </p>
              <div className="grid grid-cols-2 gap-3 mt-5">
                {GOALS.map(g => {
                  const rank = goal.indexOf(g.id)
                  const active = rank !== -1
                  return (
                    <button key={g.id} onClick={() => toggleGoal(g.id)}
                      className={`group relative h-[120px] rounded-2xl border overflow-hidden transition-all duration-300 ease-out backdrop-blur-md ${
                        active ? 'border-accent bg-accent/10 shadow-[0_0_0_1px_rgba(123,175,110,0.35)]'
                               : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'}`}>
                      {/* Badge de rang */}
                      {active && (
                        <div className="absolute top-2 left-2 z-10 w-6 h-6 rounded-full bg-accent text-black text-xs font-bold flex items-center justify-center shadow">
                          {rank + 1}
                        </div>
                      )}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-gradient-to-br from-accent/10 via-transparent to-transparent" />
                      <div className="absolute inset-0 flex items-center justify-center transition-all duration-300 ease-out opacity-100 group-hover:opacity-30 blur-0 group-hover:blur-[10px] scale-100 group-hover:scale-95">
                        <p className="text-sm font-semibold text-cream tracking-wide px-3 text-center">{g.title}</p>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center text-center px-4 transition-all duration-300 ease-out opacity-0 group-hover:opacity-100 scale-95 group-hover:scale-100 blur-[6px] group-hover:blur-0">
                        <p className="text-xs md:text-sm text-cream/90 leading-snug font-medium">{g.desc}</p>
                      </div>
                      {active && <div className="absolute inset-0 bg-accent/5 pointer-events-none" />}
                      <div className="absolute inset-0 rounded-2xl ring-1 ring-white/0 group-hover:ring-white/10 transition-all duration-300" />
                    </button>
                  )
                })}
              </div>
              {goal.length > 0 && (
                <button onClick={() => setGoal([])}
                  className="text-xs text-dim hover:text-cream transition mt-1">
                  Réinitialiser l'ordre
                </button>
              )}
            </>
          )}

          {step === 4 && (
            <>
              <Title>Prêt à démarrer ?</Title>
              <Field placeholder="Email" type="email" value={form.email} readOnly />
              <button onClick={() => setGate('email')} className="text-xs text-dim hover:text-cream transition -mt-3">
                Changer d'email
              </button>
              <Field placeholder="Numéro de téléphone" type="tel" inputMode="tel" autoComplete="tel" value={form.number} onChange={e => updateField('number', e.target.value)} />
              <div className="h-px bg-white/5 my-1" />
              <Field placeholder="Mot de passe (6 caractères min.)" type="password" value={form.password} onChange={e => updateField('password', e.target.value)} />
              <Field placeholder="Confirmer le mot de passe" type="password" value={form.password_confirm} onChange={e => updateField('password_confirm', e.target.value)} />
              {form.password && form.password_confirm && form.password !== form.password_confirm && (
                <p className="text-xs text-danger">Les mots de passe ne correspondent pas.</p>
              )}
              {form.password && form.password.length > 0 && form.password.length < 6 && (
                <p className="text-xs text-danger">6 caractères minimum.</p>
              )}
            </>
          )}

          {step === 5 && (
            <>
              <Title>Vérifie tes infos</Title>
              <p className="text-dim text-sm -mt-2">Tout est bon ? Tu peux encore revenir corriger.</p>

              <div className="text-left mt-2 max-h-[320px] overflow-y-auto pr-1 space-y-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
                <RecapSection title="👤 Identité">
                  <RecapRow label="Nom"    value={form.nom} />
                  <RecapRow label="Prénom" value={form.prénom} />
                  <RecapRow label="Âge"    value={form.age} />
                  <RecapRow label="Sexe"   value={form.sex} />
                </RecapSection>
                <RecapSection title="🏃 Santé & sport">
                  <RecapRow label="Niveau"    value={LEVEL_LABELS[form.level] ?? form.level} />
                  <RecapRow label="Blessures" value={form.injuries} />
                  <RecapRow label="Maladies"  value={form.maladies} />
                </RecapSection>
                <RecapSection title="🎯 Objectifs">
                  {goal.map((id, i) => (
                    <RecapRow key={id} label={`Objectif #${i + 1}`} value={GOAL_LABELS[id] ?? id} />
                  ))}
                </RecapSection>
                <RecapSection title="📬 Contact">
                  <RecapRow label="Email"     value={form.email} />
                  <RecapRow label="Téléphone" value={form.number} />
                </RecapSection>
              </div>

              {error && <p className="text-red-400 text-sm mt-2">{error}</p>}

              <button onClick={handleSubmit} disabled={loading}
                className="w-full py-3 rounded-2xl bg-accent text-black font-semibold mt-4 hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed">
                {loading
                  ? 'Envoi en cours...'
                  : <><span className="font-bold text-2xl">→</span> Envoyer au coach</>}
              </button>
            </>
          )}

        </div>
      </div>

      {/* NAV */}
      <div className="flex justify-between items-center">
        <button onClick={() => setStep(s => Math.max(0, s - 1))}
          className={`text-sm text-dim transition ${step === 0 ? 'opacity-0 pointer-events-none' : ''}`}>
          ← Retour
        </button>
        {step < STEPS.length - 1 && (
          <button onClick={() => { if (!isStepValid(step)) return; setStep(s => Math.min(STEPS.length - 1, s + 1)) }}
            disabled={!isStepValid(step)}
            className={`px-6 py-2 rounded-xl text-sm transition ${
              isStepValid(step) ? 'bg-white/10 hover:bg-white/15' : 'bg-white/5 opacity-40 cursor-not-allowed'}`}>
            Continuer →
          </button>
        )}
      </div>

      <style jsx>{`
        .animate-fade { animation: fade 0.35s ease-out; }
        @keyframes fade {
          from { opacity: 0; transform: translateY(8px); filter: blur(6px); }
          to   { opacity: 1; transform: translateY(0);   filter: blur(0); }
        }
      `}</style>
    </div>
  )
}