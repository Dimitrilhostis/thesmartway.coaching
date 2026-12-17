'use client'

import { useRef, useState } from 'react'
import { Check, Copy, ExternalLink } from 'lucide-react'
import {
  KIND_LABELS, TOPIC_EMOJI, TOPIC_LABELS, buildNewsPrompt, formatNewsDate, parseNewsInput,
  type DailyNews, type NewsArticle, type ParsedNews,
} from '@/lib/news'

async function call(method: 'POST' | 'PATCH', body: unknown): Promise<{ news?: DailyNews; error?: string }> {
  try {
    const res = await fetch('/api/admin/news', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const json = await res.json().catch(() => ({}))
    return res.ok ? json : { error: json.error ?? 'Erreur inattendue.' }
  } catch {
    return { error: 'Connexion impossible.' }
  }
}

function DigestCard({
  digest, defaultOpen, onChange,
}: { digest: DailyNews; defaultOpen: boolean; onChange: (n: DailyNews) => void }) {
  const [open, setOpen] = useState(defaultOpen)
  const [articles, setArticles] = useState<NewsArticle[]>(digest.articles)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const published = digest.status === 'published'
  const dirty = JSON.stringify(articles) !== JSON.stringify(digest.articles)

  function edit(i: number, patch: Partial<NewsArticle>) {
    setArticles(prev => prev.map((a, j) => (j === i ? { ...a, ...patch } : a)))
  }

  async function save(status?: 'draft' | 'published') {
    setBusy(true); setError('')
    const res = await call('PATCH', { id: digest.id, articles, ...(status ? { status } : {}) })
    setBusy(false)
    if (res.error || !res.news) { setError(res.error ?? 'Enregistrement impossible.'); return }
    setArticles(res.news.articles)
    onChange(res.news)
  }

  return (
    <div className="glass shadow-glass-sm overflow-hidden">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left">
        <span className="text-sm text-cream capitalize">{formatNewsDate(digest.news_date)}</span>
        <span className={`text-xs px-2.5 py-0.5 rounded-full border ${
          published ? 'bg-accent/10 text-accent border-accent/25' : 'bg-amber-500/10 text-amber-400 border-amber-500/25'
        }`}>
          {published ? 'Publiée' : 'À valider'}
        </span>
      </button>

      {open && (
        <div className="px-4 pb-4 flex flex-col gap-4 border-t border-border pt-4">
          {articles.map((a, i) => (
            <div key={i} className="flex flex-col gap-2">
              <p className="text-xs text-dim">
                {KIND_LABELS[a.kind]} · {TOPIC_LABELS[a.topic]}
                {a.source_url && (
                  <>
                    {' · '}
                    <a href={a.source_url} target="_blank" rel="noopener noreferrer"
                      className="text-accent hover:underline inline-flex items-center gap-1">
                      {a.source_name ?? 'source'} <ExternalLink size={10} />
                    </a>
                  </>
                )}
                {!a.source_url && <span className="text-amber-400"> · pas de source vérifiable</span>}
              </p>
              <input
                value={a.title} maxLength={140}
                onChange={e => edit(i, { title: e.target.value })}
                className="glass-input px-3 py-2 text-sm w-full" aria-label="Titre"
              />
              <textarea
                value={a.teaser} maxLength={240} rows={2}
                onChange={e => edit(i, { teaser: e.target.value })}
                className="glass-input px-3 py-2 text-sm w-full" aria-label="Accroche"
              />
              <textarea
                value={a.summary} maxLength={2000} rows={7}
                onChange={e => edit(i, { summary: e.target.value })}
                className="glass-input px-3 py-2 text-sm w-full" aria-label="Résumé"
              />
            </div>
          ))}

          {error && <p className="text-sm text-danger">{error}</p>}

          <div className="flex gap-2 flex-wrap">
            {dirty && (
              <button onClick={() => save()} disabled={busy} className="btn-ghost px-4 py-2 text-sm rounded-xl">
                Enregistrer
              </button>
            )}
            {published ? (
              <button onClick={() => save('draft')} disabled={busy} className="btn-ghost px-4 py-2 text-sm rounded-xl">
                Retirer de la publication
              </button>
            ) : (
              <button onClick={() => save('published')} disabled={busy} className="btn-primary px-4 py-2 text-sm rounded-xl">
                {busy ? 'Publication…' : dirty ? 'Enregistrer et publier' : 'Publier'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="glass shadow-glass-sm p-4 flex flex-col gap-3">
      <h2 className="text-sm text-cream flex items-center gap-2.5">
        <span className="w-6 h-6 rounded-full bg-accent/15 border border-accent/25 text-accent text-xs flex items-center justify-center shrink-0">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

export default function AdminNewsEditor({ initial, today }: { initial: DailyNews[]; today: string }) {
  const [items, setItems] = useState(initial)

  // Étape 1 : le script
  const [focus, setFocus] = useState('')
  const [copied, setCopied] = useState(false)
  const promptRef = useRef<HTMLTextAreaElement>(null)
  const prompt = buildNewsPrompt(today, focus)

  // Étape 2 : la réponse de l'IA
  const [pasted, setPasted] = useState('')
  const [parsed, setParsed] = useState<ParsedNews | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const todayRow = items.find(i => i.news_date === today)

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt)
    } catch {
      promptRef.current?.select()
      document.execCommand('copy')
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  function analyse() {
    setParsed(parseNewsInput(pasted)); setError(''); setSaved(false)
  }

  function upsert(n: DailyNews) {
    setItems(prev => [n, ...prev.filter(i => i.id !== n.id && i.news_date !== n.news_date)]
      .sort((a, b) => b.news_date.localeCompare(a.news_date)))
  }

  async function saveDraft() {
    if (!parsed?.articles.length) return
    setSaving(true); setError('')
    const res = await call('POST', { action: 'import', articles: parsed.articles })
    setSaving(false)
    if (res.error || !res.news) { setError(res.error ?? 'Enregistrement impossible.'); return }
    upsert(res.news)
    setPasted(''); setParsed(null); setSaved(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <Step n={1} title="Copie le script et colle-le dans ton IA">
        <p className="text-xs text-muted leading-relaxed">
          Ouvre ChatGPT, Gemini ou Claude, <strong className="text-cream font-medium">active la recherche web</strong>,
          colle le script et envoie. La date du jour est déjà dedans.
        </p>
        <input
          value={focus} maxLength={200}
          onChange={e => setFocus(e.target.value)}
          placeholder="Sujet à privilégier aujourd'hui (facultatif) : ex. récupération musculaire"
          className="glass-input px-3 py-2 text-sm w-full"
          aria-label="Sujet à privilégier"
        />
        <textarea
          ref={promptRef} readOnly value={prompt} rows={7}
          onFocus={e => e.currentTarget.select()}
          className="glass-input px-3 py-2 text-xs w-full font-mono text-muted"
          aria-label="Script à copier"
        />
        <button onClick={copyPrompt} className="btn-primary px-4 py-2.5 text-sm rounded-xl flex items-center justify-center gap-2">
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? 'Script copié !' : 'Copier le script'}
        </button>
      </Step>

      <Step n={2} title="Colle la réponse de l'IA">
        <textarea
          value={pasted} rows={7}
          onChange={e => { setPasted(e.target.value); setParsed(null); setSaved(false) }}
          placeholder="Colle ici toute la réponse de l'IA (les 5 articles)…"
          className="glass-input px-3 py-2 text-sm w-full"
          aria-label="Réponse de l'IA"
        />
        <button onClick={analyse} disabled={!pasted.trim()} className="btn-ghost px-4 py-2.5 text-sm rounded-xl">
          Analyser la réponse
        </button>

        {parsed && (
          <div className="flex flex-col gap-3">
            {parsed.warnings.length > 0 && (
              <ul className="flex flex-col gap-1.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 p-3">
                {parsed.warnings.map((w, i) => (
                  <li key={i} className="text-xs text-amber-400 flex gap-2"><span aria-hidden>⚠</span><span>{w}</span></li>
                ))}
              </ul>
            )}

            {parsed.articles.length > 0 && (
              <>
                <p className="text-xs text-dim">{parsed.articles.length} article(s) reconnu(s) :</p>
                <ul className="flex flex-col gap-1.5">
                  {parsed.articles.map((a, i) => (
                    <li key={i} className="glass-light px-3 py-2 text-sm text-cream flex items-start gap-2.5">
                      <span aria-hidden>{TOPIC_EMOJI[a.topic]}</span>
                      <span className="flex-1 min-w-0">
                        {a.title}
                        <span className="block text-[11px] text-dim mt-0.5">
                          {KIND_LABELS[a.kind]} · {TOPIC_LABELS[a.topic]}{a.source_url ? '' : ' · sans lien'}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
                <button onClick={saveDraft} disabled={saving} className="btn-primary px-4 py-2.5 text-sm rounded-xl">
                  {saving ? 'Enregistrement…' : todayRow ? 'Remplacer le brouillon du jour' : 'Enregistrer comme brouillon'}
                </button>
              </>
            )}
          </div>
        )}

        {error && <p className="text-sm text-danger">{error}</p>}
        {saved && <p className="text-sm text-accent">Brouillon enregistré. Relis-le ci-dessous, puis publie.</p>}
      </Step>

      <Step n={3} title="Relis, corrige, publie">
        <p className="text-xs text-muted leading-relaxed">
          <strong className="text-cream font-medium">Clique sur chaque lien source</strong> avant de publier :
          une IA peut se tromper ou inventer. Les clients voient la dernière actu publiée.
        </p>
        {items.length === 0 && (
          <p className="text-sm text-muted">Aucune actu pour le moment : commence par l&apos;étape 1.</p>
        )}
        {items.map((d, i) => (
          <DigestCard key={d.id} digest={d} defaultOpen={i === 0} onChange={upsert} />
        ))}
      </Step>
    </div>
  )
}
