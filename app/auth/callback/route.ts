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

  // Profil public.users : lu (et créé s'il manque) avec le service role
  const admin = createServiceClient()
  const { data: profile } = await admin
    .from('users').select('role').eq('id', user.id).maybeSingle()

  let role = profile?.role
  if (!profile) {
    const meta = (user.user_metadata ?? {}) as Record<string, string | undefined>
    const fullName = (meta.full_name ?? meta.name ?? '').trim()
    const [first, ...rest] = fullName.split(' ')
    const { error: insertError } = await admin.from('users').upsert(
      {
        id: user.id,
        email: user.email,
        name: meta.given_name ?? (first || null),
        last_name: meta.family_name ?? (rest.join(' ') || null),
        role: 'client',
      },
      { onConflict: 'id', ignoreDuplicates: true }
    )
    if (insertError) console.error('[auth/callback] création profil:', insertError.message)
    role = 'client'
  }

  const dest = role === 'admin' ? '/admin/dashboard' : next
  const res = NextResponse.redirect(`${origin}${dest}`)
  pending.forEach(({ name, value, options }) => res.cookies.set(name, value, options))
  return res
}
