'use client'

import { useState } from 'react'
import { Send, Copy, Check } from 'lucide-react'
import { SECTIONS, formatAnswer, type Answers } from '@/lib/questionnaire'

export interface QuestionnaireRow {
  id: string
  token: string
  status: 'sent' | 'submitted'
  answers: Answers
  sent_at: string
  expires_at: string
  submitted_at: string | null
}

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

export default function ClientQuestionnairePanel({
  clientId, clientName, initial,
}: { clientId: string; clientName: string; initial: QuestionnaireRow[] }) {
  const [rows, setRows] = useState(initial)
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [copied, setCopied] = useState(false)

  const pending = rows.find(r => r.status === 'sent' && new Date(r.expires_at) > new Date())
  const submitted = rows.filter(r => r.status === 'submitted')
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : ''

  async function send() {
    setLoading(true); setMsg(null)
    const res = await fetch('/api/questionnaire/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientId }),
    })
    const data = await res.json().catch(() => ({}))
    setLoading(false)
    if (!res.ok) { setMsg({ ok: false, text: data.error ?? 'Erreur' }); return }
    setMsg(data.mailOk
      ? { ok: true, text: data.reused ? 'Mail renvoyé au client.' : 'Questionnaire envoyé par mail.' }
      : { ok: false, text: "Le mail n'a pas pu partir. Copie le lien et envoie-le toi-même." })
    // Recharge la liste (la page serveur relit la table)
    if (!pending) window.location.reload()
  }

  async function copy() {
    if (!pending) return
    await navigator.clipboard.writeText(`${siteUrl}/questionnaire/${pending.token}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-2xl tracking-wide text-cream">QUESTIONNAIRE</h2>

      <div className="glass shadow-glass-sm p-4 flex flex-col gap-3">
        {pending ? (
          <p className="text-sm text-muted">
            En attente de réponse · envoyé le {fmt(pending.sent_at)} · valable jusqu'au {fmt(pending.expires_at)}
          </p>
        ) : (
          <p className="text-sm text-muted">
            {submitted.length ? 'Tu peux en envoyer un nouveau.' : `Envoie le questionnaire à ${clientName.split(' ')[0]} pour mieux le connaître.`}
          </p>
        )}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={send}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent/15 text-cream border border-border hover:bg-accent/25 transition text-sm disabled:opacity-50"
          >
            <Send size={14} />
            {loading ? 'Envoi…' : pending ? 'Renvoyer le mail' : 'Envoyer le questionnaire'}
          </button>
          {pending && (
            <button onClick={copy} className="flex items-center gap-2 glass-pill px-4 py-2 text-sm text-muted hover:text-cream transition">
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copié' : 'Copier le lien'}
            </button>
          )}
        </div>
        {msg && <p className={`text-xs ${msg.ok ? 'text-accent' : 'text-danger'}`}>{msg.text}</p>}
      </div>

      {submitted.map(r => (
        <div key={r.id} className="glass shadow-glass-sm p-4 flex flex-col gap-4">
          <p className="text-xs text-accent uppercase tracking-wider">
            Rempli le {r.submitted_at ? fmt(r.submitted_at) : '—'}
          </p>
          {SECTIONS.map(section => (
            <div key={section.id} className="flex flex-col gap-2">
              <h3 className="text-xs text-dim uppercase tracking-widest">{section.title}</h3>
              {section.questions.map(q => (
                <div key={q.id}>
                  <p className="text-xs text-muted">{q.label}</p>
                  <p className="text-sm text-cream whitespace-pre-wrap">{formatAnswer(q, r.answers?.[q.id])}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
