'use client'

import { useState } from 'react'
import { FileText, MessageCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { COACH_WHATSAPP } from '@/lib/whatsapp'
import { formatSize, openClientFile, type ClientFile } from '@/lib/clientFiles'

// Documents partagés par le coach + lien vers la discussion WhatsApp.
export default function CoachDocuments({ files }: { files: ClientFile[] }) {
  const supabase = createClient()
  const [error, setError] = useState('')

  async function open(f: ClientFile) {
    setError('')
    const err = await openClientFile(supabase, f.storage_path)
    if (err) setError(err)
  }

  return (
    <div className="flex flex-col gap-3">
      <a href={`https://wa.me/${COACH_WHATSAPP}`} target="_blank" rel="noopener noreferrer"
        className="glass shadow-glass-sm p-4 flex items-center gap-3 hover:border-accent/30 transition-all">
        <MessageCircle size={18} className="text-accent shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-medium text-cream">Discuter avec ton coach</p>
          <p className="text-xs text-muted">Ouvre la conversation WhatsApp.</p>
        </div>
      </a>

      {error && <p className="text-xs text-danger">{error}</p>}

      {files.length === 0 ? (
        <p className="text-sm text-muted glass shadow-glass-sm p-4">
          Ton coach n&apos;a pas encore partagé de document.
        </p>
      ) : (
        <ul className="glass shadow-glass overflow-hidden">
          {files.map(f => (
            <li key={f.id} className="border-b border-border last:border-0">
              <button onClick={() => open(f)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/5 transition-colors">
                <FileText size={16} className="text-accent shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-cream truncate">{f.name}</span>
                  <span className="block text-xs text-dim">
                    {new Date(f.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    {f.size_bytes ? ` · ${formatSize(f.size_bytes)}` : ''}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
