import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import SeatCounter from '../components/SeatCounter'
import { createReservation } from '../lib/supabase'
import { sendTicketEmail } from '../lib/email'

const TICKET_TYPES = [
  { value: 'standard', label: 'Ticket Standard — 200 MAD', price: 200 },
  { value: 'couple', label: 'Ticket Couple — 350 MAD', price: 350 },
  { value: 'table', label: 'Ticket Table — 150 MAD', price: 150 },
]

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Paiement en espèces (sur place)' },
  { value: 'transfer', label: 'Virement bancaire' },
]

export default function ReservationPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    whatsapp: '',
    ticketType: 'standard',
    paymentMethod: 'cash',
  })
  const [errors, setErrors] = useState({})
  const [step, setStep] = useState(1) // 1=form, 2=confirm

  const selectedTicket = TICKET_TYPES.find(t => t.value === form.ticketType)

  const validate = () => {
    const errs = {}
    if (!form.fullName.trim()) errs.fullName = 'Nom requis'
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Email valide requis'
    }
    if (!form.whatsapp.trim() || form.whatsapp.length < 8) {
      errs.whatsapp = 'Numéro WhatsApp requis'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }))
  }

  const handleNext = () => {
    if (validate()) setStep(2)
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const result = await createReservation({
        ...form,
        price: selectedTicket.price,
      })

      await sendTicketEmail(result)
      toast.success('Réservation confirmée ! Votre ticket est prêt.')
      navigate(`/ticket/${result.ticket_id}`, { state: { reservation: result } })
    } catch (err) {
      if (err.message?.includes('FULLY_BOOKED')) {
        toast.error('Désolé, l\'événement est complet.')
      } else {
        toast.error('Erreur lors de la réservation. Veuillez réessayer.')
        console.error(err)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--black)' }}>
      <Navbar />

      <div style={{ maxWidth: '700px', margin: '0 auto', padding: '100px 24px 80px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '52px', animation: 'fadeInUp 0.8s ease' }}>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: '10px',
            letterSpacing: '5px',
            color: 'var(--gold)',
            textTransform: 'uppercase',
            marginBottom: '16px',
          }}>
            ✦ Réservation ✦
          </div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
            fontWeight: '700',
            letterSpacing: '3px',
            color: 'var(--white)',
            marginBottom: '12px',
          }}>
            VOTRE PLACE AU GALA
          </h1>
          <p style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.1rem',
            fontStyle: 'italic',
            color: 'rgba(250,250,250,0.5)',
          }}>
            Complétez le formulaire ci-dessous pour réserver votre place
          </p>
        </div>

        {/* Seat counter */}
        <div style={{ marginBottom: '40px' }}>
          <SeatCounter />
        </div>

        {/* Step indicator */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          marginBottom: '40px',
        }}>
          <StepDot num={1} active={step === 1} done={step > 1} label="Informations" />
          <div style={{ flex: 1, maxWidth: '100px', height: '1px', background: step > 1 ? 'var(--gold)' : 'var(--border-gold)', transition: 'background 0.3s' }} />
          <StepDot num={2} active={step === 2} done={false} label="Confirmation" />
        </div>

        {/* Form */}
        {step === 1 && (
          <div className="glass-card" style={{ padding: '40px 36px', animation: 'fadeIn 0.5s ease' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Full name */}
              <FormField
                label="Nom Complet"
                error={errors.fullName}
              >
                <input
                  type="text"
                  className="form-input"
                  placeholder="Votre nom et prénom"
                  value={form.fullName}
                  onChange={e => handleChange('fullName', e.target.value)}
                />
              </FormField>

              {/* Email */}
              <FormField label="Adresse Email" error={errors.email}>
                <input
                  type="email"
                  className="form-input"
                  placeholder="votre@email.com"
                  value={form.email}
                  onChange={e => handleChange('email', e.target.value)}
                />
              </FormField>

              {/* WhatsApp */}
              <FormField label="Numéro WhatsApp" error={errors.whatsapp}>
                <input
                  type="tel"
                  className="form-input"
                  placeholder="+212 6 XX XX XX XX"
                  value={form.whatsapp}
                  onChange={e => handleChange('whatsapp', e.target.value)}
                />
              </FormField>

              {/* Ticket type */}
              <FormField label="Type de Ticket">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {TICKET_TYPES.map(t => (
                    <label key={t.value} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '14px 16px',
                      border: `1px solid ${form.ticketType === t.value ? 'var(--gold)' : 'var(--border-gold)'}`,
                      background: form.ticketType === t.value ? 'rgba(201,168,76,0.08)' : 'transparent',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}>
                      <input
                        type="radio"
                        name="ticketType"
                        value={t.value}
                        checked={form.ticketType === t.value}
                        onChange={() => handleChange('ticketType', t.value)}
                        style={{ accentColor: 'var(--gold)' }}
                      />
                      <span style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: '13px',
                        color: form.ticketType === t.value ? 'var(--gold)' : 'var(--white-dim)',
                      }}>
                        {t.label}
                      </span>
                    </label>
                  ))}
                </div>
              </FormField>

              {/* Payment method */}
              <FormField label="Mode de Paiement">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {PAYMENT_METHODS.map(m => (
                    <label key={m.value} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '14px 16px',
                      border: `1px solid ${form.paymentMethod === m.value ? 'var(--gold)' : 'var(--border-gold)'}`,
                      background: form.paymentMethod === m.value ? 'rgba(201,168,76,0.08)' : 'transparent',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={m.value}
                        checked={form.paymentMethod === m.value}
                        onChange={() => handleChange('paymentMethod', m.value)}
                        style={{ accentColor: 'var(--gold)' }}
                      />
                      <span style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: '13px',
                        color: form.paymentMethod === m.value ? 'var(--gold)' : 'var(--white-dim)',
                      }}>
                        {m.label}
                      </span>
                    </label>
                  ))}
                </div>
                {form.paymentMethod === 'transfer' && (
                  <div style={{
                    marginTop: '12px',
                    padding: '16px',
                    background: 'rgba(201,168,76,0.05)',
                    border: '1px solid rgba(201,168,76,0.15)',
                    fontSize: '12px',
                    color: 'rgba(250,250,250,0.5)',
                    fontStyle: 'italic',
                  }}>
                    💳 Les coordonnées bancaires vous seront affichées après confirmation de votre réservation.
                  </div>
                )}
              </FormField>

              <button className="btn-primary" onClick={handleNext} style={{ marginTop: '8px', width: '100%', position: 'relative' }}>
                <span style={{ position: 'relative', zIndex: 1 }}>Continuer →</span>
              </button>
            </div>
          </div>
        )}

        {/* Confirmation step */}
        {step === 2 && (
          <div style={{ animation: 'fadeIn 0.5s ease' }}>
            <div className="glass-card" style={{ padding: '40px 36px', marginBottom: '24px' }}>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: '12px',
                letterSpacing: '3px',
                color: 'var(--gold)',
                textTransform: 'uppercase',
                marginBottom: '28px',
              }}>
                Récapitulatif de votre réservation
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <SummaryRow label="Nom" value={form.fullName} />
                <SummaryRow label="Email" value={form.email} />
                <SummaryRow label="WhatsApp" value={form.whatsapp} />
                <div style={{ height: '1px', background: 'var(--border-gold)' }} />
                <SummaryRow label="Type de ticket" value={selectedTicket?.label.split('—')[0].trim()} gold />
                <SummaryRow label="Montant total" value={`${selectedTicket?.price} MAD`} large />
                <SummaryRow label="Paiement" value={form.paymentMethod === 'cash' ? 'En espèces (sur place)' : 'Virement bancaire'} />
              </div>
            </div>

            <div style={{
              padding: '20px 24px',
              background: 'rgba(201,168,76,0.06)',
              border: '1px solid rgba(201,168,76,0.15)',
              fontSize: '12px',
              color: 'rgba(250,250,250,0.5)',
              marginBottom: '24px',
              lineHeight: 1.7,
            }}>
              ℹ️ Une table et un siège vous seront automatiquement attribués après confirmation. Votre ticket sera généré immédiatement.
            </div>

            <div style={{ display: 'flex', gap: '12px', flexDirection: 'column' }}>
              <button
                className="btn-primary"
                onClick={handleSubmit}
                disabled={loading}
                style={{ width: '100%', position: 'relative' }}
              >
                <span style={{ position: 'relative', zIndex: 1 }}>
                  {loading ? 'Traitement en cours...' : '✦ Confirmer ma réservation'}
                </span>
              </button>
              <button
                className="btn-outline"
                onClick={() => setStep(1)}
                disabled={loading}
              >
                ← Modifier
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function FormField({ label, error, children }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      {children}
      {error && (
        <div style={{ color: '#ef4444', fontSize: '12px', fontStyle: 'italic' }}>{error}</div>
      )}
    </div>
  )
}

