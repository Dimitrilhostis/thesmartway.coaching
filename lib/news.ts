// Types et validation de l'actu quotidienne. Aucun import serveur : utilisable partout.

export type NewsTopic = 'sport' | 'nutrition' | 'developpement' | 'psychologie'
export type NewsKind = 'science' | 'important' | 'astuce'

export interface NewsArticle {
  title: string
  teaser: string          // 1–2 phrases affichées dans la liste
  summary: string         // résumé détaillé (fenêtre), paragraphes séparés par une ligne vide
  key_points: string[]
  topic: NewsTopic
  kind: NewsKind
  source_name: string | null
  source_url: string | null   // https uniquement
}

export interface DailyNews {
  id: string
  news_date: string       // YYYY-MM-DD (heure de Paris)
  status: 'draft' | 'published'
  articles: NewsArticle[]
  model: string | null
  generated_at: string
  published_at: string | null
}

export const MAX_ARTICLES = 5

export const TOPICS: NewsTopic[] = ['sport', 'nutrition', 'developpement', 'psychologie']
export const KINDS: NewsKind[] = ['science', 'important', 'astuce']

export const TOPIC_LABELS: Record<NewsTopic, string> = {
  sport: 'Sport',
  nutrition: 'Nutrition',
  developpement: 'Développement perso',
  psychologie: 'Psychologie',
}

export const TOPIC_EMOJI: Record<NewsTopic, string> = {
  sport: '🏋',
  nutrition: '🥗',
  developpement: '🌱',
  psychologie: '🧠',
}

export const KIND_LABELS: Record<NewsKind, string> = {
  science: 'Science',
  important: 'Important',
  astuce: 'Bon à savoir',
}

const clean = (v: unknown, max: number) =>
  String(v ?? '').replace(/\u0000/g, '').trim().slice(0, max)

// N'accepte que les liens https (l'URL vient d'une IA, puis d'un formulaire admin)
export function safeUrl(v: unknown): string | null {
  const s = clean(v, 600)
  if (!s) return null
  try {
    const u = new URL(s)
    return u.protocol === 'https:' ? u.toString() : null
  } catch {
    return null
  }
}

// Nettoie et borne n'importe quelle entrée (sortie IA ou formulaire admin).
// Les articles sans titre / accroche / résumé sont écartés.
export function normalizeArticles(raw: unknown): NewsArticle[] {
  const list = Array.isArray(raw) ? raw : []
  const out: NewsArticle[] = []

  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const a = item as Record<string, unknown>

    const title = clean(a.title, 140)
    const teaser = clean(a.teaser, 240)
    const summary = clean(a.summary, 2000)
    if (!title || !teaser || !summary) continue

    out.push({
      title,
      teaser,
      summary,
      key_points: (Array.isArray(a.key_points) ? a.key_points : [])
        .map(k => clean(k, 180)).filter(Boolean).slice(0, 4),
      topic: TOPICS.includes(a.topic as NewsTopic) ? (a.topic as NewsTopic) : 'sport',
      kind: KINDS.includes(a.kind as NewsKind) ? (a.kind as NewsKind) : 'astuce',
      source_name: clean(a.source_name, 120) || null,
      source_url: safeUrl(a.source_url),
    })
    if (out.length >= MAX_ARTICLES) break
  }
  return out
}

// Date du jour à Paris, au format YYYY-MM-DD
export function parisDate(d: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(d)
}

// « jeudi 17 décembre » à partir d'un YYYY-MM-DD (midi : évite tout décalage de fuseau)
export function formatNewsDate(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long',
  })
}
