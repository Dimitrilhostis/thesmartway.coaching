import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

// N'autorise que les chemins internes (évite les redirections ouvertes)
function safeNext(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return '/espace'
  }
  return next
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = safeNext(searchParams.get('next'))

  const fail = (reason: string) =>
    NextResponse.redirect(`${origin}/login?view=login&error=${reason}`)

  if (!code) return fail('auth')

  // Les cookies de session sont posés directement sur la réponse de redirection
  const pending: { name: string; value: string; options: CookieOptions }[] = []
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: list => list.forEach(c => pending.push(c)),
      },
    }
  )

  const { error } = await supabase.auth.exchangeCodeForSession(code)
  if (error) {
    console.error('[auth/callback] exchangeCodeForSession:', error.message)
    return fail('auth')
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return fail('session')

  // Profil public.users : lu avec le service role
  const admin = createServiceClient()
  const { data: profile } = await admin
    .from('users').select('role').eq('id', user.id).maybeSingle()

  const role = profile?.role

  // Aucun profil : Google vient de créer un compte pour un email inconnu.
  // On ne laisse personne entrer sans candidature → on supprime ce compte
  // « fantôme » et on envoie la personne remplir le formulaire de base.
  if (!profile) {
    const meta = (user.user_metadata ?? {}) as Record<string, string | undefined>
    const email = (user.email ?? '').trim().toLowerCase()
    const googleOnly =
      (user.identities?.length ?? 0) > 0 && user.identities!.every(i => i.provider === 'google')

    // Même email déjà inscrit sous un autre identifiant (liaison non faite par Supabase)
    const pattern = email.replace(/[\\%_]/g, m => `\\${m}`)
    const { data: sameEmail } = await admin
      .from('users').select('id').ilike('email', pattern).neq('id', user.id).limit(1)

    if (googleOnly) {
      const { error: delError } = await admin.auth.admin.deleteUser(user.id)
      if (delError) console.error('[auth/callback] suppression compte Google:', delError.message)
    }

    if (sameEmail?.length) return fail('link')
    if (!googleOnly) return fail('noprofile')

    const fullName = (meta.full_name ?? meta.name ?? '').trim()
    const [first, ...rest] = fullName.split(' ')
    const qs = new URLSearchParams({
      google: '1',
      email,
      prenom: meta.given_name ?? first ?? '',
      nom: meta.family_name ?? rest.join(' '),
    })
    return NextResponse.redirect(`${origin}/rejoindre?${qs.toString()}`)
  }

  const dest = role === 'admin' ? '/admin/dashboard' : next
  const res = NextResponse.redirect(`${origin}${dest}`)
  pending.forEach(({ name, value, options }) => res.cookies.set(name, value, options))
  return res
}
