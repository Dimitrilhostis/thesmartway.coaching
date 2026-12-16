import fs from 'fs'
import path from 'path'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import LibraryView from '@/components/client/espace/LibraryView'
import CoachDocuments from '@/components/client/espace/CoachDocuments'
import type { ClientFile } from '@/lib/clientFiles'
import { TOOLS } from '@/lib/tools'
import type { Product } from '@/lib/types'

function getRoadmapSlugs(): string[] {
  try {
    return fs.readdirSync(path.join(process.cwd(), 'data/roadmaps'))
      .filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''))
  } catch { return [] }
}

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

  return (
    <LibraryView
      tools={TOOLS}
      isActiveClient={isActiveClient}
      products={(products ?? []) as Product[]}
      roadmapSlugs={getRoadmapSlugs()}
      documents={<CoachDocuments files={(files ?? []) as ClientFile[]} />}
    />
  )
}
