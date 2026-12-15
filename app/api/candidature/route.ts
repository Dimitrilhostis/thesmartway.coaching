import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { createServiceClient } from '@/lib/supabase/server'

const COACH_EMAIL = 'thesmartway.coaching@gmail.com'

// ─── LABEL MAPS ────────────────────────────────────────────────────────────────

const GOAL_LABELS: Record<string, string> = {
  confident:  'Confiance & Aura',
  healthy:    'Healthy & No stress',
  productive: 'Productivité & Clarté',
  global:     'Meilleur dans tout',
}

const LEVEL_LABELS: Record<string, string> = {
  '1': '1 - Non Sportif',
  '2': '2 - Sportif Débutant',
  '3': '3 - Sportif Loisir',
  '4': '4 - Sportif de Compétition',
  '5': '5 - Athlète',
}

// ─── ROUTE ─────────────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const {
      prénom,
      nom,
      age,
      sex,
      level,
      injuries,
      maladies,
      goal,
      email,
      number,
    } = body

    // ── Validation basique ────────────────────────────────────────────────────
    if (!nom?.trim()) {
      return NextResponse.json({ error: 'Nom requis.' }, { status: 400 })
    }
    if (!prénom?.trim()) {
      return NextResponse.json({ error: 'Prénom requis.' }, { status: 400 })
    }
    if (!email?.trim()) {
      return NextResponse.json({ error: 'Email requis.' }, { status: 400 })
    }

    const supabase = createServiceClient()

    // ── 1. INSERT dans la table candidatures ─────────────────────────────────
    // (pas besoin de créer un faux compte auth)
    const { error: insertError } = await supabase
      .from('candidatures')
      .insert({
        name:          prénom,
        last_name:     nom,
        email,
        phone:         number     ?? null,
        age:           age        ?? null,
        sex:           sex        ?? null,
        level:         level      ?? null,
        // pas de colonne "maladies" en base : on l'ajoute aux blessures
        injuries:      [injuries, maladies && `Maladies : ${maladies}`].filter(Boolean).join(' | ') || null,
        goal:          goal       ?? null,
        status: 'new',
      })

    if (insertError) {
      console.error('CANDIDATURE INSERT ERROR:', insertError)
      return NextResponse.json({ error: insertError.message }, { status: 400 })
    }

    // ── 2. EMAIL → COACH (toutes les infos) ──────────────────────────────────
    const goalLabel = GOAL_LABELS[goal] ?? goal ?? '—'

    const coachHtml = `
      <div style="font-family:sans-serif;max-width:600px;margin:auto;color:#1a1a1a">
        <h2 style="color:#2d6a4f">🏋️ Nouvelle candidature : ${prénom} ${nom}</h2>

        <table style="width:100%;border-collapse:collapse">

          <tr><td colspan="2" style="padding:8px 0;font-weight:bold;border-bottom:2px solid #eee;color:#2d6a4f">👤 Identité</td></tr>
          <tr><td style="padding:4px 8px;color:#555">Nom</td><td style="padding:4px 8px">${prénom} ${nom}</td></tr>
          <tr><td style="padding:4px 8px;color:#555">Email</td><td style="padding:4px 8px">${email}</td></tr>
          <tr><td style="padding:4px 8px;color:#555">Téléphone</td><td style="padding:4px 8px">${number || '—'}</td></tr>
          <tr><td style="padding:4px 8px;color:#555">Âge</td><td style="padding:4px 8px">${age || '—'}</td></tr>
          <tr><td style="padding:4px 8px;color:#555">Sexe</td><td style="padding:4px 8px">${sex || '—'}</td></tr>

          <tr><td colspan="2" style="padding:8px 0;font-weight:bold;border-bottom:2px solid #eee;color:#2d6a4f">🏃 Santé & sport</td></tr>
          <tr><td style="padding:4px 8px;color:#555">Niveau</td><td style="padding:4px 8px">${LEVEL_LABELS[level] ?? level ?? '—'}</td></tr>
          <tr><td style="padding:4px 8px;color:#555">Blessures</td><td style="padding:4px 8px">${injuries || '—'}</td></tr>
          <tr><td style="padding:4px 8px;color:#555">Maladies</td><td style="padding:4px 8px">${maladies || '—'}</td></tr>

          <tr><td colspan="2" style="padding:8px 0;font-weight:bold;border-bottom:2px solid #eee;color:#2d6a4f">🎯 Objectifs</td></tr>
          <tr><td style="padding:4px 8px;color:#555">Classement</td><td style="padding:4px 8px">${goalLabel}</td></tr>

        </table>
      </div>
    `

    // ── 3. EMAIL → CLIENT (mail de bienvenue motivant) ────────────────────────
    const firstName = prénom

    const clientHtml = `
      <div style="font-family:sans-serif;max-width:600px;margin:auto;background:#0d1117;color:#e8e8e8;border-radius:16px;padding:40px">

        <h1 style="font-size:28px;color:#7baf6e;margin-bottom:4px">Bienvenue, ${firstName}. 🔥</h1>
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

      </div>
    `

    // ── 4. ENVOI DES DEUX MAILS ───────────────────────────────────────────────
    const resendApiKey = process.env.RESEND_API_KEY
    if (!resendApiKey) {
      console.error('Missing RESEND_API_KEY')
    } else {
      try {
        const resend = new Resend(resendApiKey)
        await Promise.all([
          resend.emails.send({
            from: 'The Smart Way <coaching@thesmartway.fr>',
            to: COACH_EMAIL,
            subject: `🏋️ Nouvelle candidature : ${prénom} ${nom}`,
            html: coachHtml,
          }),
          resend.emails.send({
            from: 'The Smart Way <coaching@thesmartway.fr>',
            to: email,
            subject: `${firstName}, ta transformation commence maintenant 🔥`,
            html: clientHtml,
          }),
        ])
      } catch (err) {
        // On log l'erreur mail mais on ne bloque pas le succès
        // (les données sont déjà en base)
        console.error('EMAIL ERROR:', err)
      }
    }

    return NextResponse.json({ success: true })

  } catch (err) {
    console.error('GLOBAL API ERROR:', err)
    return NextResponse.json({ error: 'Erreur serveur globale' }, { status: 500 })
  }
}