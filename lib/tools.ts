export interface Tool {
  id: string
  label: string
  description: string
  icon: string
  href: string
  clientOnly: boolean
  comingSoon?: boolean
}

export const TOOLS: Tool[] = [
  {
    id: 'timer',
    label: 'Timer',
    description: 'Chronomètre, minuteur et intervalles (Pomodoro) pour structurer tes séances.',
    icon: '⏱',
    href: '/outils/timer',
    clientOnly: false,
  },
  {
    id: 'calculateur-macro',
    label: 'Calculateur de macros',
    description: 'Calcule tes besoins en protéines, glucides et lipides selon ton objectif.',
    icon: '🥗',
    href: '/outils/macros',
    clientOnly: true,
    comingSoon: true,
  },
]
