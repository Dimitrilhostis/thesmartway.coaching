// app/api/webhook/stripe/route.ts
// Ajoute ce handler à ton webhook existant, ou crée-le s'il n'existe pas encore.
// Dans le dashboard Stripe → Webhooks → ajouter l'événement : checkout.session.completed

import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { MAIL_FROM } from '@/lib/mail'
import { notifyAdmins } from '@/lib/adminNotify'
import { esc } from '@/lib/html'

export async function POST(req: Request) {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!stripeSecretKey || !webhookSecret || !supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: 'Missing Stripe or Supabase configuration' }, { status: 500 })
  }

  const stripe = new Stripe(stripeSecretKey, { apiVersion: '2024-04-10' })
  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey)
  const body      = await req.text()
  const signature = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type !== 'checkout.session.completed') {
    return NextResponse.json({ received: true })
  }

  const session    = event.data.object as Stripe.Checkout.Session
  // Accepte les deux formats historiques de metadata.
  const userId     = session.metadata?.user_id ?? session.metadata?.userId ?? session.client_reference_id ?? undefined
  const productIds = (session.metadata?.product_ids ?? session.metadata?.productId ?? '').split(',').filter(Boolean)

  if (!userId || !productIds.length) {
    return NextResponse.json({ error: 'Missing metadata' }, { status: 400 })
  }

  // Stripe peut renvoyer le même événement : on ne crée pas les commandes deux fois
  const { data: already } = await supabaseAdmin
    .from('orders').select('id').eq('stripe_session_id', session.id).limit(1)
  if (already?.length) {
    return NextResponse.json({ received: true, duplicate: true })
  }

  // ── 1. Créer les orders ───────────────────────────────────
  const amountPerProduct = Math.round((session.amount_total ?? 0) / productIds.length)

  const { error: ordersError } = await supabaseAdmin.from('orders').upsert(
    productIds.map(productId => ({
      user_id:                userId,
      product_id:             productId,
      stripe_session_id:      session.id,
      stripe_payment_intent:  session.payment_intent as string ?? null,
      amount_cents:           amountPerProduct,
      status:                 'paid',
      paid_at:                new Date().toISOString(),
    })),
    { onConflict: 'stripe_session_id,product_id', ignoreDuplicates: true }
  )

  if (ordersError) {
    console.error('Orders insert error:', ordersError)
    return NextResponse.json({ error: ordersError.message }, { status: 500 })
  }

  try {
    // ── 2. Vider le panier ────────────────────────────────────
    const { error: cartError } = await supabaseAdmin
      .from('cart_items')
      .delete()
      .eq('user_id', userId)
      .in('product_id', productIds)
    if (cartError) throw cartError

    // ── 3. Récupérer les produits pour le mail ────────────────
    const { data: products, error: productsError } = await supabaseAdmin
      .from('products')
      .select('name, file_url')
      .in('id', productIds)
    if (productsError) throw productsError

    // ── 3b. Notifier l'admin ──────────────────────────────────
    await notifyAdmins({
      type: 'purchase',
      title: `Nouvel achat : ${(products ?? []).map(p => p.name).join(', ') || 'produit'}`,
      body: `${((session.amount_total ?? 0) / 100).toFixed(2).replace('.', ',')} € — ${session.customer_details?.email ?? session.customer_email ?? 'client'}`,
      link: '/admin/boutique',
    })

    // ── 4. Récupérer l'email de l'user ────────────────────────
    const { data: { user }, error: userError } = await supabaseAdmin.auth.admin.getUserById(userId)
    if (userError) throw userError
    const customerEmail = session.customer_email ?? user?.email

    if (customerEmail && products?.length) {
      const productList = products.map(p => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #eee">${esc(p.name)}</td>
        <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">
          ${p.file_url
            ? `<a href="${esc(p.file_url)}" style="color:#FF38B8;font-size:13px">Télécharger</a>`
            : '<span style="color:#999;font-size:13px">Disponible dans votre espace</span>'
          }
        </td>
      </tr>
      `).join('')

      const resendApiKey = process.env.RESEND_API_KEY
      if (resendApiKey) {
        const resend = new Resend(resendApiKey)
        const { error: emailError } = await resend.emails.send({
          from: MAIL_FROM,
          to: customerEmail,
          subject: `Votre achat est confirmé — The Smart Way`,
          html: `
            <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#1a1a1a">
              <h2 style="margin-bottom:4px">Merci pour votre achat</h2>
              <p style="color:#666;margin-top:0">Votre paiement a bien été reçu.</p>

              <table style="width:100%;border-collapse:collapse;margin:20px 0;font-size:14px">
                ${productList}
              </table>

              <div style="background:#f5f5f0;border-radius:12px;padding:16px;margin:20px 0">
                <p style="margin:0 0 8px;font-size:14px">Retrouvez tous vos achats dans votre espace personnel :</p>
                <a href="${process.env.NEXT_PUBLIC_SITE_URL}/espace"
                   style="display:inline-block;background:#1a1a1a;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-size:13px">
                  Accéder à mon espace
                </a>
              </div>

              <p style="color:#999;font-size:12px">
                Numéro de commande : ${session.id}
              </p>
            </div>
          `,
        })
        if (emailError) throw emailError
      } else {
        console.error('Missing RESEND_API_KEY')
      }
    }
  } catch (error) {
    console.error('Post-order processing error:', error)
  }

  return NextResponse.json({ received: true })
}