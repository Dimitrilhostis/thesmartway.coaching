import type { SupabaseClient } from '@supabase/supabase-js'

export const CLIENT_FILES_BUCKET = 'client-files'
export const MAX_PDF_BYTES = 20 * 1024 * 1024

export interface ClientFile {
  id: string
  client_id: string
  name: string
  storage_path: string
  size_bytes: number | null
  created_at: string
}

export function formatSize(bytes?: number | null): string {
  if (!bytes) return ''
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
}

// Ouvre un PDF privé via une URL signée courte. La fenêtre est ouverte AVANT
// l'await pour ne pas être bloquée par les navigateurs mobiles.
export async function openClientFile(supabase: SupabaseClient, path: string): Promise<string | null> {
  const win = window.open('', '_blank')
  const { data, error } = await supabase.storage
    .from(CLIENT_FILES_BUCKET)
    .createSignedUrl(path, 120)
  if (error || !data?.signedUrl) {
    win?.close()
    return "Impossible d'ouvrir ce fichier."
  }
  if (win) win.location.href = data.signedUrl
  else window.location.href = data.signedUrl
  return null
}
