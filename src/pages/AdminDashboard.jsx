import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { supabase, getAllReservations, updateReservationStatus, deleteReservation } from '../lib/supabase'

const STATUS_LABELS = {
  pending: { label: 'En attente', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  confirmed: { label: 'Confirmé', color: '#4ade80', bg: 'rgba(74,222,128,0.1)' },
  cancelled: { label: 'Annulé', color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
}

const TICKET_LABELS = { standard: 'Standard', couple: 'Couple', table: 'Table' }

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')
  const [search, setSearch] = useState('')
  const [stats, setStats] = useState({ total: 0, pending: 0, confirmed: 0, revenue: 0 })

  useEffect(() => {
    checkAuth()
    loadData()
  }, [])

  const checkAuth = async () => {
    const { data } = await supabase.auth.getSession()
    if (!data.session) navigate('/admin')
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const data = await getAllReservations()
      setReservations(data)
      // Calculate stats
      const active = data.filter(r => r.status !== 'cancelled')
      setStats({
        total: active.length,
        pending: data.filter(r => r.status === 'pending').length,
        confirmed: data.filter(r => r.status === 'confirmed').length,
        revenue: data.filter(r => r.status === 'confirmed').reduce((sum, r) => sum + r.ticket_price, 0),
      })
    } catch (err) {
      toast.error('Erreur de chargement')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (id, status) => {
    try {
      await updateReservationStatus(id, status)
      toast.success('Statut mis à jour')
      loadData()
    } catch {
      toast.error('Erreur de mise à jour')
    }
  }

  const handleCancel = async (id) => {
    if (!window.confirm('Annuler cette réservation et libérer la place ?')) return
    try {
      await deleteReservation(id)
      toast.success('Réservation annulée')
      loadData()
    } catch {
      toast.error('Erreur')
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/admin')
  }

  const exportCSV = () => {
    const headers = ['ID Ticket', 'Nom', 'Email', 'WhatsApp', 'Type', 'Montant', 'Table', 'Siège', 'Paiement', 'Statut', 'Date']
    const rows = filtered.map(r => [
      r.ticket_id, r.full_name, r.email, r.whatsapp,
      TICKET_LABELS[r.ticket_type], r.ticket_price + ' MAD',
      r.table_number, r.seat_number,
      r.payment_method === 'cash' ? 'Espèces' : 'Virement',
      STATUS_LABELS[r.status]?.label,
      new Date(r.created_at).toLocaleDateString('fr-FR'),
    ])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url
    a.download = `gala-reservations-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Export CSV téléchargé')
  }

  const filtered = reservations.filter(r => {
    const matchStatus = filterStatus === 'all' || r.status === filterStatus
    const matchSearch = !search || [r.full_name, r.email, r.ticket_id, r.whatsapp]
      .some(v => v?.toLowerCase().includes(search.toLowerCase()))
    return matchStatus && matchSearch
  })

  return (
    <div style={{ minHeight: '100vh', background: 'var(--black)' }}>
      {/* Top bar */}
      <div style={{
        background: 'var(--black-card)',
        borderBottom: '1px solid var(--border-gold)',
        padding: '0 24px',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: '16px',
            color: 'var(--gold)',
            letterSpacing: '3px',
          }}>
            AETEMP
          </span>
          <span style={{
            fontFamily: 'var(--font-body)',
            fontSize: '11px',
            color: 'rgba(250,250,250,0.3)',
            marginLeft: '12px',
            letterSpacing: '1px',
          }}>
            Dashboard Admin
          </span>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button className="btn-outline" onClick={exportCSV} style={{ padding: '8px 20px', fontSize: '11px' }}>
            ↓ Export CSV
          </button>
          <button className="btn-outline" onClick={handleLogout} style={{ padding: '8px 20px', fontSize: '11px', borderColor: 'rgba(239,68,68,0.4)', color: '#ef4444' }}>
            Déconnexion
          </button>
        </div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 24px' }}>
        {/* Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '40px',
        }}>
          <StatCard label="Total Réservations" value={stats.total} sub={`/ 150 places`} color="var(--gold)" />
          <StatCard label="En attente" value={stats.pending} color="#f59e0b" />
          <StatCard label="Confirmées" value={stats.confirmed} color="#4ade80" />
          <StatCard label="Revenus Confirmés" value={`${stats.revenue.toLocaleString()} MAD`} color="var(--gold-light)" />
        </div>

        {/* Filters */}
        <div style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '24px',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}>
          <input
            type="text"
            className="form-input"
            placeholder="Rechercher par nom, email, ticket..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: '240px', maxWidth: '400px' }}
          />
          <div style={{ display: 'flex', gap: '8px' }}>
            {['all', 'pending', 'confirmed', 'cancelled'].map(s => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                style={{
                  padding: '10px 20px',
                  border: `1px solid ${filterStatus === s ? 'var(--gold)' : 'var(--border-gold)'}`,
                  background: filterStatus === s ? 'rgba(201,168,76,0.1)' : 'transparent',
                  color: filterStatus === s ? 'var(--gold)' : 'rgba(250,250,250,0.4)',
                  fontFamily: 'var(--font-display)',
                  fontSize: '10px',
                  letterSpacing: '1.5px',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {s === 'all' ? 'Tous' : STATUS_LABELS[s]?.label}
              </button>
            ))}
          </div>
        </div>

        {/* Count */}
        <div style={{
          fontFamily: 'var(--font-body)',
          fontSize: '12px',
          color: 'rgba(250,250,250,0.4)',
          marginBottom: '16px',
        }}>
          {filtered.length} résultat{filtered.length !== 1 ? 's' : ''}
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px', color: 'var(--gold)', fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.2rem' }}>
            Chargement...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px', color: 'rgba(250,250,250,0.3)' }}>
            Aucune réservation trouvée
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-gold)' }}>
                  {['Ticket ID', 'Nom', 'Email', 'WhatsApp', 'Type', 'Table', 'Siège', 'Montant', 'Paiement', 'Statut', 'Actions'].map(h => (
                    <th key={h} style={{
                      padding: '12px 16px',
                      fontFamily: 'var(--font-display)',
                      fontSize: '9px',
                      letterSpacing: '2px',
                      textTransform: 'uppercase',
                      color: 'var(--gold)',
                      textAlign: 'left',
                      whiteSpace: 'nowrap',
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr
                    key={r.id}
                    style={{
                      borderBottom: '1px solid rgba(201,168,76,0.07)',
                      background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                      transition: 'background 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(201,168,76,0.04)'}
                    onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'}
                  >
                    <td style={td()}>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: '11px', color: 'var(--gold)', letterSpacing: '1px' }}>
                        {r.ticket_id}
                      </span>
                    </td>
                    <td style={td()}>{r.full_name}</td>
                    <td style={td()}><a href={`mailto:${r.email}`} style={{ color: 'var(--white-dim)', textDecoration: 'none' }}>{r.email}</a></td>
                    <td style={td()}>{r.whatsapp}</td>
                    <td style={td()}>
                      <span style={{
                        background: 'rgba(201,168,76,0.1)',
                        border: '1px solid rgba(201,168,76,0.2)',
                        color: 'var(--gold)',
                        padding: '3px 8px',
                        fontSize: '10px',
                        letterSpacing: '1px',
                        fontFamily: 'var(--font-display)',
                        textTransform: 'uppercase',
                      }}>
                        {TICKET_LABELS[r.ticket_type]}
                      </span>
                    </td>
                    <td style={td('center')}>
                      <strong style={{ color: 'var(--white)' }}>{r.table_number}</strong>
                    </td>
                    <td style={td('center')}>
                      <strong style={{ color: 'var(--white)' }}>{r.seat_number}</strong>
                    </td>
                    <td style={td()}>{r.ticket_price} MAD</td>
                    <td style={td()}>{r.payment_method === 'cash' ? '💵 Espèces' : '🏦 Virement'}</td>
                    <td style={td()}>
                      <StatusPill status={r.status} />
                    </td>
                    <td style={td()}>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {r.status !== 'confirmed' && r.status !== 'cancelled' && (
                          <ActionBtn label="✓ Confirmer" color="#4ade80" onClick={() => handleStatusChange(r.id, 'confirmed')} />
                        )}
                        {r.status === 'confirmed' && (
                          <ActionBtn label="⏸ Attente" color="#f59e0b" onClick={() => handleStatusChange(r.id, 'pending')} />
                        )}
                        {r.status !== 'cancelled' && (
                          <ActionBtn label="✕ Annuler" color="#ef4444" onClick={() => handleCancel(r.id)} />
                        )}
                        <a
                          href={`/ticket/${r.ticket_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            padding: '4px 10px',
                            border: '1px solid var(--border-gold)',
                            color: 'var(--gold)',
                            fontSize: '10px',
                            fontFamily: 'var(--font-display)',
                            letterSpacing: '1px',
                            textDecoration: 'none',
                            transition: 'all 0.2s',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          🎫 Ticket
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

const td = (align = 'left') => ({
  padding: '14px 16px',
  fontSize: '13px',
  color: 'var(--white-dim)',
  verticalAlign: 'middle',
  textAlign: align,
  whiteSpace: 'nowrap',
})

function StatusPill({ status }) {
  const cfg = STATUS_LABELS[status] || { label: status, color: '#888', bg: 'transparent' }
  return (
    <span style={{
      background: cfg.bg,
      border: `1px solid ${cfg.color}`,
      color: cfg.color,
      padding: '3px 10px',
      fontSize: '9px',
      letterSpacing: '2px',
      textTransform: 'uppercase',
      fontFamily: 'var(--font-display)',
      whiteSpace: 'nowrap',
    }}>
      {cfg.label}
    </span>
  )
}

function ActionBtn({ label, color, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: '4px 10px',
      border: `1px solid ${color}30`,
      background: `${color}10`,
      color,
      fontSize: '10px',
      fontFamily: 'var(--font-display)',
      letterSpacing: '1px',
      cursor: 'pointer',
      transition: 'all 0.2s',
      whiteSpace: 'nowrap',
    }}
    onMouseEnter={e => { e.target.style.background = `${color}25` }}
    onMouseLeave={e => { e.target.style.background = `${color}10` }}
    >
      {label}
    </button>
  )
}

function StatCard({ label, value, sub, color }) {
  return (
    <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
      <div style={{
        fontFamily: 'var(--font-display)',
        fontSize: '2rem',
        fontWeight: '700',
        color,
        marginBottom: '4px',
      }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: '11px', color: 'rgba(250,250,250,0.3)', marginBottom: '4px' }}>{sub}</div>
      )}
      <div style={{
        fontFamily: 'var(--font-display)',
        fontSize: '9px',
        letterSpacing: '2px',
        textTransform: 'uppercase',
        color: 'rgba(250,250,250,0.4)',
      }}>
        {label}
      </div>
    </div>
  )
}
