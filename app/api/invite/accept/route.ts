import { NextResponse } from 'next/server'
import { notifyAdmins } from '@/lib/adminNotify'
import { clientIp, rateLimit } from '@/lib/rateLimit'
import { createServiceClient } from '@/lib/supabase/server'

const str = (value: unknown, max: number) => String(value ?? '').trim().slice(0, max)

export async function GET(request: Request) {
  if (!rateLimit(`invite-accept:get:${clientIp(request)}`, 30, 10 * 60_000)) {
    return NextResponse.json({ valid: false }, { status: 429 })
  }

  const token = str(new URL(request.url).searchParams.get('token'), 100)
  if (!token) return NextResponse.json({ valid: false })

  const { data: invitation, error } = await createServiceClient()
    .from('invitations')
    .select('email, used, expires_at')
    .eq('token', token)
    .maybeSingle()

  if (error || !invitation || invitation.used || new Date(invitation.expires_at) <= new Date()) {
    return NextResponse.json({ valid: false })
  }

  return NextResponse.json({ valid: true, email: invitation.email })
}

export async function POST(request: Request) {
  if (!rateLimit(`invite-accept:post:${clientIp(request)}`, 5, 10 * 60_000)) {
    return NextResponse.json({ error: 'Trop de tentatives. Réessaie dans quelques minutes.' }, { status: 429 })
  }

  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 })

  const token = str(body.token, 100)
  const prenom = str(body.prénom, 80)
  const nom = str(body.nom, 80)
  const phone = str(body.number, 30)
  const password = String(body.password ?? '')
  const goal = str(body.goal, 300)
  const notes = str(body.notes, 8000)

  if (!token) return NextResponse.json({ error: 'Lien invalide ou expiré.' }, { status: 400 })
  if (!prenom || !nom) return NextResponse.json({ error: 'Nom et prénom requis.' }, { status: 400 })
  if (phone.replace(/\D/g, '').length < 8) {
    return NextResponse.json({ error: 'Numéro de téléphone invalide.' }, { status: 400 })
  }
  if (password.length < 8) {
    return NextResponse.json({ error: 'Mot de passe : 8 caractères minimum.' }, { status: 400 })
  }

  const supabase = createServiceClient()
  const { data: invitation, error: reserveError } = await supabase
    .from('invitations')
    .update({ used: true, used_at: new Date().toISOString() })
    .eq('token', token)
    .eq('used', false)
    .gt('expires_at', new Date().toISOString())
    .select('email')
    .maybeSingle()

  if (reserveError || !invitation) {
    return NextResponse.json({ error: 'Lien invalide ou expiré.' }, { status: 400 })
  }

  const resetInvitation = async () => {
    const { error } = await supabase
      .from('invitations')
      .update({ used: false, used_at: null })
      .eq('token', token)
    if (error) console.error('[invite/accept] reset invitation:', error.message)
  }

  const { data: created, error: authError } = await supabase.auth.admin.createUser({
    email: invitation.email,
    password,
    email_confirm: true,
    user_metadata: { name: prenom, last_name: nom },
  })

  if (authError || !created.user) {
    await resetInvitation()
    return NextResponse.json(
      { error: authError?.message ?? 'Création du compte impossible.' },
      { status: 400 }
    )
  }

  const userId = created.user.id
  const { error: profileError } = await supabase.from('users').upsert({
    id: userId,
    email: invitation.email,
    name: prenom,
    last_name: nom,
    role: 'client',
  })

  let clientId: string | null = null
  if (!profileError) {
    const clientRow = {
      user_id: userId,
      phone,
      whatsapp_id: phone.replace(/\D/g, ''),
      goal,
      status: 'active',
      notes_public: notes,
    }

    const inserted = await supabase.from('clients').insert(clientRow).select('id').single()
    if (inserted.data) {
      clientId = inserted.data.id
    } else if (inserted.error?.code === '23505') {
      const updated = await supabase
        .from('clients')
        .update(clientRow)
        .eq('user_id', userId)
        .select('id')
        .single()
      clientId = updated.data?.id ?? null
      if (updated.error) console.error('[invite/accept] client update:', updated.error.message)
    } else if (inserted.error) {
      console.error('[invite/accept] client insert:', inserted.error.message)
    }
  }

  if (profileError || !clientId) {
    if (profileError) console.error('[invite/accept] profile upsert:', profileError.message)
    const { error: deleteError } = await supabase.auth.admin.deleteUser(userId)
    if (deleteError) console.error('[invite/accept] delete user:', deleteError.message)
    await resetInvitation()
    return NextResponse.json({ error: 'Création du profil impossible. Réessaie dans un instant.' }, { status: 500 })
  }

  await notifyAdmins({
    type: 'candidature',
    title: `Invitation acceptée : ${prenom} ${nom}`,
    link: `/admin/clients?id=${clientId}`,
  })

  return NextResponse.json({ success: true })
}
