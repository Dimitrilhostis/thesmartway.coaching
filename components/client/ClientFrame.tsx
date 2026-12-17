'use client'

import { usePathname } from 'next/navigation'
import ClientNav from '@/components/client/ClientNav'
import EspaceShell from '@/components/client/espace/EspaceShell'
import { isBareClientPath } from '@/lib/clientPaths'

// Choisit l'habillage selon l'URL réelle. Un layout serveur n'est pas recalculé
// quand on navigue entre ses pages : seule la lecture de l'URL côté client est fiable.
export default function ClientFrame({
  authed, displayName, unread, children,
}: { authed: boolean; displayName: string; unread: number; children: React.ReactNode }) {
  const pathname = usePathname() ?? ''

  if (isBareClientPath(pathname)) return <>{children}</>

  if (authed) {
    return (
      <EspaceShell displayName={displayName} unread={unread}>
        {children}
      </EspaceShell>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <ClientNav user={null} />
      <main className="flex-1">{children}</main>
    </div>
  )
}
