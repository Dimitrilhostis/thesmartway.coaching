import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { clientIp, rateLimit } from '@/lib/rateLimit'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// POST { email } → { exists: boolean }
// Sert à l'écran d'entrée de /rejoindre : compte existant → connexion, sinon formulaire.
export async function POST(request: NextRequest) {
  if (!rateLimit(`check-email:${clientIp(request)}`, 30, 10 * 60_000)) {
    return NextResponse.json({ error: 'Trop de tentatives. Réessaie dans quelques minutes.' }, { status: 429 })
  }

  const body = await request.json().catch(() => null)
  const email = String(body?.email ?? '').trim().toLowerCase()
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json({ error: 'Email invalide.' }, { status: 400 })
  }

  // ilike pour retrouver les anciens comptes enregistrés avec des majuscules ;
  // "_" et "%" sont échappés pour ne pas servir de jokers.
  const pattern = email.replace(/[\\%_]/g, m => `\\${m}`)
  const { data, error } = await createServiceClient()
    .from('users')
    .select('id')
    .ilike('email', pattern)
    .limit(1)

  if (error) {
    console.error('[check-email]', error.message)
    return NextResponse.json({ error: 'Vérification impossible.' }, { status: 500 })
  }

  return NextResponse.json({ exists: (data?.length ?? 0) > 0 })
}
