export interface Tool {
  id: string
  label: string
  description: string
  icon: string
  href: string
  clientOnly: boolean
  authRequired?: boolean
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
    authRequired: true,
  },
]
