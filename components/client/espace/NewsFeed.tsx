'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ExternalLink, Newspaper, X } from 'lucide-react'
import {
  KIND_LABELS, TOPIC_EMOJI, TOPIC_LABELS, formatNewsDate,
  type DailyNews, type NewsArticle, type NewsKind,
} from '@/lib/news'

const KIND_STYLE: Record<NewsKind, string> = {
  science:   'text-accent border-accent/25 bg-accent/10',
  important: 'text-amber-400 border-amber-500/25 bg-amber-500/10',
  astuce:    'text-muted border-border bg-white/5',
}

function KindPill({ kind }: { kind: NewsKind }) {
  return (
    <span className={`text-[11px] px-2 py-0.5 rounded-full border ${KIND_STYLE[kind]}`}>
      {KIND_LABELS[kind]}
    </span>
  )
}

function ArticleModal({ article, onClose }: { article: NewsArticle; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const paragraphs = article.summary.split(/\n{2,}/).map(p => p.trim()).filter(Boolean)

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="news-modal-title"
        onClick={e => e.stopPropagation()}
        className="relative w-full sm:max-w-lg max-h-[88vh] overflow-y-auto bg-forest-mid border border-border shadow-glass rounded-t-3xl sm:rounded-3xl p-5 sm:p-6"
      >
        <button
          ref={closeRef}
          onClick={onClose}
          aria-label="Fermer"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/5 border border-border flex items-center justify-center text-muted hover:text-cream transition-colors"
        >
          <X size={15} />
        </button>

        <div className="flex items-center gap-2 mb-3 pr-10">
          <KindPill kind={article.kind} />
          <span className="text-xs text-dim">
            {TOPIC_EMOJI[article.topic]} {TOPIC_LABELS[article.topic]}
          </span>
        </div>

        <h2 id="news-modal-title" className="text-lg font-medium text-cream leading-snug mb-4">
          {article.title}
        </h2>

        <div className="flex flex-col gap-3 text-sm text-muted leading-relaxed">
          {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        </div>

        {article.key_points.length > 0 && (
          <div className="mt-5 rounded-2xl bg-white/5 border border-border p-4">
            <p className="text-xs text-dim mb-2">À retenir</p>
            <ul className="flex flex-col gap-1.5">
              {article.key_points.map((k, i) => (
                <li key={i} className="flex gap-2 text-sm text-cream">
                  <span className="text-accent shrink-0">•</span>
                  <span>{k}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {article.source_url && (
          <a
            href={article.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 text-xs text-accent hover:underline"
          >
            <ExternalLink size={12} />
            Lire la source{article.source_name ? ` : ${article.source_name}` : ''}
          </a>
        )}

        <p className="mt-5 text-[11px] text-dim leading-relaxed">
          Résumé rédigé avec l&apos;aide d&apos;une IA et relu par ton coach. Informations générales :
          elles ne remplacent pas l&apos;avis d&apos;un professionnel de santé.
        </p>
      </div>
    </div>
  )
}

export default function NewsFeed({ news }: { news: DailyNews | null }) {
  const [open, setOpen] = useState<NewsArticle | null>(null)
  const close = useCallback(() => setOpen(null), [])

  if (!news || news.articles.length === 0) {
    return (
      <div className="glass shadow-glass-sm p-6 text-sm text-muted flex flex-col items-center gap-2 text-center">
        <Newspaper size={20} className="text-dim" />
        L&apos;actu du jour n&apos;est pas encore prête. Reviens un peu plus tard.
      </div>
    )
  }

  const [lead, ...rest] = news.articles

  return (
    <>
      <p className="text-xs text-dim mb-3 capitalize">Actu du {formatNewsDate(news.news_date)}</p>

      <div className="flex flex-col gap-2">
        {/* L'article le plus important du jour, un cran au-dessus */}
        <button
          onClick={() => setOpen(lead)}
          className="glass shadow-glass-sm p-4 text-left w-full transition-colors hover:border-accent/30"
        >
          <div className="flex items-center gap-2 mb-2">
            <KindPill kind={lead.kind} />
            <span className="text-xs text-dim">{TOPIC_EMOJI[lead.topic]} {TOPIC_LABELS[lead.topic]}</span>
          </div>
          <p className="text-base font-medium text-cream leading-snug">{lead.title}</p>
          <p className="text-sm text-muted mt-1.5 leading-relaxed">{lead.teaser}</p>
        </button>

        {rest.map((a, i) => (
          <button
            key={i}
            onClick={() => setOpen(a)}
            className="glass-light p-3.5 flex items-start gap-3 text-left w-full transition-colors hover:border-accent/30"
          >
            <div
              className="w-8 h-8 rounded-xl bg-white/5 border border-accent/15 flex items-center justify-center shrink-0"
              style={{ fontSize: '14px' }}
              aria-hidden
            >
              {TOPIC_EMOJI[a.topic]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <KindPill kind={a.kind} />
                <span className="text-[11px] text-dim">{TOPIC_LABELS[a.topic]}</span>
              </div>
              <p className="text-sm font-medium text-cream leading-snug">{a.title}</p>
              <p className="text-xs text-muted mt-0.5 line-clamp-2">{a.teaser}</p>
            </div>
          </button>
        ))}
      </div>

      {open && <ArticleModal article={open} onClose={close} />}
    </>
  )
}
