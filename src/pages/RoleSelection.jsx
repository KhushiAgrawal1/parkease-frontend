import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Car, Building, ArrowLeft, Zap } from 'lucide-react'

export default function RoleSelection() {
  const navigate = useNavigate()

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)', alignItems: 'center', padding: '40px 20px' }}>
      <div style={{ width: '100%', maxWidth: 1000, position: 'relative', zIndex: 10 }}>
        
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 40, fontWeight: 600 }}>
          <ArrowLeft size={18} /> Back to Home
        </button>

        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <div style={{
            width: 56, height: 56, background: 'linear-gradient(135deg, #3b82f6 0%, #0ea5e9 50%, #14b8a6 100%)',
            borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 10px 25px rgba(14, 165, 233, 0.3)', margin: '0 auto 24px auto'
          }}>
            <Zap size={30} color="white" fill="white" strokeWidth={0} />
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 42, fontWeight: 900, color: 'var(--text-primary)', marginBottom: 16 }}>
            How do you want to use <span className="text-gradient">ParkEase?</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 18, maxWidth: 500, margin: '0 auto' }}>
            Choose your role to get started with the smart parking platform.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 32, maxWidth: 800, margin: '0 auto' }}>
          
          {/* Driver Card */}
          <div 
            onClick={() => navigate('/register?role=DRIVER')}
            style={{
              background: 'var(--surface-color)',
              border: '1px solid var(--border-color)',
              borderRadius: 24,
              padding: 40,
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseOver={e => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{
              width: 80, height: 80, borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24
            }}>
              <Car size={40} color="#3b82f6" />
            </div>
            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 12, color: 'var(--text-primary)' }}>I am a Driver</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 32 }}>
              Find parking spots instantly, book in advance, and pay seamlessly using our smart platform.
            </p>
            <div className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              Join as Driver
            </div>
          </div>

          {/* Manager Card */}
          <div 
            onClick={() => navigate('/register?role=MANAGER')}
            style={{
              background: 'var(--surface-color)',
              border: '1px solid var(--border-color)',
              borderRadius: 24,
              padding: 40,
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseOver={e => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{
              width: 80, height: 80, borderRadius: '50%', background: 'rgba(139, 92, 246, 0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24
            }}>
              <Building size={40} color="#8b5cf6" />
            </div>
            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 12, color: 'var(--text-primary)' }}>I am a Manager</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 32 }}>
              Register your parking lot, monitor real-time availability, and track revenue effortlessly.
            </p>
            <div style={{ 
              width: '100%', background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', 
              color: 'white', padding: '12px 24px', borderRadius: 12, fontWeight: 700
            }}>
              Join as Manager
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
