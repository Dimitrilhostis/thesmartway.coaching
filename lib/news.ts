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

// ─────────────────────────────────────────────────────────────────────────────
// Actu rédigée avec une IA de chat (ChatGPT, Gemini, Claude…) puis collée par le coach
// ─────────────────────────────────────────────────────────────────────────────

// Le script que le coach colle dans l'IA. Le format de réponse demandé ici est celui
// que parseNewsInput() sait relire : si tu modifies l'un, modifie l'autre.
export function buildNewsPrompt(date: string, focus = ''): string {
  const f = focus.trim().replace(/\s+/g, ' ').slice(0, 200)
  return `Tu es le rédacteur en chef de l'actu quotidienne d'une application française de coaching sport et nutrition. Nous sommes le ${formatNewsDate(date)} (${date}).

MISSION
Utilise la recherche web pour trouver l'actualité de cette semaine, puis écris EXACTEMENT 5 articles en français, en tutoyant le lecteur (ton clair, concret, jamais sensationnaliste).
Si tu n'as pas accès à la recherche web, réponds uniquement : PAS D'ACCÈS WEB (n'invente rien, ne te base pas sur ta mémoire).
${f ? `\nSUJET À PRIVILÉGIER AUJOURD'HUI : ${f}\n` : ''}
CONTENU
- Thèmes à couvrir sur l'ensemble des 5 articles : sport, nutrition, développement personnel, psychologie (au moins 3 thèmes différents).
- Types d'articles (champ TYPE) :
  • science = un progrès scientifique récent (étude, méta-analyse, essai clinique). Précise le type d'étude et ses limites (observationnelle, sur animaux, petit échantillon…).
  • important = une actualité importante (santé publique, recommandation officielle, alerte sur un produit ou une pratique, événement sportif majeur).
  • astuce = une info utile et concrète (« bon à savoir »), pas forcément récente, mais sourcée.
- Au moins 1 article de chaque type. Classe-les du plus important au moins important.

RÈGLES STRICTES
- Chaque article repose sur une page web réelle que tu as consultée. LIEN = l'adresse complète (https://…) de cette page. N'invente jamais d'étude, de chiffre, de nom ni de lien. En cas de doute, écarte le sujet.
- Reformule avec tes propres mots, sans copier de passages.
- Pas de conseil médical personnalisé, pas de promesse de résultat. Nuance quand les preuves sont préliminaires.
- Écarte les sujets sans fondement scientifique (détox, régimes miracles…), sauf pour les démonter.

FORMAT DE RÉPONSE
Respecte-le à la lettre : aucune phrase d'introduction, aucune conclusion, pas de gras, pas de markdown. Reprends les mots-clés en majuscules tels quels.

=== ARTICLE 1 ===
TYPE: science OU important OU astuce
THEME: sport OU nutrition OU developpement OU psychologie
TITRE: (90 caractères maximum)
ACCROCHE: (1 à 2 phrases, 160 caractères maximum)
RESUME:
(110 à 170 mots, en 2 paragraphes séparés par une ligne vide)
POINTS:
- (point à retenir n°1, 110 caractères maximum)
- (point à retenir n°2)
- (point à retenir n°3)
SOURCE: (nom du média ou de la revue)
LIEN: https://...

=== ARTICLE 2 ===
(même structure, jusqu'à l'ARTICLE 5)`
}

export interface ParsedNews {
  articles: NewsArticle[]
  warnings: string[]
  noWeb: boolean          // l'IA a répondu qu'elle n'avait pas accès au web
}

const stripAccents = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

// Enlève le gras / code markdown que les IA ajoutent malgré la consigne
const cleanMd = (line: string) => line.replace(/\*\*|__|`/g, '').replace(/^\s*#+\s*/, '')

const HEADER_RE = /^[\s=\-_~#*]*ARTICLE\s*\d*[\s=\-_~#*:]*$/i
const KEY_RE =
  /^\s*(?:[-*•]\s*)?(TYPE|TH[ÈE]ME|TITRE|ACCROCHE|R[ÉE]SUM[ÉE]|POINTS(?:\s+CL[ÉE]S)?|SOURCE|LIEN|URL)\s*[:：]\s*(.*)$/i

const normKey = (k: string) => {
  const u = stripAccents(k).toUpperCase().replace(/\s+/g, ' ')
  if (u.startsWith('POINTS')) return 'POINTS'
  if (u === 'URL') return 'LIEN'
  return u
}

function mapKind(v: string): NewsKind | null {
  const s = stripAccents(v).toLowerCase()
  if (s.includes('scien')) return 'science'
  if (s.includes('import')) return 'important'
  if (s.includes('astuce') || s.includes('savoir') || s.includes('utile')) return 'astuce'
  return null
}

function mapTopic(v: string): NewsTopic | null {
  const s = stripAccents(v).toLowerCase()
  if (s.includes('sport')) return 'sport'
  if (s.includes('nutri')) return 'nutrition'
  if (s.includes('dev') || s.includes('perso')) return 'developpement'
  if (s.includes('psy') || s.includes('mental')) return 'psychologie'
  return null
}

function firstUrl(text: string): string | null {
  const m = text.match(/https?:\/\/[^\s<>"')\]]+/i)
  return m ? m[0].replace(/[.,;:!?]+$/, '') : null
}

function tryJson(text: string): unknown[] | null {
  if (!/"title"/.test(text)) return null
  const attempts: [string, string][] = [['{', '}'], ['[', ']']]
  for (const [open, close] of attempts) {
    const a = text.indexOf(open), b = text.lastIndexOf(close)
    if (a < 0 || b <= a) continue
    try {
      const parsed = JSON.parse(text.slice(a, b + 1))
      const list = Array.isArray(parsed) ? parsed : parsed?.articles
      if (Array.isArray(list)) return list
    } catch { /* essai suivant */ }
  }
  return null
}

// Lit la réponse collée par le coach. Accepte le format du script (texte à mots-clés)
// et, en secours, du JSON. Ne jette jamais d'erreur : renvoie des avertissements lisibles.
export function parseNewsInput(input: string): ParsedNews {
  const text = String(input ?? '').slice(0, 60_000)
  const warnings: string[] = []

  if (/PAS\s+D['’]ACC[ÈE]S\s+(AU\s+)?WEB/i.test(text) && text.trim().length < 400) {
    return {
      articles: [], noWeb: true,
      warnings: ["L'IA dit ne pas avoir accès au web. Active la recherche web dans cette IA (ou change d'IA) et recommence : sans web, elle inventerait des infos."],
    }
  }
  if (!text.trim()) return { articles: [], warnings: ['Colle d\'abord la réponse de l\'IA.'], noWeb: false }
  if (/R[ÈE]GLES STRICTES/.test(text) && /FORMAT DE R[ÉE]PONSE/.test(text)) {
    return { articles: [], noWeb: false, warnings: ["Tu as collé le script, pas la réponse. Colle le script dans l'IA, puis reviens coller ce qu'elle t'a répondu."] }
  }

  const json = tryJson(text)
  if (json) {
    const articles = normalizeArticles(json)
    json.slice(0, MAX_ARTICLES).forEach((_, i) => {
      if (articles[i] && !articles[i].source_url) warnings.push(`Article ${i + 1} : lien source absent ou non sécurisé (https).`)
    })
    if (articles.length < MAX_ARTICLES) warnings.push(`${articles.length} article(s) détecté(s) sur ${MAX_ARTICLES} attendus.`)
    return { articles, warnings, noWeb: false }
  }

  // Lecture ligne à ligne, tolérante
  type Block = Record<string, string[]>
  const done: Block[] = []
  let cur: Block | null = null
  let key: string | null = null

  for (const raw of text.replace(/\r/g, '').split('\n').map(cleanMd)) {
    if (HEADER_RE.test(raw)) {
      if (cur) done.push(cur)
      cur = {}; key = null
      continue
    }
    const m = raw.match(KEY_RE)
    if (m) {
      const k = normKey(m[1])
      // Mot-clé déjà vu dans le bloc courant : l'IA a oublié l'en-tête, c'est un nouvel article
      if (!cur || k in cur) { if (cur) done.push(cur); cur = {} }
      key = k
      cur[k] = m[2].trim() ? [m[2].trim()] : []
      continue
    }
    if (cur && key) cur[key].push(raw)
  }
  if (cur) done.push(cur)

  const rawArticles: Record<string, unknown>[] = []
  done.forEach((b, idx) => {
    const n = idx + 1
    const one = (k: string) => (b[k] ?? []).join(' ').replace(/\s+/g, ' ').trim()
    const title = one('TITRE'), teaser = one('ACCROCHE')
    const summary = (b.RESUME ?? []).join('\n').replace(/\n{3,}/g, '\n\n').trim()

    const missing = [!title && 'titre', !teaser && 'accroche', !summary && 'résumé'].filter(Boolean)
    if (missing.length) { warnings.push(`Article ${n} ignoré : ${missing.join(', ')} manquant.`); return }

    const kind = mapKind(one('TYPE'))
    const topic = mapTopic(one('THEME'))
    if (!kind) warnings.push(`Article ${n} : TYPE non reconnu, « Bon à savoir » appliqué.`)
    if (!topic) warnings.push(`Article ${n} : THEME non reconnu, « Sport » appliqué : corrige-le si besoin.`)

    const url = firstUrl((b.LIEN ?? []).join(' ')) ?? firstUrl((b.SOURCE ?? []).join(' '))
    if (!url) warnings.push(`Article ${n} : lien source absent.`)
    else if (!url.toLowerCase().startsWith('https://')) warnings.push(`Article ${n} : lien non sécurisé (http), il sera retiré.`)

    if (summary.length < 250) warnings.push(`Article ${n} : résumé très court.`)

    rawArticles.push({
      title, teaser, summary,
      key_points: (b.POINTS ?? []).map(l => l.replace(/^[\s\-•*\d.)]+/, '').trim()).filter(Boolean),
      kind: kind ?? 'astuce',
      topic: topic ?? 'sport',
      source_name: one('SOURCE')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')   // [texte](lien) → texte
        .replace(/https?:\/\/\S+/gi, '')
        .replace(/^[\s([-]+|[\s)\]-]+$/g, '')
        .trim(),
      source_url: url,
    })
  })

  if (rawArticles.length > MAX_ARTICLES) {
    warnings.push(`${rawArticles.length} articles détectés : seuls les ${MAX_ARTICLES} premiers sont gardés.`)
  }
  const articles = normalizeArticles(rawArticles)

  if (!articles.length) {
    warnings.push("Je n'ai reconnu aucun article. Vérifie que l'IA a bien respecté le format (lignes « TITRE: », « RESUME: », etc.).")
  } else if (articles.length < MAX_ARTICLES) {
    warnings.push(`${articles.length} article(s) détecté(s) sur ${MAX_ARTICLES} attendus.`)
  }
  return { articles, warnings, noWeb: false }
}
