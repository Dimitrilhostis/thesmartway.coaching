import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { clientIp, rateLimit } from '@/lib/rateLimit'
import { sendMail } from '@/lib/mail'
import { notifyAdmins } from '@/lib/adminNotify'
import { clientMailHtml, coachMailHtml, LEVEL_LABELS } from '@/lib/candidatureMail'

const COACH_EMAIL = 'thesmartway.coaching@gmail.com'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const str = (v: unknown, max = 500) => String(v ?? '').trim().slice(0, max)

// POST → crée le compte (confirmé), la fiche client "pending", la candidature,
// notifie l'admin et envoie les deux emails. Tout est fait côté serveur (service role) :
// plus de dépendance à la session navigateur ni aux RLS pendant l'inscription.
export async function POST(request: NextRequest) {
  if (!rateLimit(`register:${clientIp(request)}`, 5, 10 * 60_000)) {
    return NextResponse.json({ error: 'Trop de tentatives. Réessaie dans quelques minutes.' }, { status: 429 })
  }

  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 })

  const prenom = str(body.prénom, 80)
  const nom = str(body.nom, 80)
  const email = str(body.email, 254).toLowerCase()
  const phone = str(body.number, 30)
  const password = String(body.password ?? '')
  const age = str(body.age, 3)
  const sex = str(body.sex, 20)
  const level = str(body.level, 1)
  const injuries = str(body.injuries)
  const maladies = str(body.maladies)
  const goal = str(body.goal, 300)

  if (!prenom || !nom) return NextResponse.json({ error: 'Nom et prénom requis.' }, { status: 400 })
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: 'Email invalide.' }, { status: 400 })
  if (phone.replace(/\D/g, '').length < 8) return NextResponse.json({ error: 'Numéro de téléphone invalide.' }, { status: 400 })
  if (password.length < 6) return NextResponse.json({ error: 'Mot de passe : 6 caractères minimum.' }, { status: 400 })

  const supabase = createServiceClient()
  const exists = () =>
    NextResponse.json(
      { error: 'Un compte existe déjà avec cet email.', code: 'exists' },
      { status: 409 }
    )

  // 1. Doublon ?
  const pattern = email.replace(/[\\%_]/g, m => `\\${m}`)
  const { data: dup } = await supabase.from('users').select('id').ilike('email', pattern).limit(1)
  if (dup?.length) return exists()

  // 2. Compte Auth (email confirmé : le coach valide ensuite la candidature)
  const { data: created, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name: prenom, last_name: nom },
  })

  if (authError || !created.user) {
    const already = authError?.code === 'email_exists' || /already|registered|exists/i.test(authError?.message ?? '')
    if (already) return exists()
    console.error('[register] createUser:', authError?.message)
    return NextResponse.json({ error: authError?.message ?? 'Création du compte impossible.' }, { status: 400 })
  }

  const userId = created.user.id

  // 3. Profil users
  const { error: userError } = await supabase.from('users').upsert({
    id: userId, email, name: prenom, last_name: nom, role: 'client',
  })

  // 4. Fiche client (status 'pending' : le coach activera)
  const clientRow = {
    user_id: userId,
    phone,
    whatsapp_id: phone.replace(/\D/g, ''),
    goal,
    status: 'pending',
    notes_public: [
      sex      && `Sexe : ${sex}`,
      age      && `Âge : ${age}`,
      level    && `Niveau : ${LEVEL_LABELS[level] ?? level}`,
      injuries && `Blessures : ${injuries}`,
      maladies && `Maladies : ${maladies}`,
    ].filter(Boolean).join('\n'),
  }

  let clientId: string | null = null
  const ins = await supabase.from('clients').insert(clientRow).select('id').single()
  if (ins.data) {
    clientId = ins.data.id
  } else {
    // Une fiche a pu être créée par un trigger : on la complète
    const upd = await supabase.from('clients').update(clientRow).eq('user_id', userId).select('id').single()
    clientId = upd.data?.id ?? null
  }

  if (userError || !clientId) {
    console.error('[register] profil:', userError?.message, ins.error?.message)
    // On annule le compte pour que la personne puisse réessayer proprement
    await supabase.auth.admin.deleteUser(userId)
    return NextResponse.json({ error: "Création du profil impossible. Réessaie dans un instant." }, { status: 500 })
  }

  // 5. Table candidatures (non bloquant : la fiche client contient déjà tout)
  const { error: candError } = await supabase.from('candidatures').insert({
    name: prenom, last_name: nom, email, phone,
    age: age || null, sex: sex || null, level: level || null,
    injuries: [injuries, maladies && `Maladies : ${maladies}`].filter(Boolean).join(' | ') || null,
    goal: goal || null,
    status: 'new',
  })
  if (candError) console.error('[register] candidatures:', candError.message)

  // 6. Notification admin + emails
  await notifyAdmins({
    type: 'candidature',
    title: `Nouvelle candidature : ${prenom} ${nom}`,
    body: goal || null,
    link: `/admin/clients?id=${clientId}`,
  })

  const data = { prenom, nom, email, phone, age, sex, level, injuries, maladies, goal }
  const [coach, client] = await Promise.all([
    sendMail({
      to: COACH_EMAIL,
      subject: `🏋️ Nouvelle candidature : ${prenom} ${nom}`,
      html: coachMailHtml(data),
      replyTo: email,
    }),
    sendMail({
      to: email,
      subject: `${prenom}, ta transformation commence maintenant 🔥`,
      html: clientMailHtml(prenom),
    }),
  ])

  return NextResponse.json({ success: true, mail: { coach: coach.ok, client: client.ok } })
}
