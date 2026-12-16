'use client'

import { useRef, useState } from 'react'
import { FileText, MessageCircle, Trash2, Upload } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { whatsappUrl } from '@/lib/whatsapp'
import {
  CLIENT_FILES_BUCKET, MAX_PDF_BYTES, formatSize, openClientFile, type ClientFile,
} from '@/lib/clientFiles'

interface Props {
  clientId: string
  clientName: string
  phone: string | null
  currentUserId: string
  initialFiles: ClientFile[]
}

// Relation admin ↔ client : partage de PDF + lien vers la discussion WhatsApp.
export default function ClientFilesPanel({ clientId, clientName, phone, currentUserId, initialFiles }: Props) {
  const supabase = createClient()
  const inputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<ClientFile[]>(initialFiles)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const wa = whatsappUrl(phone, `Bonjour ${clientName.split(' ')[0]} !`)

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Seuls les fichiers PDF sont acceptés pour le moment.'); return
    }
    if (file.size > MAX_PDF_BYTES) {
      setError('Fichier trop lourd (20 Mo maximum).'); return
    }

    setUploading(true)
    // Dossier = id du client : c'est ce qui autorise le client à lire ses propres fichiers
    const path = `${clientId}/${crypto.randomUUID()}.pdf`

    const { error: upError } = await supabase.storage
      .from(CLIENT_FILES_BUCKET)
      .upload(path, file, { contentType: 'application/pdf', upsert: false })
    if (upError) {
      setError(`Envoi impossible : ${upError.message}`); setUploading(false); return
    }

    const { data: row, error: dbError } = await supabase
      .from('client_files')
      .insert({
        client_id: clientId,
        name: file.name,
        storage_path: path,
        size_bytes: file.size,
        uploaded_by: currentUserId,
      })
      .select()
      .single()

    if (dbError || !row) {
      await supabase.storage.from(CLIENT_FILES_BUCKET).remove([path])
      setError(`Enregistrement impossible : ${dbError?.message ?? 'erreur inconnue'}`)
      setUploading(false)
      return
    }

    setFiles(prev => [row as ClientFile, ...prev])
    setUploading(false)
  }

  async function handleDelete(f: ClientFile) {
    if (!window.confirm(`Supprimer « ${f.name} » ? Le client ne pourra plus l'ouvrir.`)) return
    setError('')
    const { error: dbError } = await supabase.from('client_files').delete().eq('id', f.id)
    if (dbError) { setError(`Suppression impossible : ${dbError.message}`); return }
    await supabase.storage.from(CLIENT_FILES_BUCKET).remove([f.storage_path])
    setFiles(prev => prev.filter(x => x.id !== f.id))
  }

  async function handleOpen(f: ClientFile) {
    const err = await openClientFile(supabase, f.storage_path)
    if (err) setError(err)
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      {/* WhatsApp */}
      <section className="glass shadow-glass-sm p-4 flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="font-display text-xl tracking-wide text-cream">DISCUSSION</h2>
          <p className="text-xs text-muted mt-0.5">
            {wa ? `Écrire à ${clientName.split(' ')[0]} sur WhatsApp.` : 'Aucun numéro valide pour ce client.'}
          </p>
        </div>
        {wa ? (
          <a href={wa} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent/15 text-cream border border-border hover:bg-accent/25 transition text-sm">
            <MessageCircle size={15} /> Ouvrir WhatsApp
          </a>
        ) : null}
      </section>

      {/* Fichiers */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl tracking-wide text-cream">FICHIERS PARTAGÉS</h2>
          <button onClick={() => inputRef.current?.click()} disabled={uploading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent/15 text-cream border border-border hover:bg-accent/25 transition text-sm disabled:opacity-50">
            <Upload size={14} /> {uploading ? 'Envoi…' : 'Ajouter un PDF'}
          </button>
          <input ref={inputRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={handleUpload} />
        </div>

        {error && (
          <div className="glass-light px-4 py-2.5 text-sm text-danger border border-danger/20 rounded-xl">{error}</div>
        )}

        {files.length === 0 ? (
          <p className="text-sm text-muted glass shadow-glass-sm p-4">
            Aucun fichier partagé avec {clientName.split(' ')[0]} pour l&apos;instant.
          </p>
        ) : (
          <ul className="glass shadow-glass overflow-hidden">
            {files.map(f => (
              <li key={f.id} className="flex items-center gap-3 px-4 py-3 border-b border-border last:border-0">
                <FileText size={16} className="text-accent shrink-0" />
                <button onClick={() => handleOpen(f)} className="min-w-0 flex-1 text-left">
                  <p className="text-sm text-cream truncate hover:underline">{f.name}</p>
                  <p className="text-xs text-dim">
                    {new Date(f.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    {f.size_bytes ? ` · ${formatSize(f.size_bytes)}` : ''}
                  </p>
                </button>
                <button onClick={() => handleDelete(f)} aria-label={`Supprimer ${f.name}`}
                  className="p-2 text-dim hover:text-danger transition-colors">
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
