import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import HomePage from './pages/HomePage'
import ReservationPage from './pages/ReservationPage'
import TicketPage from './pages/TicketPage'
import AdminLoginPage from './pages/AdminLoginPage'
import AdminDashboard from './pages/AdminDashboard'

export default function App() {
  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{
          className: 'toast-gala',
          duration: 4000,
          style: {
            background: '#141414',
            color: '#FAFAFA',
            border: '1px solid rgba(201,168,76,0.3)',
            fontFamily: "'Montserrat', sans-serif",
            fontSize: '13px',
          },
          success: {
            iconTheme: { primary: '#C9A84C', secondary: '#080808' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#080808' },
          },
        }}
      />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/reservation" element={<ReservationPage />} />
        <Route path="/ticket/:id" element={<TicketPage />} />
        <Route path="/admin" element={<AdminLoginPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Routes>
    </>
  )
}
