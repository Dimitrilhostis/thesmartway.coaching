import { Mail, Phone, Target } from 'lucide-react'
import { whatsappUrl } from '@/lib/whatsapp'

const STATUS: Record<string, { label: string; cls: string }> = {
  active:   { label: 'Actif',       cls: 'text-accent' },
  pending:  { label: 'Candidature', cls: 'text-amber-400' },
  paused:   { label: 'En pause',    cls: 'text-dim' },
  inactive: { label: 'Inactif',     cls: 'text-dim' },
}

// Infos principales du client : nom, téléphone, objectif (poids / taille volontairement absents).
// Les "détails candidature" affichent ce qui a été renseigné, quelles que soient les lignes présentes.
export default function ClientInfoCard({ client }: { client: any }) {
  const u = client.user ?? {}
  const fullName = [u.name, u.last_name].filter(Boolean).join(' ') || '—'
  const phone: string | null = client.phone ?? null
  const wa = whatsappUrl(phone)
  const goals = String(client.goal ?? '').split(' · ').map((g: string) => g.trim()).filter(Boolean)
  const status = STATUS[client.status] ?? { label: client.status ?? '—', cls: 'text-dim' }

  // notes_public : une info par ligne ("Âge : 25") — l'objectif est déjà affiché au-dessus
  const details = String(client.notes_public ?? '')
    .split('\n').map((l: string) => l.trim())
    .filter((l: string) => l && !l.toLowerCase().startsWith('objectifs'))

  return (
    <div className="glass shadow-glass-sm p-4 md:p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <h1 className="font-display text-2xl tracking-wide text-cream">{fullName.toUpperCase()}</h1>
        <span className={`glass-pill text-xs px-3 py-1 ${status.cls}`}>{status.label}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
        <div className="flex items-center gap-2 min-w-0">
          <Phone size={14} className="text-accent shrink-0" />
          {phone ? (
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="text-cream hover:underline truncate">{phone}</a>
          ) : <span className="text-dim">Téléphone non renseigné</span>}
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer"
              className="text-xs text-accent hover:underline shrink-0">WhatsApp</a>
          )}
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <Mail size={14} className="text-accent shrink-0" />
          {u.email
            ? <a href={`mailto:${u.email}`} className="text-cream hover:underline truncate">{u.email}</a>
            : <span className="text-dim">Email non renseigné</span>}
        </div>
      </div>

      <div className="flex items-start gap-2 text-sm">
        <Target size={14} className="text-accent shrink-0 mt-1" />
        {goals.length ? (
          <div className="flex flex-wrap gap-1.5">
            {goals.map((g: string) => (
              <span key={g} className="glass-pill text-xs text-cream px-2.5 py-0.5">{g}</span>
            ))}
          </div>
        ) : <span className="text-dim">Objectif non renseigné</span>}
      </div>

      {details.length > 0 && (
        <details className="text-sm group">
          <summary className="cursor-pointer text-xs text-dim uppercase tracking-wider hover:text-cream transition-colors">
            Détails de la candidature
          </summary>
          <ul className="mt-2 flex flex-col gap-1 text-muted">
            {details.map((line: string, i: number) => <li key={i}>{line}</li>)}
          </ul>
        </details>
      )}
    </div>
  )
}
