import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { notifyAdmins } from '@/lib/adminNotify'
import { generateDailyDraft } from '@/lib/newsGenerator'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const KEEP_DAYS = 90

// Appelé chaque matin par Vercel Cron (voir vercel.json).
// Vercel envoie « Authorization: Bearer <CRON_SECRET> » si la variable existe.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const result = await generateDailyDraft()

    // Ménage : on ne garde que ~3 mois d'actus
    const cutoff = new Date(Date.now() - KEEP_DAYS * 86_400_000).toISOString().slice(0, 10)
    await createServiceClient().from('daily_news').delete().lt('news_date', cutoff)

    return NextResponse.json({ ok: true, state: result.state })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erreur inconnue'
    console.error('[cron/news]', message)
    await notifyAdmins({
      type: 'news',
      title: "La génération de l'actu a échoué",
      body: message.slice(0, 300),
      link: '/admin/actu',
    })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
