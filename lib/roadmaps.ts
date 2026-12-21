import fs from 'fs'
import path from 'path'
import { BLOCKS, blockOf } from './roadmapBlocks'

export interface Roadmap {
  slug: string; title: string; emoji: string; color: string; description?: string
  domain?: string   // commun à tous les niveaux d'un domaine (ex. "cuisine")
  level?: number    // 1 = les bases
  content?: object
}

// Recherche par le champ "slug", pas par le nom du fichier
export function getRoadmaps(): Roadmap[] {
  const dir = path.join(process.cwd(), 'data/roadmaps')
  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.json'))
    .map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')) as Roadmap)
    .map(r => ({ ...r, domain: r.domain ?? r.slug, level: r.level ?? 1 }))
    .sort((a, b) =>
      BLOCKS.indexOf(blockOf(a.slug)) - BLOCKS.indexOf(blockOf(b.slug)) ||
      a.domain.localeCompare(b.domain) || a.level - b.level)
}
