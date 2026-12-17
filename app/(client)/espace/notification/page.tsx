import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import NotificationsView, { type Tab } from '@/components/client/espace/NotificationView'
import { normalizeArticles, type DailyNews } from '@/lib/news'
import type { Notification } from '@/lib/types'

const TABS: Tab[] = ['actu', 'important', 'notifs']

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: { tab?: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: client } = await supabase
    .from('clients').select('id').eq('user_id', user.id).maybeSingle()

  const [{ data: notifications }, { data: newsRow }] = await Promise.all([
    client?.id
      ? supabase
          .from('notifications')
          .select('*')
          .eq('client_id', client.id)
          .lte('scheduled_at', new Date().toISOString())
          .order('scheduled_at', { ascending: false })
          .limit(50)
      : Promise.resolve({ data: [] }),
    // Dernière actu publiée (la RLS ne laisse passer que les actus publiées)
    supabase
      .from('daily_news')
      .select('*')
      .eq('status', 'published')
      .order('news_date', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  const news: DailyNews | null = newsRow
    ? { ...(newsRow as DailyNews), articles: normalizeArticles(newsRow.articles) }
    : null

  const initialTab = TABS.find(t => t === searchParams.tab)

  return (
    <NotificationsView
      initial={(notifications ?? []) as Notification[]}
      news={news}
      initialTab={initialTab}
    />
  )
}
