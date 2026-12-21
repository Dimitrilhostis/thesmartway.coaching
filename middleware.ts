import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Filet de sécurité OAuth : si Supabase renvoie le ?code= sur "/" ou "/login"
  // (redirectTo non autorisé → repli sur Site URL), on le passe au callback
  // pour finaliser la session au lieu d'afficher la page d'accueil déconnecté.
  if (request.nextUrl.searchParams.has('code') && (path === '/' || path === '/login')) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/callback'
    return NextResponse.redirect(url)
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Une redirection doit conserver les cookies de session éventuellement
  // rafraîchis par getUser(), sinon la session est perdue au rechargement.
  function redirectTo(url: URL) {
    const res = NextResponse.redirect(url)
    supabaseResponse.cookies.getAll().forEach(c => res.cookies.set(c))
    return res
  }

  function loginUrl() {
    const url = new URL('/login', request.url)
    url.searchParams.set('view', 'login')
    return url
  }

  const { data: { user } } = await supabase.auth.getUser()

  // Routes protégées client
  if ((path.startsWith('/espace') || path.startsWith('/compte')) && !user) {
    return redirectTo(loginUrl())
  }

  // Visiteurs : tout est présenté sur la page d'accueil
  if (/^\/(boutique|outils|roadmaps)(\/|$)/.test(path) && !user) {
    return redirectTo(new URL('/', request.url))
  }

  // Redirection legacy
  if (path === '/dashboard') {
    return redirectTo(new URL('/admin/dashboard', request.url))
  }

  // Routes protégées admin — non connecté
  if ((path.startsWith('/clients') || path.startsWith('/admin')) && !user) {
    return redirectTo(loginUrl())
  }

  // Vérification rôle admin
  if (path.startsWith('/clients') || path.startsWith('/admin')) {
    const { data: profile } = await supabase
      .from('users').select('role').eq('id', user!.id).single()
    if (profile?.role !== 'admin') {
      return redirectTo(new URL('/espace', request.url))
    }
  }

  // Client connecté → pas d'accès à la page vitrine, direct /espace
  if (path === '/' && user) {
    const { data: profile } = await supabase
      .from('users').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') {
      return redirectTo(new URL('/espace', request.url))
    }
  }

  // Déjà connecté → quitter /login
  if (path === '/login' && user) {
    const { data: profile } = await supabase
      .from('users').select('role').eq('id', user.id).single()
    const dest = profile?.role === 'admin' ? '/admin/dashboard' : '/espace'
    return redirectTo(new URL(dest, request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp3)$).*)',
  ],
}
