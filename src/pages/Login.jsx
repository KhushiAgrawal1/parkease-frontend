import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Zap, Mail, Lock, ArrowRight } from 'lucide-react'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await authAPI.login({ username: form.username, password: form.password })
      const token = res.data.token
      
      const userData = {
        email: res.data.email || form.username,
        id: res.data.userId,
        role: res.data.role || 'DRIVER',
        fullName: res.data.fullName
      }

      login(token, userData)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await authAPI.googleLogin(credentialResponse.credential)
      
      const token = res.data.token
      const userData = {
        email: res.data.email,
        id: res.data.userId,
        role: res.data.role,
        fullName: res.data.fullName
      }
      login(token, userData)
      toast.success('Google Sign-In successful!')
      navigate('/dashboard')
    } catch (err) {
      console.error('Google Sign-In Error:', err)
      toast.error(err.response?.data?.message || 'Google Sign-In failed!')
    }
  }

  return (
    <div className="split-layout">
      {/* Left Visual Panel */}
      <div className="split-left" style={{ backgroundImage: `url('/auth-bg.png')` }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(255,255,255,0.5), var(--bg))' }} />
        <div style={{ position: 'relative', zIndex: 10, maxWidth: 500 }}>
          <div style={{
            width: 64, height: 64, background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)',
            borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 32,
            border: '1px solid rgba(0,0,0,0.1)', boxShadow: '0 8px 30px rgba(0,0,0,0.05)'
          }}>
             <Zap size={32} color="var(--accent)" fill="var(--accent)" strokeWidth={0} />
          </div>
          <h1 className="stagger-1" style={{ fontSize: 48, fontWeight: 900, fontFamily: 'var(--font-display)', lineHeight: 1.1, marginBottom: 24, letterSpacing: '-1px', color: 'var(--text-primary)' }}>
            Smart Parking for <br/><span className="text-gradient">Modern Cities.</span>
          </h1>
          <p className="stagger-2" style={{ fontSize: 18, color: 'var(--text-secondary)', lineHeight: 1.6, fontWeight: 500 }}>
            Access real-time parking data, book spots instantly, and manage your vehicles with the ultimate digital parking platform.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="split-right">
        <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: 300, height: 300, background: 'radial-gradient(circle, rgba(59,130,246,0.1), transparent 70%)', pointerEvents: 'none' }} />
        
        <div style={{ width: '100%', maxWidth: 400, animation: 'fadeUp 0.6s ease' }}>
          
          {/* Logo Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 48 }}>
            <div style={{
              width: 48, height: 48, background: 'linear-gradient(135deg, #3b82f6 0%, #0ea5e9 50%, #14b8a6 100%)',
              borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 6px 15px rgba(14, 165, 233, 0.3)'
            }}>
              <Zap size={26} color="white" fill="white" strokeWidth={0} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 900, letterSpacing: '0px', lineHeight: 1 }} className="text-gradient">ParkEase</div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '2px', marginTop: 4 }}>SMART PARKING</div>
            </div>
          </div>

          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, margin: '0 0 8px 0', color: 'var(--text-primary)' }}>
              Welcome back
            </h2>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 14 }}>
              Enter your credentials to access the dashboard
            </p>
          </div>

          {error && <div className="error-msg" style={{ marginBottom: 16 }}>{error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="input-group">
              <label>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.username}
                  onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                  style={{ paddingLeft: 36, background: 'rgba(0,0,0,0.03)', border: '1px solid var(--border)' }}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ margin: 0 }}>Password</label>
                <a href="#" style={{ fontSize: 12, color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>Forgot password?</a>
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  style={{ paddingLeft: 36, background: 'rgba(0,0,0,0.03)', border: '1px solid var(--border)' }}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', padding: '14px 20px', fontSize: 15, marginTop: 8 }}
            >
              {loading ? <><div className="spinner" style={{ width: 16, height: 16 }} />Signing in...</> : <>Sign In <ArrowRight size={16} /></>}
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '24px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <div style={{ color: 'var(--text-muted)', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Or continue with
            </div>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={(err) => { console.error('Google Sign-In Error:', err); toast.error('Google Sign-In failed!') }}
              theme="outline"
              shape="rectangular"
              size="large"
              width="400"
            />
          </div>

          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 14 }}>
              Don't have an account?{' '}
              <Link to="/join" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600, transition: 'var(--transition)' }}>
                Sign up for free
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
