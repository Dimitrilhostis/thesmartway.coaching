import { Resend } from 'resend'

// Expéditeur : le domaine doit être vérifié dans Resend (Domains).
// Surchargeable via la variable d'env MAIL_FROM.
export const MAIL_FROM =
  process.env.MAIL_FROM || 'The Smart Way <coaching@thesmartway.fr>'

export interface MailResult {
  ok: boolean
  error?: string
}

// Resend ne lève PAS d'exception quand l'envoi est refusé : il renvoie { error }.
// On le vérifie ici, sinon les échecs (domaine non vérifié, clé invalide…) sont silencieux.
export async function sendMail(opts: {
  to: string | string[]
  subject: string
  html: string
  replyTo?: string
  from?: string
}): Promise<MailResult> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.error('[mail] RESEND_API_KEY manquante : aucun email envoyé.')
    return { ok: false, error: 'RESEND_API_KEY manquante' }
  }

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: opts.from ?? MAIL_FROM,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
      replyTo: opts.replyTo,
    })
    if (error) {
      console.error(`[mail] Resend a refusé l'envoi (${error.name}): ${error.message}`)
      return { ok: false, error: error.message }
    }
    return { ok: true }
  } catch (err) {
    console.error('[mail] Erreur réseau Resend :', err)
    return { ok: false, error: err instanceof Error ? err.message : 'Erreur inconnue' }
  }
}
