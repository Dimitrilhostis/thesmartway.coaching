// Ordre des blocs dans la boutique et sur l'accueil
export const BLOCKS = ['Nutrition', 'Sport', 'Autre'] as const

export function blockOf(slug: string): (typeof BLOCKS)[number] {
  if (slug.startsWith('cuisine') || slug.startsWith('pack-cuisine')) return 'Nutrition'
  if (slug.startsWith('sport') || slug.startsWith('pack-sport')) return 'Sport'
  return 'Autre'
}
