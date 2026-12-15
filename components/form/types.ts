/* -------------------- DATA -------------------- */

export type FormData = {
  prénom: string
  nom: string
  age: string
  sex: string

  level: string
  injuries: string
  maladies: string

  email: string
  number: string
}

export const INITIAL: FormData = {
  prénom: '',
  nom: '',
  age: '',
  sex: '',

  level: '',
  injuries: '',
  maladies: '',

  email: '',
  number: '',
}

export const STEPS = [
  'Présentation',
  'Identité',
  'Santé & sport',
  'Objectifs',
  'Contact',
  'Récapitulatif',
]

export const GOALS = [
  { id: 'athletic',  title: 'Athlétisme', desc: "Devenir puissant, souple, fort, adroit. D'athlètes à sportifs débutants." },
  { id: 'aesthetic', title: 'Esthétique',   desc: 'Plus musclé, moins de gras, plus charismatique — toutes les raisons sont bonnes' },
  { id: 'mental',    title: 'Santé',         desc: 'Une progression stable pour évoluer sans stress' },
  { id: 'better',    title: 'Contrôle',      desc: 'Reprendre le contrôle sur sa vie. Time to LOCK IN' },
]

export const GOAL_LABELS: Record<string, string> = {
  athletic:  'Capacités athlétiques',
  aesthetic: 'Esthétique physique',
  mental:    'Santé mentale',
  better:    'Devenir meilleur',
}

export const LEVEL_LABELS: Record<string, string> = {
  '1': '1 - Non Sportif',
  '2': '2 - Sportif Débutant',
  '3': '3 - Sportif Loisir',
  '4': '4 - Sportif de Compétition',
  '5': '5 - Athlète',
}
