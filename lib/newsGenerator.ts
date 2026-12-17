import { createServiceClient } from '@/lib/supabase/server'
import { notifyAdmins } from '@/lib/adminNotify'
import {
  MAX_ARTICLES, formatNewsDate, normalizeArticles, parisDate,
  type DailyNews, type NewsArticle,
} from '@/lib/news'

// Modèle surchargeable : NEWS_MODEL dans les variables d'environnement
const MODEL = process.env.NEWS_MODEL || 'claude-sonnet-5-5'
const DEADLINE_MS = 55_000   // reste sous maxDuration = 60 s
const MAX_TURNS = 4

const SYSTEM = `Tu es le rédacteur en chef de l'actu quotidienne de The Smart Way, \
une application de coaching sport et nutrition. Tu écris en français, en tutoyant le \
lecteur, avec un ton clair, concret et jamais sensationnaliste.`

function buildPrompt(date: string): string {
  return `Date du jour : ${date}.
Commence par faire des recherches web, puis rédige l'actu du jour : EXACTEMENT ${MAX_ARTICLES} articles.

Thèmes à couvrir sur l'ensemble des articles : sport, nutrition, développement personnel, psychologie (au moins 3 thèmes différents).

Types d'articles (champ "kind") :
- "science" : un progrès scientifique récent (étude, méta-analyse, essai clinique publié ces ~10 derniers jours). Précise le type d'étude et ses limites (observationnelle, sur animaux, petit échantillon…).
- "important" : une actualité importante (santé publique, recommandations officielles, alerte sur un produit ou une pratique, événement sportif majeur).
- "astuce" : une info utile et concrète, pas forcément récente, mais sourcée.
Il faut au moins 1 article de chaque type. Classe-les du plus important au moins important.

Règles :
- Chaque article repose sur une source réelle trouvée pendant tes recherches (URL https complète de la page consultée). N'invente jamais d'étude, de chiffre, de nom ni d'URL. Si tu n'es pas sûr, écarte le sujet.
- Reformule avec tes propres mots, sans recopier de passages ni citer plus de quelques mots.
- Pas de conseil médical personnalisé, pas de promesse de résultat. Nuance quand les preuves sont préliminaires.
- Écarte les sujets sans fondement scientifique (détox, régimes miracles…), sauf pour les démonter.

Format : réponds UNIQUEMENT avec un objet JSON valide, sans texte autour ni balises markdown :
{"articles":[{"title":"90 caractères max","teaser":"1 à 2 phrases, 160 caractères max","summary":"110 à 170 mots, 2 paragraphes séparés par une ligne vide","key_points":["3 points, 110 caractères max chacun"],"topic":"sport | nutrition | developpement | psychologie","kind":"science | important | astuce","source_name":"nom du média ou de la revue","source_url":"https://..."}]}`
}

interface ContentBlock { type: string; text?: string }
interface ApiResponse { content: ContentBlock[]; stop_reason: string }

function extractJson(text: string): unknown {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) throw new Error('Pas de JSON dans la réponse')
  return JSON.parse(text.slice(start, end + 1))
}

// Le modèle commente parfois ses recherches avant le JSON final : on essaie
// chaque bloc de texte en partant du dernier, puis l'ensemble.
export function parseAnswer(blocks: ContentBlock[]): NewsArticle[] {
  const texts = blocks.filter(b => b.type === 'text' && b.text).map(b => b.text as string)
  const candidates = [...texts].reverse().concat(texts.join(''))
  for (const c of candidates) {
    try {
      const parsed = extractJson(c) as { articles?: unknown }
      const articles = normalizeArticles(parsed?.articles)
      if (articles.length) return articles
    } catch { /* candidat suivant */ }
  }
  throw new Error("Réponse de l'IA inexploitable (JSON absent ou invalide)")
}

async function generateArticles(date: string): Promise<NewsArticle[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY manquante')

  const started = Date.now()
  const messages: { role: 'user' | 'assistant'; content: unknown }[] = [
    { role: 'user', content: buildPrompt(date) },
  ]

  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const remaining = DEADLINE_MS - (Date.now() - started)
    if (remaining < 3000) throw new Error('Délai dépassé pendant la génération')

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 5000,
        system: SYSTEM,
        tools: [{
          type: 'web_search_20250305',
          name: 'web_search',
          max_uses: 6,
          user_location: { type: 'approximate', country: 'FR', timezone: 'Europe/Paris' },
        }],
        messages,
      }),
      signal: AbortSignal.timeout(remaining),
    })

    if (!res.ok) {
      const detail = (await res.text().catch(() => '')).slice(0, 300)
      throw new Error(`API Anthropic ${res.status} : ${detail}`)
    }

    const data = (await res.json()) as ApiResponse

    // Recherche longue mise en pause : on renvoie son état pour qu'elle continue
    if (data.stop_reason === 'pause_turn') {
      messages.push({ role: 'assistant', content: data.content })
      continue
    }
    return parseAnswer(data.content)
  }
  throw new Error("Trop d'itérations sans réponse finale")
}

export type DraftResult =
  | { state: 'exists'; status: 'draft' | 'published' }
  | { state: 'created'; news: DailyNews }

// Génère le brouillon du jour. Ne touche jamais à une actu déjà publiée.
// replaceDraft = true : le coach demande une nouvelle version du brouillon.
export async function generateDailyDraft(
  date: string = parisDate(),
  opts: { replaceDraft?: boolean } = {},
): Promise<DraftResult> {
  const db = createServiceClient()

  const { data: existing } = await db
    .from('daily_news').select('id, status').eq('news_date', date).maybeSingle()
  if (existing && (existing.status === 'published' || !opts.replaceDraft)) {
    return { state: 'exists', status: existing.status }
  }

  const articles = await generateArticles(date)

  const { data, error } = await db
    .from('daily_news')
    .upsert(
      {
        news_date: date, status: 'draft', articles, model: MODEL,
        generated_at: new Date().toISOString(), published_at: null,
      },
      { onConflict: 'news_date' },
    )
    .select('*')
    .single()
  if (error || !data) throw new Error(error?.message ?? 'Enregistrement du brouillon impossible')

  await notifyAdmins({
    type: 'news',
    title: `Actu du ${formatNewsDate(date)} à valider`,
    body: articles.map(a => a.title).join(' • '),
    link: '/admin/actu',
  })

  return { state: 'created', news: { ...data, articles } as DailyNews }
}
