import React, { useState, useEffect } from 'react'
import { getSeatStats, subscribeToSeatStats } from '../lib/supabase'

export default function SeatCounter() {
  const [stats, setStats] = useState({ total: 150, booked: 0, remaining: 150 })
  const [loading, setLoading] = useState(true)
  const [pulse, setPulse] = useState(false)

  const fetchStats = async () => {
    try {
      const data = await getSeatStats()
      setStats(data)
    } catch (e) {
      console.error('Seat stats error:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()

    // Subscribe to real-time changes
    const channel = subscribeToSeatStats(() => {
      fetchStats()
      setPulse(true)
      setTimeout(() => setPulse(false), 1000)
    })

    return () => {
      channel.unsubscribe?.()
    }
  }, [])

  const pct = Math.round((stats.booked / stats.total) * 100)

  return (
    <div style={{
      background: 'var(--black-card)',
      border: '1px solid var(--border-gold)',
      padding: '32px',
      textAlign: 'center',
      position: 'relative',
      overflow: 'hidden',
      animation: pulse ? 'goldPulse 1s ease' : 'none',
    }}>
      {/* Top accent line */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        height: '2px',
        background: 'linear-gradient(90deg, transparent, var(--gold), transparent)',
      }} />

      <div style={{
        fontFamily: 'var(--font-display)',
        fontSize: '11px',
        letterSpacing: '4px',
        color: 'var(--gold)',
        textTransform: 'uppercase',
        marginBottom: '24px',
      }}>
        ✦ Disponibilité des Places ✦
      </div>

      {loading ? (
        <div style={{ color: 'var(--gold)', fontFamily: 'var(--font-serif)', fontSize: '1.2rem' }}>
          Chargement...
        </div>
      ) : (
        <>
          {/* Main counter display */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '48px', marginBottom: '28px', flexWrap: 'wrap' }}>
            <CountStat label="Total" value={stats.total} color="var(--white-dim)" />
            <CountStat label="Réservées" value={stats.booked} color="var(--gold)" large />
            <CountStat label="Disponibles" value={stats.remaining} color={stats.remaining < 20 ? '#ef4444' : '#4ade80'} />
          </div>

          {/* Progress bar */}
          <div style={{
            background: 'rgba(255,255,255,0.06)',
            height: '6px',
            borderRadius: '3px',
            overflow: 'hidden',
            marginBottom: '16px',
          }}>
            <div style={{
              height: '100%',
              width: `${pct}%`,
              background: 'linear-gradient(90deg, var(--gold-dark), var(--gold), var(--gold-light))',
              transition: 'width 0.8s ease',
              borderRadius: '3px',
            }} />
          </div>

          <div style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1rem',
            color: 'var(--white-dim)',
            fontStyle: 'italic',
          }}>
            {stats.remaining === 0 ? (
              <span style={{ color: '#ef4444', fontWeight: 600 }}>⚠ Événement complet</span>
            ) : stats.remaining <= 20 ? (
              <span style={{ color: '#f59e0b' }}>⚠ Seulement {stats.remaining} places restantes !</span>
            ) : (
              <span>{stats.booked} places réservées · {stats.remaining} restantes</span>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function CountStat({ label, value, color, large }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{
        fontFamily: 'var(--font-display)',
        fontSize: large ? '3.5rem' : '2.5rem',
        fontWeight: '700',
        color,
        lineHeight: 1,
        transition: 'all 0.5s ease',
      }}>
        {value}
      </div>
      <div style={{
        fontFamily: 'var(--font-body)',
        fontSize: '10px',
        letterSpacing: '3px',
        textTransform: 'uppercase',
        color: 'rgba(250,250,250,0.4)',
        marginTop: '6px',
      }}>
        {label}
      </div>
    </div>
  )
}
