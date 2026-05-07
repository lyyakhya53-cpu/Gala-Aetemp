import { supabase } from './supabase'

export async function sendTicketEmail(reservation) {
  try {
    const { error } = await supabase.functions.invoke('smart-endpoint', {
      body: reservation,
    })
    if (error) throw error
  } catch (err) {
    console.error('Email error:', err)
  }
}