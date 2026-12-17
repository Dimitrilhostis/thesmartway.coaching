'use client'

import { useState } from 'react'
import { ExternalLink, Loader2, Sparkles } from 'lucide-react'
import {
  KIND_LABELS, TOPIC_LABELS, formatNewsDate,
  type DailyNews, type NewsArticle,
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

export default function AdminNewsEditor({ initial, today }: { initial: DailyNews[]; today: string }) {
  const [items, setItems] = useState(initial)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  const todayRow = items.find(i => i.news_date === today)

  function upsert(n: DailyNews) {
    setItems(prev => [n, ...prev.filter(i => i.id !== n.id && i.news_date !== n.news_date)]
      .sort((a, b) => b.news_date.localeCompare(a.news_date)))
  }

  async function generate() {
    setGenerating(true); setError('')
    const res = await call('POST', { action: 'generate' })
    setGenerating(false)
    if (res.error || !res.news) { setError(res.error ?? 'Génération impossible.'); return }
    upsert(res.news)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="glass shadow-glass-sm p-4 flex items-center justify-between gap-3 flex-wrap">
        <p className="text-sm text-muted max-w-sm">
          Chaque matin, l&apos;IA prépare 5 articles. Relis, corrige si besoin, puis publie :
          les clients voient la dernière actu publiée.
        </p>
        <button
          onClick={generate}
          disabled={generating || todayRow?.status === 'published'}
          title={todayRow?.status === 'published' ? "Retire l'actu du jour de la publication pour la regénérer" : undefined}
          className="btn-ghost px-4 py-2 text-sm rounded-xl flex items-center gap-2 shrink-0"
        >
          {generating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          {generating ? 'Génération… (≈ 30 s)' : todayRow ? 'Regénérer le brouillon' : "Générer l'actu du jour"}
        </button>
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      {items.length === 0 && (
        <div className="glass shadow-glass-sm p-6 text-sm text-muted text-center">
          Aucune actu pour le moment. Elle sera générée automatiquement demain matin, ou lance-la maintenant.
        </div>
      )}

      {items.map((d, i) => (
        <DigestCard key={d.id} digest={d} defaultOpen={i === 0} onChange={upsert} />
      ))}
    </div>
  )
}
