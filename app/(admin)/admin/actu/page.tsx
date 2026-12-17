import { createClient } from '@/lib/supabase/server'
import AdminNewsEditor from '@/components/admin/AdminNewsEditor'
import { normalizeArticles, parisDate, type DailyNews } from '@/lib/news'

export default async function AdminNewsPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('daily_news')
    .select('*')
    .order('news_date', { ascending: false })
    .limit(7)

  const rows: DailyNews[] = (data ?? []).map(r => ({
    ...(r as DailyNews),
    articles: normalizeArticles(r.articles),
  }))

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <h1 className="font-display text-2xl md:text-3xl tracking-wide text-cream mb-1">ACTU</h1>
      <p className="text-muted text-sm mb-5">Valide l&apos;actu du jour avant qu&apos;elle apparaisse chez les clients.</p>
      <AdminNewsEditor initial={rows} today={parisDate()} />
    </div>
  )
}
