import React, { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Ticket from '../components/Ticket'
import { supabase } from '../lib/supabase'

export default function TicketPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [reservation, setReservation] = useState(location.state?.reservation || null)
  const [loading, setLoading] = useState(!reservation)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!reservation) {
      fetchReservation()
    }
  }, [id])

  const fetchReservation = async () => {
    try {
      const { data, error } = await supabase
        .from('reservations')
        .select('*')
        .eq('ticket_id', id)
        .single()

      if (error) throw error
      setReservation(data)
    } catch (err) {
      setError('Ticket introuvable.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--black)' }}>
      <Navbar />

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '100px 24px 80px' }}>
        {loading && (
          <div style={{ textAlign: 'center', color: 'var(--gold)', fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontStyle: 'italic' }}>
            Chargement de votre ticket...
          </div>
        )}

        {error && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#ef4444', fontFamily: 'var(--font-serif)', fontSize: '1.2rem', marginBottom: '24px' }}>
              {error}
            </div>
            <button className="btn-outline" onClick={() => navigate('/')}>
              Retour à l'accueil
            </button>
          </div>
        )}

        {reservation && (
          <>
            {/* Success header */}
            <div style={{ textAlign: 'center', marginBottom: '52px', animation: 'fadeInUp 0.8s ease' }}>
              <div style={{
                width: '64px', height: '64px',
                borderRadius: '50%',
                border: '2px solid var(--gold)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '28px',
                margin: '0 auto 24px',
                background: 'rgba(201,168,76,0.08)',
              }}>
                ✓
              </div>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: '10px',
                letterSpacing: '5px',
                color: 'var(--gold)',
                textTransform: 'uppercase',
                marginBottom: '12px',
              }}>
                ✦ Réservation Confirmée ✦
              </div>
              <h1 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.6rem, 4vw, 2.5rem)',
                fontWeight: '700',
                color: 'var(--white)',
                letterSpacing: '3px',
                marginBottom: '12px',
              }}>
                VOTRE TICKET EST PRÊT
              </h1>
              <p style={{
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                fontSize: '1.1rem',
                color: 'rgba(250,250,250,0.5)',
              }}>
                Présentez ce ticket à l'entrée du Gala
              </p>
            </div>

            {/* Ticket */}
            <div style={{ animation: 'fadeIn 0.8s ease 0.3s both' }}>
              <Ticket reservation={reservation} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
