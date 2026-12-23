import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { notifyAdmins } from '@/lib/adminNotify'
import { esc } from '@/lib/html'
import { COACH_EMAIL } from '@/lib/coach'
import { clientIp, rateLimit } from '@/lib/rateLimit'

const CONTACT_TO_EMAIL = COACH_EMAIL
const CONTACT_FROM_EMAIL = 'The Smart Way <onboarding@resend.dev>'

export async function POST(request: NextRequest) {
  if (!rateLimit(`contact:${clientIp(request)}`, 3, 10 * 60_000)) {
    return NextResponse.json({ error: 'Trop de tentatives. Réessaie dans quelques minutes.' }, { status: 429 })
  }

  try {
    const body = await request.json()

    const firstName = String(body?.firstName || '').trim().slice(0, 80)
    const lastName = String(body?.lastName || '').trim().slice(0, 80)
    const email = String(body?.email || '').trim().slice(0, 254)
    const phone = String(body?.phone || '').trim().slice(0, 30)
    const subject = String(body?.subject || '').trim().slice(0, 120)
    const message = String(body?.message || '').trim().slice(0, 5000)

    if (!firstName || !lastName || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'Merci de remplir tous les champs obligatoires.' },
        { status: 400 }
      )
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Adresse e-mail invalide.' }, { status: 400 })
    }

    const html = `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a1a1a">
        <div style="background:#07110D;padding:24px 32px;border-radius:12px 12px 0 0">
          <h1 style="color:#F4F6F0;font-size:22px;margin:0;letter-spacing:2px">THE <span style="color:#B8F36B">SMART</span> WAY</h1>
          <p style="color:#AABBB0;margin:6px 0 0;font-size:14px">Nouveau message de contact</p>
        </div>

        <div style="background:#f9f9f9;padding:28px 32px;border-radius:0 0 12px 12px">
          <h2 style="font-size:18px;margin:0 0 20px;color:#07110D">
            ${esc(firstName)} ${esc(lastName)}
          </h2>

          <table style="width:100%;border-collapse:collapse;font-size:14px">
            <tr style="border-bottom:1px solid #e5e5e5">
              <td style="padding:10px 0;color:#666;width:40%">Email</td>
              <td style="padding:10px 0;font-weight:500">
                <a href="mailto:${esc(email)}" style="color:#123D2B">${esc(email)}</a>
              </td>
            </tr>
            <tr style="border-bottom:1px solid #e5e5e5">
              <td style="padding:10px 0;color:#666">Téléphone</td>
              <td style="padding:10px 0">${phone ? esc(phone) : '—'}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#666">Type de demande</td>
              <td style="padding:10px 0">${esc(subject)}</td>
            </tr>
          </table>

          <h3 style="font-size:14px;color:#123D2B;margin:24px 0 12px;text-transform:uppercase;letter-spacing:1px">
            Message
          </h3>

          <div style="font-size:14px;line-height:1.7;color:#333;background:#fff;padding:16px;border-radius:10px;border:1px solid #ececec;white-space:pre-wrap;">
            ${esc(message)}
          </div>
        </div>
      </div>
    `

    const resendApiKey = process.env.RESEND_API_KEY
    if (!resendApiKey) {
      console.error('Missing RESEND_API_KEY')
      return NextResponse.json(
        { error: "Le service d'envoi d'e-mails n'est pas configuré." },
        { status: 500 }
      )
    }
    const resend = new Resend(resendApiKey)

    const { error } = await resend.emails.send({
      from: CONTACT_FROM_EMAIL,
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject: `Contact — ${subject} — ${firstName} ${lastName}`.replace(/[\r\n]+/g, ' '),
      html,
    })

    if (error) {
      console.error('Resend error:', error)
      return NextResponse.json(
        { error: error.message || "Impossible d'envoyer le message." },
        { status: 500 }
      )
    }

    await notifyAdmins({
      type: 'message',
      title: `Message de contact : ${firstName} ${lastName}`,
      body: `${subject} — ${message}`,
      link: null,
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Contact API crash:', err)
    return NextResponse.json(
      { error: "Erreur serveur lors de l'envoi du message." },
      { status: 500 }
    )
  }
}