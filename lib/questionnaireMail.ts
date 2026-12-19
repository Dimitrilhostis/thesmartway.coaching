import { esc } from '@/lib/html'
import { SECTIONS, formatAnswer, type Answers } from '@/lib/questionnaire'

export function questionnaireInviteHtml(prenom: string, url: string, days: number): string {
  return `
    <div style="font-family:sans-serif;max-width:600px;margin:auto;background:#0d1117;color:#e8e8e8;border-radius:16px;padding:40px">
      <h1 style="font-size:26px;color:#7baf6e;margin-bottom:4px">${esc(prenom)}, ta candidature est retenue. 🔥</h1>
      <p style="color:#aaa;margin-top:0;font-size:14px">The Smart Way — Dernière étape avant de commencer.</p>
      <hr style="border:none;border-top:1px solid #222;margin:24px 0"/>
      <p style="font-size:16px;line-height:1.7">
        Pour construire ton programme sur-mesure, j'ai besoin d'en savoir un peu plus sur toi :
        ton quotidien, ton sommeil, tes objectifs, ce qui te freine.
        Compte 5 à 10 minutes. Plus tu es honnête, plus ton coaching sera juste.
      </p>
      <p style="text-align:center;margin:32px 0">
        <a href="${esc(url)}" style="background:#7baf6e;color:#0d1117;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:12px;display:inline-block">
          Remplir le questionnaire →
        </a>
      </p>
      <p style="font-size:13px;color:#777;line-height:1.6">
        Ce lien est personnel et valable ${days} jours. Tes réponses ne sont lisibles que par ton coach.<br/>
        Si le bouton ne fonctionne pas : <a href="${esc(url)}" style="color:#7baf6e">${esc(url)}</a>
      </p>
      <p style="font-size:14px;color:#777;margin-top:32px">— The Smart Way Coaching</p>
    </div>`
}

export function questionnaireCoachHtml(opts: {
  name: string
  email: string
  answers: Answers
  adminUrl: string
}): string {
  const rows = SECTIONS.map(section => {
    const body = section.questions
      .map(q => `
        <tr>
          <td style="padding:8px 8px 2px;color:#555;font-size:13px">${esc(q.label)}${q.optional ? ' <i>(facultatif)</i>' : ''}</td>
        </tr>
        <tr>
          <td style="padding:0 8px 10px;white-space:pre-wrap">${esc(formatAnswer(q, opts.answers[q.id]))}</td>
        </tr>`)
      .join('')
    return `
      <tr><td style="padding:12px 0 4px;font-weight:bold;border-bottom:2px solid #eee;color:#2d6a4f">${esc(section.title)}</td></tr>
      ${body}`
  }).join('')

  return `
    <div style="font-family:sans-serif;max-width:600px;margin:auto;color:#1a1a1a">
      <h2 style="color:#2d6a4f">📋 Questionnaire rempli : ${esc(opts.name)}</h2>
      <p style="color:#555;margin-top:0">${esc(opts.email)}</p>
      <table style="width:100%;border-collapse:collapse">${rows}</table>
      <p style="margin-top:24px">
        <a href="${esc(opts.adminUrl)}" style="color:#2d6a4f">Ouvrir la fiche client →</a>
      </p>
    </div>`
}
