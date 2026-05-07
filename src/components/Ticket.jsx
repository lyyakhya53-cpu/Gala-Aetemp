import React, { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'

export default function Ticket({ reservation, onDownload }) {
  const qrRef = useRef(null)
  const [qrDataUrl, setQrDataUrl] = useState('')

  const ticketTypeLabel = {
    standard: 'Ticket Standard',
    couple: 'Ticket Couple',
    table: 'Ticket Table',
  }[reservation.ticket_type] || reservation.ticket_type

  const paymentLabel = {
    cash: 'Paiement sur place',
    transfer: 'Virement bancaire',
  }[reservation.payment_method] || reservation.payment_method

  useEffect(() => {
    const qrData = JSON.stringify({
      id: reservation.ticket_id,
      name: reservation.full_name,
      table: reservation.table_number,
      seat: reservation.seat_number,
      event: 'Gala AETEMP 2025/2026',
    })

    QRCode.toDataURL(qrData, {
      width: 140,
      margin: 1,
      color: { dark: '#080808', light: '#F5E6B8' },
    }).then(setQrDataUrl)
  }, [reservation])

  const handlePrint = () => {
    const printWindow = window.open('', '_blank')
    const ticketHtml = document.getElementById('printable-ticket').outerHTML
    printWindow.document.write(`
      <!DOCTYPE html><html><head>
      <title>Ticket Gala AETEMP</title>
      <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,300;0,600;1,400&family=Montserrat:wght@300;400;500&display=swap" rel="stylesheet">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #080808; display: flex; justify-content: center; padding: 40px; }
      </style>
      </head><body>${ticketHtml}</body></html>
    `)
    printWindow.document.close()
    setTimeout(() => { printWindow.print(); printWindow.close() }, 800)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '28px' }}>
      {/* ── Printable Ticket ── */}
      <div id="printable-ticket" style={{
        width: '680px',
        maxWidth: '100%',
        background: 'linear-gradient(135deg, #0C0C0C 0%, #1A1410 50%, #0C0C0C 100%)',
        border: '1px solid rgba(201,168,76,0.5)',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: "'Montserrat', sans-serif",
        boxShadow: '0 20px 80px rgba(0,0,0,0.8), 0 0 60px rgba(201,168,76,0.1)',
      }}>
        {/* Corner ornaments */}
        <div style={cornerStyle('topleft')} />
        <div style={cornerStyle('topright')} />
        <div style={cornerStyle('bottomleft')} />
        <div style={cornerStyle('bottomright')} />

        {/* Top gold border */}
        <div style={{ height: '3px', background: 'linear-gradient(90deg, transparent, #C9A84C, #F5E6B8, #C9A84C, transparent)' }} />

        {/* Header section */}
        <div style={{
          padding: '28px 36px 20px',
          borderBottom: '1px solid rgba(201,168,76,0.2)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}>
          <div>
            <div style={{
              fontFamily: "'Cinzel', serif",
              fontSize: '9px',
              letterSpacing: '4px',
              color: 'rgba(201,168,76,0.7)',
              textTransform: 'uppercase',
              marginBottom: '8px',
            }}>
              Association AETEMP-FÈS
            </div>
            <div style={{
              fontFamily: "'Cinzel', serif",
              fontSize: '22px',
              fontWeight: '700',
              color: '#FAFAFA',
              letterSpacing: '3px',
              lineHeight: 1,
            }}>
              DÎNER
            </div>
            <div style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: '32px',
              fontStyle: 'italic',
              fontWeight: '300',
              color: '#C9A84C',
              lineHeight: 1,
              marginTop: '-4px',
            }}>
              Gala
            </div>
            <div style={{
              fontFamily: "'Cinzel', serif",
              fontSize: '11px',
              letterSpacing: '2px',
              color: 'rgba(250,250,250,0.5)',
              marginTop: '6px',
            }}>
              2025 / 2026
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{
              fontFamily: "'Cinzel', serif",
              fontSize: '9px',
              letterSpacing: '3px',
              color: 'rgba(201,168,76,0.6)',
              textTransform: 'uppercase',
              marginBottom: '4px',
            }}>
              N° Ticket
            </div>
            <div style={{
              fontFamily: "'Cinzel', serif",
              fontSize: '14px',
              color: '#C9A84C',
              letterSpacing: '2px',
              fontWeight: '600',
            }}>
              {reservation.ticket_id}
            </div>
          </div>
        </div>

        {/* Main body */}
        <div style={{ display: 'flex', padding: '24px 36px' }}>
          {/* Left info */}
          <div style={{ flex: 1 }}>
            <TicketField label="Nom Complet" value={reservation.full_name} large />
            <TicketField label="Type de Ticket" value={ticketTypeLabel} gold />
            <div style={{ display: 'flex', gap: '40px', marginTop: '4px' }}>
              <TicketField label="Table" value={`N° ${reservation.table_number}`} large />
              <TicketField label="Place" value={`N° ${reservation.seat_number}`} large />
            </div>
            <div style={{ display: 'flex', gap: '40px', marginTop: '4px' }}>
              <TicketField label="Montant" value={`${reservation.ticket_price} MAD`} />
              <TicketField label="Paiement" value={paymentLabel} />
            </div>
          </div>

          {/* Divider */}
          <div style={{
            width: '1px',
            background: 'repeating-linear-gradient(to bottom, rgba(201,168,76,0.3) 0, rgba(201,168,76,0.3) 6px, transparent 6px, transparent 12px)',
            margin: '0 28px',
          }} />

          {/* QR code */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            {qrDataUrl && (
              <img src={qrDataUrl} alt="QR Code" style={{
                width: '110px', height: '110px',
                border: '3px solid rgba(201,168,76,0.4)',
                padding: '4px',
                background: '#F5E6B8',
              }} />
            )}
            <div style={{
              fontFamily: "'Cinzel', serif",
              fontSize: '7px',
              letterSpacing: '2px',
              color: 'rgba(201,168,76,0.6)',
              textTransform: 'uppercase',
            }}>
              Scanner à l'entrée
            </div>
          </div>
        </div>

        {/* Event details banner */}
        <div style={{
          background: 'rgba(201,168,76,0.08)',
          borderTop: '1px solid rgba(201,168,76,0.2)',
          padding: '16px 36px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
        }}>
          <EventDetail icon="📅" label="Date" value="Vendredi 30 Mai 2026" />
          <EventDetail icon="🕕" label="Heure" value="18h00" />
          <EventDetail icon="📍" label="Lieu" value="Faculté de médecine Fès" />
        </div>

        {/* Theme strip */}
        <div style={{
          background: 'linear-gradient(90deg, rgba(201,168,76,0.12), rgba(201,168,76,0.04), rgba(201,168,76,0.12))',
          padding: '10px 36px',
          textAlign: 'center',
          borderTop: '1px solid rgba(201,168,76,0.15)',
        }}>
          <div style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic',
            fontSize: '13px',
            color: 'rgba(201,168,76,0.8)',
          }}>
            " Quand l'Excellence Rencontre l'Élégance "
          </div>
        </div>

        {/* Status badge */}
        <div style={{
          position: 'absolute',
          top: '20px',
          right: '170px',
        }}>
          <StatusBadge status={reservation.status} />
        </div>

        {/* Bottom gold border */}
        <div style={{ height: '3px', background: 'linear-gradient(90deg, transparent, #C9A84C, #F5E6B8, #C9A84C, transparent)' }} />
      </div>

      {/* ── Actions ── */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="btn-primary" onClick={handlePrint} style={{ position: 'relative', zIndex: 1 }}>
          <span style={{ position: 'relative', zIndex: 1 }}>🖨 Imprimer le Ticket</span>
        </button>
        <button className="btn-outline" onClick={() => window.location.href = '/'}>
          ← Retour à l'accueil
        </button>
      </div>

      {/* ── Payment info ── */}
      {reservation.payment_method === 'transfer' && (
        <div style={{
          background: 'var(--black-card)',
          border: '1px solid var(--border-gold)',
          padding: '24px 32px',
          width: '100%',
          maxWidth: '680px',
        }}>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: '11px',
            letterSpacing: '3px',
            color: 'var(--gold)',
            textTransform: 'uppercase',
            marginBottom: '16px',
          }}>
            Informations de Virement
          </div>
          <div style={{ color: 'var(--white-dim)', fontSize: '14px', lineHeight: 1.8 }}>
            <div>Banque : <strong style={{ color: 'var(--white)' }}>Banque Populaire du Maroc</strong></div>
            <div>RIB : <strong style={{ color: 'var(--gold)' }}>XXXX XXXX XXXX XXXX XXXX XXXX XX</strong></div>
            <div>Intitulé : <strong style={{ color: 'var(--white)' }}>AETEMP-FÈS Gala 2026</strong></div>
            <div style={{ marginTop: '12px', fontSize: '12px', color: 'rgba(250,250,250,0.4)', fontStyle: 'italic' }}>
              Référence de paiement : {reservation.ticket_id}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function TicketField({ label, value, large, gold }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      <div style={{
        fontFamily: "'Cinzel', serif",
        fontSize: '8px',
        letterSpacing: '2.5px',
        color: 'rgba(201,168,76,0.6)',
        textTransform: 'uppercase',
        marginBottom: '3px',
      }}>
        {label}
      </div>
      <div style={{
        fontFamily: large ? "'Cinzel', serif" : "'Montserrat', sans-serif",
        fontSize: large ? '16px' : '13px',
        fontWeight: large ? '600' : '400',
        color: gold ? '#C9A84C' : '#FAFAFA',
        letterSpacing: large ? '1px' : '0.5px',
      }}>
        {value}
      </div>
    </div>
  )
}

