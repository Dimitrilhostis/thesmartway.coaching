// Pages client affichées SANS la barre latérale de l'espace (pleine page).
// - /boutique : a son propre layout (barre latérale pour les clients, ClientNav pour les visiteurs)
// - /compte, whiteboard d'une roadmap, timer : pages autonomes
export function isBareClientPath(pathname: string): boolean {
  return (
    pathname === '/boutique' || pathname.startsWith('/boutique/') ||
    pathname === '/compte' || pathname.startsWith('/compte/') ||
    /^\/roadmaps\/[^/]+\/?$/.test(pathname) ||
    /^\/outils\/timer\/?$/.test(pathname)
  )
}
