import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { notifyAdmins } from '@/lib/adminNotify'
import { COACH_WHATSAPP } from '@/lib/whatsapp'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { content, receiverId } = await request.json()
  const messageContent = String(content ?? '').trim().slice(0, 4000)

  if (!messageContent) {
    return NextResponse.json({ error: 'Message vide' }, { status: 400 })
  }
  if (typeof receiverId !== 'string' || !receiverId.trim()) {
    return NextResponse.json({ error: 'Destinataire invalide' }, { status: 400 })
  }

  // Récupérer le nom du client pour le préfixe WhatsApp
  const { data: profile } = await supabase
    .from('users')
    .select('name, last_name, role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    const { data: recipient } = await createServiceClient()
      .from('users')
      .select('role')
      .eq('id', receiverId)
      .maybeSingle()
    if (recipient?.role !== 'admin') {
      return NextResponse.json({ error: 'Destinataire invalide' }, { status: 403 })
    }
  }

  // Sauvegarder dans Supabase
  const { data: message, error } = await supabase
    .from('messages')
    .insert({
      sender_id: user.id,
      receiver_id: receiverId,
      content: messageContent,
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
      body: messageContent,
      link: '/admin/clients',
    })
  }

  // Construire le lien wa.me avec préfixe identifiant le client
  const clientName = profile?.name ?? 'Un client'
  const waText = `[Smart Way - ${clientName}]\n${messageContent}`
  const waUrl = `https://wa.me/${COACH_WHATSAPP}?text=${encodeURIComponent(waText)}`

  return NextResponse.json({ message, waUrl })
}