function StepDot({ num, active, done, label }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
      <div style={{
        width: '36px', height: '36px',
        borderRadius: '50%',
        border: `2px solid ${active || done ? 'var(--gold)' : 'var(--border-gold)'}`,
        background: active ? 'var(--gold)' : done ? 'rgba(201,168,76,0.2)' : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'var(--font-display)',
        fontSize: '14px',
        fontWeight: '600',
        color: active ? 'var(--black)' : done ? 'var(--gold)' : 'rgba(250,250,250,0.3)',
        transition: 'all 0.3s',
      }}>
        {done ? '✓' : num}
      </div>
      <div style={{
        fontFamily: 'var(--font-display)',
        fontSize: '9px',
        letterSpacing: '2px',
        textTransform: 'uppercase',
        color: active ? 'var(--gold)' : 'rgba(250,250,250,0.3)',
        whiteSpace: 'nowrap',
      }}>
        {label}
      </div>
    </div>
  )
}

function SummaryRow({ label, value, gold, large }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{
        fontFamily: 'var(--font-display)',
        fontSize: '10px',
        letterSpacing: '2px',
        textTransform: 'uppercase',
        color: 'rgba(250,250,250,0.4)',
      }}>
        {label}
      </span>
      <span style={{
        fontFamily: large ? 'var(--font-display)' : 'var(--font-body)',
        fontSize: large ? '1.4rem' : '14px',
        fontWeight: large ? '700' : '400',
        color: gold || large ? 'var(--gold)' : 'var(--white)',
      }}>
        {value}
      </span>
    </div>
  )
}
