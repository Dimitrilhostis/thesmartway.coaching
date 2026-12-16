import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { notifyAdmins } from '@/lib/adminNotify'
import { COACH_WHATSAPP } from '@/lib/whatsapp'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { content, receiverId } = await request.json()

  if (!content?.trim()) {
    return NextResponse.json({ error: 'Message vide' }, { status: 400 })
  }

  // Récupérer le nom du client pour le préfixe WhatsApp
  const { data: profile } = await supabase
    .from('users')
    .select('name, last_name, role')
    .eq('id', user.id)
    .single()

  // Sauvegarder dans Supabase
  const { data: message, error } = await supabase
    .from('messages')
    .insert({
      sender_id: user.id,
      receiver_id: receiverId,
      content: content.trim(),
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: 'Erreur envoi' }, { status: 500 })
  }

  // Notifier l'admin quand c'est un client qui écrit
  if (profile?.role !== 'admin') {
    const who = [profile?.name, profile?.last_name].filter(Boolean).join(' ') || 'Un client'
    await notifyAdmins({
      type: 'message',
      title: `Nouveau message de ${who}`,
      body: content.trim(),
      link: '/admin/clients',
    })
  }

  // Construire le lien wa.me avec préfixe identifiant le client
  const clientName = profile?.name ?? 'Un client'
  const waText = `[Smart Way - ${clientName}]\n${content.trim()}`
  const waUrl = `https://wa.me/${COACH_WHATSAPP}?text=${encodeURIComponent(waText)}`

  return NextResponse.json({ message, waUrl })
}