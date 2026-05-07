import React from 'react'
import { Link, useLocation } from 'react-router-dom'

export default function Navbar() {
  const location = useLocation()

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 100,
      background: 'rgba(8,8,8,0.95)',
      borderBottom: '1px solid rgba(201,168,76,0.2)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 24px',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <Link to="/" style={{
          textDecoration: 'none',
          display: 'flex',
          flexDirection: 'column',
          lineHeight: 1,
        }}>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: '16px',
            fontWeight: '700',
            color: 'var(--gold)',
            letterSpacing: '3px',
          }}>
            AETEMP
          </span>
          <span style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '11px',
            color: 'rgba(250,250,250,0.4)',
            fontStyle: 'italic',
            letterSpacing: '1px',
          }}>
            Dîner Gala 2025/2026
          </span>
        </Link>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {location.pathname !== '/reservation' && (
            <Link to="/reservation" style={{ textDecoration: 'none' }}>
              <button className="btn-primary" style={{ padding: '10px 24px', fontSize: '11px' }}>
                <span style={{ position: 'relative', zIndex: 1 }}>Réserver</span>
              </button>
            </Link>
          )}
          <Link to="/admin" style={{
            textDecoration: 'none',
            fontFamily: 'var(--font-display)',
            fontSize: '10px',
            letterSpacing: '2px',
            color: 'rgba(250,250,250,0.3)',
            padding: '8px 12px',
            textTransform: 'uppercase',
            transition: 'color 0.3s',
          }}
          onMouseEnter={e => e.target.style.color = 'var(--gold)'}
          onMouseLeave={e => e.target.style.color = 'rgba(250,250,250,0.3)'}
          >
            Admin
          </Link>
        </div>
      </div>
    </nav>
  )
}
