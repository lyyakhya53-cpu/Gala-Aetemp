import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

export async function getSeatStats() {
  const { data, error } = await supabase
    .from('reservations')
    .select('id')
    .neq('status', 'cancelled')
  if (error) throw error
  const booked = data?.length || 0
  return { total: 150, booked, remaining: 150 - booked }
}

export async function createReservation(formData) {
  const { data, error } = await supabase.rpc('create_reservation_atomic', {
    p_full_name: formData.fullName,
    p_email: formData.email,
    p_whatsapp: formData.whatsapp,
    p_ticket_type: formData.ticketType,
    p_payment_method: formData.paymentMethod,
    p_ticket_price: formData.price,
  })
  if (error) throw error
  return data
}

export async function getAllReservations() {
  const { data, error } = await supabase
    .from('reservations')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function updateReservationStatus(id, status) {
  const { error } = await supabase
    .from('reservations')
    .update({ status })
    .eq('id', id)
  if (error) throw error
}

export async function deleteReservation(id) {
  const { error } = await supabase
    .from('reservations')
    .update({ status: 'cancelled' })
    .eq('id', id)
  if (error) throw error
}

export function subscribeToSeatStats(callback) {
  return supabase
    .channel('reservation-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'reservations' }, callback)
    .subscribe()
}