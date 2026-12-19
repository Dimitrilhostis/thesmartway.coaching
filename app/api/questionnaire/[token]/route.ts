import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { clientIp, rateLimit } from '@/lib/rateLimit'
import { sendMail } from '@/lib/mail'
import { notifyAdmins } from '@/lib/adminNotify'
import { COACH_EMAIL } from '@/lib/coach'
import { sanitizeAnswers, validateAnswers } from '@/lib/questionnaire'
import { questionnaireCoachHtml } from '@/lib/questionnaireMail'

type Ctx = { params: { token: string } }

// PATCH { answers } → sauvegarde du brouillon (étape par étape)
export async function PATCH(request: Request, { params }: Ctx) {
  if (!rateLimit(`questionnaire:save:${clientIp(request)}`, 60, 10 * 60_000)) {
    return NextResponse.json({ error: 'Trop de tentatives.' }, { status: 429 })
  }
  const body = await request.json().catch(() => null)
  const answers = sanitizeAnswers(body?.answers)

  const { data, error } = await createServiceClient()
    .from('questionnaires')
    .update({ answers })
    .eq('token', params.token)
    .eq('status', 'sent')
    .gt('expires_at', new Date().toISOString())
    .select('id')
    .maybeSingle()

  if (error || !data) return NextResponse.json({ error: 'Lien invalide ou expiré.' }, { status: 400 })
  return NextResponse.json({ success: true })
}

// POST { answers, consent } → envoi final : enregistre, prévient le coach
export async function POST(request: Request, { params }: Ctx) {
  if (!rateLimit(`questionnaire:submit:${clientIp(request)}`, 10, 10 * 60_000)) {
    return NextResponse.json({ error: 'Trop de tentatives. Réessaie dans quelques minutes.' }, { status: 429 })
  }

  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 })
  if (body.consent !== true) {
    return NextResponse.json({ error: 'Ton consentement est nécessaire pour envoyer le questionnaire.' }, { status: 400 })
  }

  const answers = sanitizeAnswers(body.answers)
  const problem = validateAnswers(answers)
  if (problem) return NextResponse.json({ error: problem }, { status: 400 })

  const supabase = createServiceClient()
  const now = new Date().toISOString()

  // Réservation atomique : un questionnaire ne peut être envoyé qu'une fois
  const { data: row, error } = await supabase
    .from('questionnaires')
    .update({ status: 'submitted', answers, submitted_at: now, consent_at: now })
    .eq('token', params.token)
    .eq('status', 'sent')
    .gt('expires_at', now)
    .select('client_id')
    .maybeSingle()

  if (error || !row) {
    return NextResponse.json({ error: 'Lien invalide, expiré ou déjà utilisé.' }, { status: 400 })
  }

  const { data: client } = await supabase
    .from('clients')
    .select('id, user:users!user_id(name, last_name, email)')
    .eq('id', row.client_id)
    .maybeSingle()
  const u: any = Array.isArray(client?.user) ? client?.user[0] : client?.user
  const name = [u?.name, u?.last_name].filter(Boolean).join(' ') || 'Client'
  const adminUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/admin/clients?id=${row.client_id}`

  await notifyAdmins({
    type: 'questionnaire',
    title: `Questionnaire rempli : ${name}`,
    link: `/admin/clients?id=${row.client_id}`,
  })

  const mail = await sendMail({
    to: COACH_EMAIL,
    subject: `📋 Questionnaire rempli : ${name}`,
    html: questionnaireCoachHtml({ name, email: u?.email ?? '', answers, adminUrl }),
    replyTo: u?.email || undefined,
  })

  // Les réponses sont déjà enregistrées : un échec de mail ne doit pas bloquer le client.
  return NextResponse.json({ success: true, mailOk: mail.ok })
}