function EventDetail({ icon, label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <span style={{ fontSize: '14px' }}>{icon}</span>
      <div>
        <div style={{
          fontFamily: "'Cinzel', serif",
          fontSize: '7px',
          letterSpacing: '2px',
          color: 'rgba(201,168,76,0.6)',
          textTransform: 'uppercase',
        }}>
          {label}
        </div>
        <div style={{
          fontFamily: "'Montserrat', sans-serif",
          fontSize: '11px',
          color: '#FAFAFA',
          fontWeight: '500',
        }}>
          {value}
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status }) {
  const cfg = {
    pending: { color: '#f59e0b', label: 'En attente', bg: 'rgba(245,158,11,0.1)' },
    confirmed: { color: '#4ade80', label: 'Confirmé', bg: 'rgba(74,222,128,0.1)' },
    cancelled: { color: '#ef4444', label: 'Annulé', bg: 'rgba(239,68,68,0.1)' },
  }[status] || { color: '#888', label: status, bg: 'rgba(0,0,0,0.2)' }

  return (
    <div style={{
      background: cfg.bg,
      border: `1px solid ${cfg.color}`,
      color: cfg.color,
      padding: '4px 10px',
      fontFamily: "'Cinzel', serif",
      fontSize: '8px',
      letterSpacing: '2px',
      textTransform: 'uppercase',
    }}>
      {cfg.label}
    </div>
  )
}

function cornerStyle(pos) {
  const size = 24
  const base = {
    position: 'absolute',
    width: size,
    height: size,
    borderColor: 'rgba(201,168,76,0.5)',
    borderStyle: 'solid',
    pointerEvents: 'none',
  }
  const positions = {
    topleft: { top: 8, left: 8, borderWidth: '1px 0 0 1px' },
    topright: { top: 8, right: 8, borderWidth: '1px 1px 0 0' },
    bottomleft: { bottom: 8, left: 8, borderWidth: '0 0 1px 1px' },
    bottomright: { bottom: 8, right: 8, borderWidth: '0 1px 1px 0' },
  }
  return { ...base, ...positions[pos] }
}
