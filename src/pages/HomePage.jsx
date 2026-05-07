import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import SeatCounter from '../components/SeatCounter'

export default function HomePage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--black)' }}>
      <Navbar />

      {/* ── Hero ── */}
      <section style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        padding: '100px 24px 60px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Background ornament */}
        <div style={{
          position: 'absolute',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '700px', height: '700px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(201,168,76,0.04) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '400px', height: '400px',
          borderRadius: '50%',
          border: '1px solid rgba(201,168,76,0.06)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '600px', height: '600px',
          borderRadius: '50%',
          border: '1px solid rgba(201,168,76,0.04)',
          pointerEvents: 'none',
        }} />

        {/* Content */}
        <div style={{ position: 'relative', zIndex: 2, animation: 'fadeInUp 1s ease forwards' }}>
          {/* Association tag */}
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: '10px',
            letterSpacing: '6px',
            color: 'var(--gold)',
            textTransform: 'uppercase',
            marginBottom: '32px',
            opacity: 0.8,
          }}>
            ✦ Association AETEMP-FÈS ✦
          </div>

          {/* Title */}
          <div style={{ marginBottom: '8px' }}>
            <h1 className="display-title" style={{ color: 'var(--white)', marginBottom: '4px' }}>
              DÎNER
            </h1>
            <h1 className="serif-title" style={{ fontSize: 'clamp(3rem, 8vw, 7rem)', lineHeight: 0.9, display: 'block' }}>
              Gala
            </h1>
          </div>

          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(14px, 2vw, 18px)',
            letterSpacing: '4px',
            color: 'rgba(250,250,250,0.5)',
            marginBottom: '40px',
          }}>
            AETEMP 2025 / 2026 · ÉDITION INÉDITE
          </div>

          <hr className="gold-line" style={{ maxWidth: '300px', margin: '0 auto 40px' }} />

          {/* Theme */}
          <div style={{
            fontFamily: 'var(--font-serif)',
            fontStyle: 'italic',
            fontSize: 'clamp(1rem, 2.5vw, 1.4rem)',
            color: 'rgba(250,250,250,0.6)',
            marginBottom: '60px',
            maxWidth: '600px',
          }}>
            " Quand l'Excellence Rencontre l'Élégance "
          </div>

          {/* Event info pills */}
          <div style={{
            display: 'flex',
            gap: '16px',
            justifyContent: 'center',
            flexWrap: 'wrap',
            marginBottom: '60px',
          }}>
            <InfoPill icon="📅" text="Vendredi 30 Mai 2026" />
            <InfoPill icon="🕕" text="18h00" />
            <InfoPill icon="📍" text="Faculté de médecine Fès" />
          </div>

          {/* CTA */}
          <Link to="/reservation" style={{ textDecoration: 'none' }}>
            <button className="btn-primary" style={{ padding: '18px 52px', fontSize: '14px' }}>
              <span style={{ position: 'relative', zIndex: 1 }}>Réserver Ma Place</span>
            </button>
          </Link>
        </div>
      </section>

      {/* ── Seat Counter ── */}
      <section style={{ padding: '0 24px 80px', maxWidth: '700px', margin: '0 auto' }}>
        <SeatCounter />
      </section>

      {/* ── Ticket Prices ── */}
      <section style={{ padding: '80px 24px', maxWidth: '1100px', margin: '0 auto' }}>
        <div className="section-tag" style={{ marginBottom: '48px' }}>
          Prix des Tickets
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '24px',
        }}>
          <TicketCard
            type="Standard"
            price="200"
            description="Une place individuelle pour vivre une soirée d'exception"
            features={['Une place assignée', 'Dîner complet', 'Accès à la soirée']}
          />
          <TicketCard
            type="Couple"
            price="350"
            description="Deux places côte à côte pour partager cette soirée inoubliable"
            features={['Deux places assignées', 'Dîner complet pour 2', 'Placement prioritaire']}
            featured
          />
          <TicketCard
            type="Table"
            price="150"
            description="Tarif spécial — contactez-nous pour les réservations de table"
            features={['Place à la table', 'Tarif préférentiel', 'Sur réservation']}
          />
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{
        borderTop: '1px solid var(--border-gold)',
        padding: '48px 24px',
        textAlign: 'center',
      }}>
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: '18px',
          color: 'var(--gold)',
          letterSpacing: '4px',
          marginBottom: '16px',
        }}>
          AETEMP-FÈS
        </div>
        <div style={{ color: 'rgba(250,250,250,0.4)', fontSize: '13px', marginBottom: '16px' }}>
          Réservation : +212 7 07 90 56 67 / +212 6 50 74 18 83
        </div>
        <div style={{ color: 'rgba(250,250,250,0.3)', fontSize: '12px' }}>
          @AETEM_FÈS · Instagram · Facebook
        </div>
      </footer>
    </div>
  )
}

function InfoPill({ icon, text }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      background: 'rgba(201,168,76,0.07)',
      border: '1px solid rgba(201,168,76,0.2)',
      padding: '10px 20px',
      fontFamily: 'var(--font-body)',
      fontSize: '13px',
      color: 'var(--white-dim)',
    }}>
      <span>{icon}</span>
      <span>{text}</span>
    </div>
  )
}

function TicketCard({ type, price, description, features, featured }) {
  return (
    <div className="glass-card" style={{
      padding: '36px 28px',
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
      outline: featured ? '1px solid var(--gold)' : 'none',
      outlineOffset: '4px',
      position: 'relative',
      animation: 'goldPulse 4s ease infinite',
    }}>
      {featured && (
        <div style={{
          position: 'absolute',
          top: '-12px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'var(--gold)',
          color: 'var(--black)',
          fontFamily: 'var(--font-display)',
          fontSize: '9px',
          letterSpacing: '3px',
          textTransform: 'uppercase',
          padding: '4px 16px',
          whiteSpace: 'nowrap',
        }}>
          Populaire
        </div>
      )}

      <div>
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: '11px',
          letterSpacing: '4px',
          color: 'var(--gold)',
          textTransform: 'uppercase',
          marginBottom: '8px',
        }}>
          {type}
        </div>
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: '2.8rem',
          fontWeight: '700',
          color: 'var(--white)',
          lineHeight: 1,
        }}>
          {price}
          <span style={{ fontSize: '1rem', color: 'rgba(250,250,250,0.4)', fontWeight: '400' }}> MAD</span>
        </div>
      </div>

      <div style={{
        fontFamily: 'var(--font-serif)',
        fontSize: '1rem',
        color: 'rgba(250,250,250,0.55)',
        fontStyle: 'italic',
        lineHeight: 1.5,
      }}>
        {description}
      </div>

      <div style={{ height: '1px', background: 'var(--border-gold)' }} />

      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {features.map(f => (
          <li key={f} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: 'rgba(250,250,250,0.7)',
            fontSize: '13px',
          }}>
            <span style={{ color: 'var(--gold)', fontSize: '10px' }}>✦</span>
            {f}
          </li>
        ))}
      </ul>

      <Link to="/reservation" style={{ textDecoration: 'none', marginTop: 'auto' }}>
        <button
          className={featured ? 'btn-primary' : 'btn-outline'}
          style={{ width: '100%', position: 'relative' }}
        >
          <span style={{ position: 'relative', zIndex: 1 }}>Choisir</span>
        </button>
      </Link>
    </div>
  )
}
