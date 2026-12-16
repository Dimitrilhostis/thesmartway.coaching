import Link from 'next/link'
import { BookOpen, ExternalLink, Lock, Map as MapIcon, Package } from 'lucide-react'
import type { Tool } from '@/lib/tools'
import type { Product } from '@/lib/types'

const CATEGORY: Record<string, { label: string; icon: typeof Package }> = {
  ebook:     { label: 'E-books',   icon: BookOpen },
  roadmap:   { label: 'Roadmaps',  icon: MapIcon },
  programme: { label: 'Programmes', icon: Package },
}

function productHref(p: Product, roadmapSlugs: string[]): { href: string; external: boolean } | null {
  if (p.file_url) return { href: p.file_url, external: true }
  if (p.category === 'roadmap' && roadmapSlugs.includes(p.slug)) return { href: `/roadmaps/${p.slug}`, external: false }
  return null
}

export default function LibraryView({
  tools, isActiveClient, products, roadmapSlugs, documents,
}: { tools: Tool[]; isActiveClient: boolean; products: Product[]; roadmapSlugs: string[]; documents?: React.ReactNode }) {
  const grouped = Object.keys(CATEGORY)
    .map(cat => ({ cat, items: products.filter(p => p.category === cat) }))
    .filter(g => g.items.length > 0)

  return (
    <div className="flex flex-col gap-8 max-w-5xl">
      <div>
        <h1 className="font-display text-3xl tracking-wide text-cream">LIBRARY</h1>
        <p className="text-muted text-sm mt-0.5">Tes outils et tout ce que tu as acheté.</p>
      </div>

      {/* Outils */}
      <section>
        <p className="section-label mb-3">Outils</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {tools.map(tool => {
            const locked = tool.clientOnly && !isActiveClient
            const disabled = locked || tool.comingSoon
            const inner = (
              <div className={`glass shadow-glass-sm p-4 h-full flex items-start gap-3 transition-all ${
                disabled ? 'opacity-60' : 'hover:border-accent/30 hover:-translate-y-0.5'
              }`}>
                <span className="text-3xl leading-none">{tool.icon}</span>
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-cream flex items-center gap-2">
                    {tool.label}
                    {locked && !tool.comingSoon && <Lock size={12} className="text-amber-400" />}
                  </h3>
                  <p className="text-xs text-muted leading-relaxed mt-1">{tool.description}</p>
                  {tool.comingSoon && <p className="text-xs text-dim mt-2">Bientôt</p>}
                </div>
              </div>
            )
            return disabled
              ? <div key={tool.id}>{inner}</div>
              : <Link key={tool.id} href={tool.href}>{inner}</Link>
          })}
        </div>
      </section>

      {/* Documents du coach */}
      {documents && (
        <section>
          <p className="section-label mb-3">Mon coach</p>
          {documents}
        </section>
      )}

      {/* Achats */}
      <section>
        <p className="section-label mb-3">Mes achats</p>
        {grouped.length === 0 ? (
          <div className="glass shadow-glass-sm p-5 text-sm text-muted flex items-center justify-between gap-3 flex-wrap">
            Tu n&apos;as pas encore acheté de produit.
            <Link href="/boutique" className="text-accent hover:underline">Voir la boutique →</Link>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {grouped.map(({ cat, items }) => {
              const Icon = CATEGORY[cat].icon
              return (
                <div key={cat}>
                  <h3 className="text-xs text-muted uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Icon size={12} /> {CATEGORY[cat].label}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {items.map(p => {
                      const link = productHref(p, roadmapSlugs)
                      return (
                        <div key={p.id} className="glass shadow-glass-sm p-4 flex flex-col">
                          <h4 className="text-sm font-medium text-cream">{p.name}</h4>
                          {p.description && (
                            <p className="text-xs text-muted leading-relaxed mt-1 line-clamp-3">{p.description}</p>
                          )}
                          <div className="mt-4 pt-3 border-t border-border">
                            {link ? (
                              link.external ? (
                                <a href={link.href} target="_blank" rel="noopener noreferrer"
                                  className="text-xs text-accent hover:underline inline-flex items-center gap-1.5">
                                  Ouvrir <ExternalLink size={11} />
                                </a>
                              ) : (
                                <Link href={link.href} className="text-xs text-accent hover:underline">Ouvrir →</Link>
                              )
                            ) : (
                              <span className="text-xs text-dim">Contenu bientôt disponible</span>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
