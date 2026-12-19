import { randomBytes } from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { sendMail } from '@/lib/mail'
import { QUESTIONNAIRE_VALID_DAYS } from '@/lib/questionnaire'
import { questionnaireInviteHtml } from '@/lib/questionnaireMail'

// POST { clientId } (admin) → crée (ou réutilise) un questionnaire et l'envoie par mail au client.
export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Non autorisé' }, { status: 403 })

  const body = await request.json().catch(() => null)
  const clientId = String(body?.clientId ?? '')
  if (!clientId) return NextResponse.json({ error: 'Client requis' }, { status: 400 })

  const admin = createServiceClient()
  const { data: client } = await admin
    .from('clients')
    .select('id, user:users!user_id(name, email)')
    .eq('id', clientId)
    .maybeSingle()

  const u: any = Array.isArray(client?.user) ? client?.user[0] : client?.user
  if (!client || !u?.email) return NextResponse.json({ error: 'Client introuvable' }, { status: 404 })

  // Un questionnaire encore valide existe → on le réutilise (on renvoie juste le mail)
  const { data: existing } = await admin
    .from('questionnaires')
    .select('id, token')
    .eq('client_id', clientId)
    .eq('status', 'sent')
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  let token = existing?.token as string | undefined
  const reused = !!existing

  if (existing) {
    await admin.from('questionnaires').update({ sent_at: new Date().toISOString() }).eq('id', existing.id)
  } else {
    token = randomBytes(32).toString('base64url')
    const expires = new Date(Date.now() + QUESTIONNAIRE_VALID_DAYS * 86_400_000).toISOString()
    const { error } = await admin
      .from('questionnaires')
      .insert({ client_id: clientId, token, expires_at: expires })
    if (error) {
      console.error('[questionnaire/send] insert:', error.message)
      return NextResponse.json({ error: 'Création du questionnaire impossible' }, { status: 500 })
    }
  }

  const url = `${process.env.NEXT_PUBLIC_SITE_URL}/questionnaire/${token}`
  const mail = await sendMail({
    to: u.email,
    subject: `${u.name || 'Ta candidature'}, une dernière étape avant de commencer`,
    html: questionnaireInviteHtml(u.name || '', url, QUESTIONNAIRE_VALID_DAYS),
  })

  // Si le mail échoue, on renvoie quand même le lien : le coach peut le copier.
  return NextResponse.json({ url, reused, mailOk: mail.ok })
}
