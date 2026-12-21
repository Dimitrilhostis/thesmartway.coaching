import { getRoadmaps } from '@/lib/roadmaps'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import LibraryView from '@/components/client/espace/LibraryView'
import CoachDocuments from '@/components/client/espace/CoachDocuments'
import type { ClientFile } from '@/lib/clientFiles'
import { TOOLS } from '@/lib/tools'
import type { Product } from '@/lib/types'

export default async function LibraryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: client } = await supabase
    .from('clients').select('id, status').eq('user_id', user.id).maybeSingle()
  const isActiveClient = client?.status === 'active'

  const { data: files } = client?.id
    ? await supabase.from('client_files').select('*').eq('client_id', client.id).order('created_at', { ascending: false })
    : { data: [] }

  const { data: orders } = await supabase
    .from('orders').select('product_id').eq('user_id', user.id).eq('status', 'paid')
  const ids = Array.from(new Set((orders ?? []).map(o => o.product_id)))

  const { data: products } = ids.length
    ? await supabase.from('products').select('*').in('id', ids).order('created_at', { ascending: false })
    : { data: [] }

  const roadmaps = getRoadmaps()
  const items = ((products ?? []) as Product[]).flatMap(p => {
    const levels = roadmaps.filter(r => p.slug === `pack-${r.domain}`)
    return levels.length
      ? levels.map(r => ({ ...p, id: `${p.id}-${r.slug}`, slug: r.slug, name: `${r.title} · Niveau ${r.level}`, description: r.description ?? null }))
      : [p]
  })
  // évite le doublon niveau + pack
  const unique = items.filter((p, i) => items.findIndex(q => q.slug === p.slug) === i)

  return (
    <LibraryView
      tools={TOOLS}
      isActiveClient={isActiveClient}
      products={unique}
      roadmapSlugs={roadmaps.map(r => r.slug)}
      documents={<CoachDocuments files={(files ?? []) as ClientFile[]} />}
    />
  )
}
