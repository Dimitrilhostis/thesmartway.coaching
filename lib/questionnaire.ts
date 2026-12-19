// Définition unique du questionnaire : sert au formulaire client, à la validation
// serveur, au mail du coach et à l'affichage admin.

export type QuestionType = 'text' | 'long' | 'int' | 'scale'

export interface Question {
  id: string
  label: string
  type: QuestionType
  unit?: string          // kg, cm, h… (int) — "/10" pour les échelles
  min?: number
  max?: number
  optional?: boolean
  placeholder?: string
}

export interface Section {
  id: string
  title: string
  subtitle?: string
  questions: Question[]
}

export const SECTIONS: Section[] = [
  {
    id: 'profil',
    title: 'Ton profil',
    subtitle: 'Pour partir de ta situation réelle.',
    questions: [
      { id: 'sports', label: 'Sports pratiqués', type: 'long', placeholder: 'Ex : musculation, foot, course à pied…' },
      { id: 'weight', label: 'Poids', type: 'int', unit: 'kg', min: 20, max: 400 },
      { id: 'height', label: 'Taille', type: 'int', unit: 'cm', min: 100, max: 250 },
      { id: 'job', label: 'Travail', type: 'text', placeholder: 'Ton métier / rythme de travail' },
    ],
  },
  {
    id: 'quotidien',
    title: 'Ton quotidien',
    subtitle: 'Sois honnête, il n’y a pas de bonne réponse.',
    questions: [
      { id: 'hours_available', label: 'Temps disponible par semaine', type: 'int', unit: 'h', min: 0, max: 100 },
      { id: 'sleep_hours', label: 'Sommeil (par nuit)', type: 'int', unit: 'h', min: 1, max: 16 },
      { id: 'sleep_quality', label: 'Qualité du sommeil', type: 'scale', unit: '/10', min: 1, max: 10 },
      { id: 'energy', label: 'Énergie au quotidien', type: 'scale', unit: '/10', min: 1, max: 10 },
    ],
  },
  {
    id: 'nutrition',
    title: 'Nutrition',
    questions: [
      { id: 'nutrition_knowledge', label: 'Tes connaissances en nutrition', type: 'scale', unit: '/10', min: 1, max: 10 },
    ],
  },
  {
    id: 'objectifs',
    title: 'Tes objectifs',
    questions: [
      { id: 'goals', label: 'Tes objectifs', type: 'long' },
      { id: 'goals_why', label: 'Pourquoi ces objectifs ?', type: 'long', optional: true },
    ],
  },
  {
    id: 'toi',
    title: 'Toi',
    subtitle: 'La partie la plus importante.',
    questions: [
      { id: 'fails_when', label: 'Quand est-ce que tu échoues le plus souvent ?', type: 'long' },
      { id: 'dream', label: 'Un grand rêve dans ta vie', type: 'long' },
      { id: 'why_you', label: 'Pourquoi je te coacherais, toi ?', type: 'long' },
    ],
  },
]

export const QUESTIONS: Question[] = SECTIONS.flatMap(s => s.questions)

export type Answers = Record<string, string | number>

const MAX_TEXT = 200
const MAX_LONG = 2000

function parseNumber(v: unknown): number | null {
  if (typeof v === 'number') return Number.isInteger(v) ? v : null
  if (typeof v === 'string' && /^\d{1,4}$/.test(v.trim())) return Number(v.trim())
  return null
}

// Nettoyage tolérant (brouillons) : ne garde que les champs connus et valides.
export function sanitizeAnswers(raw: unknown): Answers {
  const out: Answers = {}
  if (!raw || typeof raw !== 'object') return out
  const src = raw as Record<string, unknown>

  for (const q of QUESTIONS) {
    const v = src[q.id]
    if (q.type === 'int' || q.type === 'scale') {
      const n = parseNumber(v)
      if (n !== null && n >= (q.min ?? 0) && n <= (q.max ?? 9999)) out[q.id] = n
    } else {
      const s = String(v ?? '').trim().slice(0, q.type === 'long' ? MAX_LONG : MAX_TEXT)
      if (s) out[q.id] = s
    }
  }
  return out
}

// Validation stricte (envoi final) : renvoie un message d'erreur ou null.
export function validateAnswers(answers: Answers): string | null {
  for (const q of QUESTIONS) {
    const v = answers[q.id]
    if (v === undefined || v === '') {
      if (q.optional) continue
      return `Question manquante : « ${q.label} ».`
    }
    if ((q.type === 'int' || q.type === 'scale') && typeof v !== 'number') {
      return `Réponse invalide : « ${q.label} ».`
    }
  }
  return null
}

export function formatAnswer(q: Question, v: string | number | undefined): string {
  if (v === undefined || v === '') return '—'
  if (q.type === 'scale') return `${v}/10`
  if (q.type === 'int') return `${v} ${q.unit ?? ''}`.trim()
  return String(v)
}

export const QUESTIONNAIRE_VALID_DAYS = 14
