import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { normalizeArticles, parisDate } from '@/lib/news'

export const dynamic = 'force-dynamic'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: NextResponse.json({ error: 'Non autorisé' }, { status: 401 }) }

  const { data: profile } = await supabase
    .from('users').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') {
    return { error: NextResponse.json({ error: 'Non autorisé' }, { status: 403 }) }
  }
  return { supabase }
}

// POST { action: 'import', articles } → enregistre le brouillon du jour (réponse de l'IA relue)
export async function POST(request: NextRequest) {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  const body = await request.json().catch(() => null)
  if (body?.action !== 'import') {
    return NextResponse.json({ error: 'Action inconnue' }, { status: 400 })
  }

  const articles = normalizeArticles(body.articles)
  if (!articles.length) {
    return NextResponse.json({ error: 'Aucun article complet à enregistrer.' }, { status: 400 })
  }

  const date = parisDate()

  const { data: existing } = await auth.supabase
    .from('daily_news').select('id, status').eq('news_date', date).maybeSingle()
  if (existing?.status === 'published') {
    return NextResponse.json(
      { error: "L'actu du jour est déjà publiée. Retire-la de la publication pour la remplacer." },
      { status: 409 },
    )
  }

  // Client « utilisateur » : la RLS (is_admin) fait foi
  const { data, error } = await auth.supabase
    .from('daily_news')
    .upsert(
      {
        news_date: date, status: 'draft', articles, model: 'manuel',
        generated_at: new Date().toISOString(), published_at: null,
      },
      { onConflict: 'news_date' },
    )
    .select('*')
    .single()
  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? 'Enregistrement impossible' }, { status: 500 })
  }
  return NextResponse.json({ news: data })
}

// PATCH { id, articles?, status? } → enregistre les retouches et/ou publie
export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  const body = await request.json().catch(() => null)
  const id = String(body?.id ?? '')
  if (!UUID_RE.test(id)) return NextResponse.json({ error: 'Identifiant invalide' }, { status: 400 })

  const patch: Record<string, unknown> = {}

  if (body.articles !== undefined) {
    const articles = normalizeArticles(body.articles)
    if (!articles.length) {
      return NextResponse.json({ error: 'Au moins un article complet est requis.' }, { status: 400 })
    }
    patch.articles = articles
  }

  if (body.status === 'published') {
    patch.status = 'published'
    patch.published_at = new Date().toISOString()
  } else if (body.status === 'draft') {
    patch.status = 'draft'
    patch.published_at = null
  }

  if (!Object.keys(patch).length) {
    return NextResponse.json({ error: 'Rien à modifier' }, { status: 400 })
  }

  const { data, error } = await auth.supabase
    .from('daily_news').update(patch).eq('id', id).select('*').single()
  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? 'Mise à jour impossible' }, { status: 500 })
  }
  return NextResponse.json({ news: data })
}
