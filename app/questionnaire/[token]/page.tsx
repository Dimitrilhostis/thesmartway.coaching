import type { Metadata } from 'next'
import { createServiceClient } from '@/lib/supabase/server'
import QuestionnaireForm from '@/components/questionnaire/QuestionnaireForm'
import { sanitizeAnswers } from '@/lib/questionnaire'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Questionnaire — The Smart Way',
  robots: { index: false, follow: false },
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center px-4 py-10 bg-[#07140f] text-cream">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl tracking-widest text-cream text-glow">
            THE <span className="text-accent">SMART</span> WAY
          </h1>
        </div>
        {children}
      </div>
    </main>
  )
}

function Message({ title, text }: { title: string; text: string }) {
  return (
    <Shell>
      <div className="glass shadow-glass p-7 text-center flex flex-col gap-3">
        <h2 className="font-display text-2xl tracking-wide text-cream">{title}</h2>
        <p className="text-sm text-muted leading-relaxed">{text}</p>
      </div>
    </Shell>
  )
}

export default async function QuestionnairePage({ params }: { params: { token: string } }) {
  const { data: q } = await createServiceClient()
    .from('questionnaires')
    .select('status, answers, expires_at, client:clients!client_id(user:users!user_id(name))')
    .eq('token', params.token)
    .maybeSingle()

  if (!q) {
    return <Message title="LIEN INVALIDE" text="Ce lien n’existe pas. Vérifie que tu l’as copié en entier, ou contacte ton coach." />
  }
  if (q.status === 'submitted') {
    return <Message title="DÉJÀ ENVOYÉ ✓" text="Tes réponses ont bien été transmises à ton coach. Il te recontacte très vite." />
  }
  if (new Date(q.expires_at) <= new Date()) {
    return <Message title="LIEN EXPIRÉ" text="Ce lien n’est plus valable. Demande à ton coach de t’en renvoyer un nouveau." />
  }

  const client: any = Array.isArray(q.client) ? q.client[0] : q.client
  const user: any = Array.isArray(client?.user) ? client.user[0] : client?.user

  return (
    <Shell>
      <QuestionnaireForm
        token={params.token}
        firstName={user?.name ?? ''}
        initialAnswers={sanitizeAnswers(q.answers)}
      />
    </Shell>
  )
}
