import { esc } from '@/lib/html'

export const LEVEL_LABELS: Record<string, string> = {
  '1': '1 - Non Sportif',
  '2': '2 - Sportif Débutant',
  '3': '3 - Sportif Loisir',
  '4': '4 - Sportif de Compétition',
  '5': '5 - Athlète',
}

export interface CandidatureData {
  prenom: string
  nom: string
  email: string
  phone: string
  age: string
  sex: string
  level: string
  injuries: string
  maladies: string
  goal: string
}

export function coachMailHtml(c: CandidatureData): string {
  const row = (label: string, value: string) =>
    `<tr><td style="padding:4px 8px;color:#555">${label}</td><td style="padding:4px 8px">${esc(value) || '—'}</td></tr>`
  const section = (title: string) =>
    `<tr><td colspan="2" style="padding:8px 0;font-weight:bold;border-bottom:2px solid #eee;color:#2d6a4f">${title}</td></tr>`

  return `
    <div style="font-family:sans-serif;max-width:600px;margin:auto;color:#1a1a1a">
      <h2 style="color:#2d6a4f">🏋️ Nouvelle candidature : ${esc(c.prenom)} ${esc(c.nom)}</h2>
      <table style="width:100%;border-collapse:collapse">
        ${section('👤 Identité')}
        ${row('Nom', `${c.prenom} ${c.nom}`)}
        ${row('Email', c.email)}
        ${row('Téléphone', c.phone)}
        ${row('Âge', c.age)}
        ${row('Sexe', c.sex)}
        ${section('🏃 Santé & sport')}
        ${row('Niveau', LEVEL_LABELS[c.level] ?? c.level)}
        ${row('Blessures', c.injuries)}
        ${row('Maladies', c.maladies)}
        ${section('🎯 Objectifs')}
        ${row('Classement', c.goal)}
      </table>
    </div>`
}

export function clientMailHtml(prenom: string): string {
  return `
    <div style="font-family:sans-serif;max-width:600px;margin:auto;background:#0d1117;color:#e8e8e8;border-radius:16px;padding:40px">
      <h1 style="font-size:28px;color:#7baf6e;margin-bottom:4px">Bienvenue, ${esc(prenom)}. 🔥</h1>
      <p style="color:#aaa;margin-top:0;font-size:14px">The Smart Way — Ta transformation commence maintenant.</p>
      <hr style="border:none;border-top:1px solid #222;margin:24px 0"/>
      <p style="font-size:16px;line-height:1.7">
        Tes informations ont bien été transmises. Tu fais maintenant partie d'une communauté d'élite —
        des hommes et des femmes qui ont décidé de reprendre le contrôle sur leur corps, leur énergie et leur vie.
      </p>
      <p style="font-size:16px;line-height:1.7">
        Ce n'est pas un coaching basique. C'est une méthode construite pour toi, autour de toi,
        avec un seul objectif : faire de toi la meilleure version de toi-même — physiquement, mentalement, durablement.
      </p>
      <p style="font-size:16px;line-height:1.7">
        Tu as pris la décision que la plupart n'osent jamais prendre. Cette décision, elle change tout.
      </p>
      <div style="background:#111;border-left:4px solid #7baf6e;padding:16px 20px;border-radius:8px;margin:24px 0">
        <p style="margin:0;font-size:15px;color:#ccc;line-height:1.6">
          <strong style="color:#7baf6e">La prochaine étape :</strong><br/>
          Je vais analyser tes réponses et te contacter personnellement pour construire ensemble
          ton programme sur-mesure. Garde ton téléphone près de toi. 💬
        </p>
      </div>
      <p style="font-size:14px;color:#777;margin-top:32px">
        — The Smart Way Coaching<br/>
        <a href="mailto:thesmartway.coaching@gmail.com" style="color:#7baf6e">thesmartway.coaching@gmail.com</a>
      </p>
    </div>`
}
