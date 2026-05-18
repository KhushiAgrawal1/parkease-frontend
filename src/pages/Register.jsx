import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Zap, Mail, Lock, ArrowRight, CheckCircle, User, Phone, Car, Building } from 'lucide-react'

export default function Register() {
  const navigate = useNavigate()
  const location = useLocation()
  const roleParam = new URLSearchParams(location.search).get('role') || 'DRIVER'
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '', phone: '', role: roleParam })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [requireOtp, setRequireOtp] = useState(false)
  const [otpEmail, setOtpEmail] = useState('')
  const [otp, setOtp] = useState('')

  const PASSWORD_REGEX = /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!*_~-]).{8,}$/;
  const PHONE_REGEX = /^[6-9]\d{9}$/;

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!PASSWORD_REGEX.test(form.password)) {
      setError('Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (form.phone && !PHONE_REGEX.test(form.phone)) {
      setError('Please enter a valid 10-digit Indian phone number starting with 6-9.')
      return
    }

    setLoading(true)
    setError('')
    try {
      await authAPI.register({ fullName: form.fullName, email: form.email, password: form.password, phone: form.phone, role: form.role })
      setOtpEmail(form.email)
      setRequireOtp(true)
      toast.success('OTP sent to your email!')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await authAPI.verifyRegistrationOtp({ email: otpEmail, otp })
      toast.success('Account verified! Please sign in.')
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  const { login } = useAuth()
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
            Join the <span className="text-gradient">Future</span> <br/>of Smart Parking.
          </h1>
          <p className="stagger-2" style={{ fontSize: 18, color: 'var(--text-secondary)', lineHeight: 1.6, fontWeight: 500 }}>
            Create an account in seconds to start managing your vehicles, booking spots, and skipping the queues.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="split-right">
        <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: 300, height: 300, background: 'radial-gradient(circle, rgba(20,184,166,0.1), transparent 70%)', pointerEvents: 'none' }} />
        
        <div style={{ width: '100%', maxWidth: 400, animation: 'fadeUp 0.6s ease' }}>
          
          {/* Logo Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 40 }}>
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
              {requireOtp ? 'Verify OTP' : 'Create Account'}
            </h2>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 14 }}>
              {requireOtp ? `Enter the 6-digit code sent to ${otpEmail}` : 'Join the ParkEase platform today'}
            </p>
          </div>

          {error && <div className="error-msg" style={{ marginBottom: 16 }}>{error}</div>}

          {requireOtp ? (
            <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="input-group">
                <label>Verification Code</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    placeholder="123456"
                    value={otp}
                    onChange={e => setOtp(e.target.value)}
                    style={{ paddingLeft: 36, letterSpacing: '8px', textAlign: 'center', fontSize: 24, fontWeight: 'bold' }}
                    maxLength={6}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: 8, padding: '14px 20px', fontSize: 15 }}>
                {loading ? <div className="spinner" /> : 'Verify & Continue'}
              </button>
              <div style={{ textAlign: 'center', marginTop: 16 }}>
                <button type="button" onClick={() => setRequireOtp(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                
                {/* Dynamic Role Badge */}
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                  <div style={{ 
                    background: form.role === 'MANAGER' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                    color: form.role === 'MANAGER' ? '#8b5cf6' : '#3b82f6',
                    padding: '8px 16px', borderRadius: 20, fontSize: 13, fontWeight: 700,
                    display: 'inline-flex', alignItems: 'center', gap: 6
                  }}>
                    {form.role === 'MANAGER' ? <><Building size={16} /> Registering as Manager</> : <><Car size={16} /> Registering as Driver</>}
                  </div>
                </div>

                <div className="input-group">
                  <label>Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <User size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={form.fullName}
                      onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))}
                      style={{ paddingLeft: 36, background: 'rgba(0,0,0,0.03)', border: '1px solid var(--border)' }}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label>Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      style={{ paddingLeft: 36, background: 'rgba(0,0,0,0.03)', border: '1px solid var(--border)' }}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label>Phone Number (Optional)</label>
                  <div style={{ position: 'relative' }}>
                    <Phone size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="tel"
                      placeholder="e.g. 9876543210"
                      value={form.phone}
                      onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      style={{ paddingLeft: 36, background: 'rgba(0,0,0,0.03)', border: '1px solid var(--border)' }}
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label>Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="password"
                      placeholder="Min. 8 characters"
                      value={form.password}
                      onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                      style={{ paddingLeft: 36, background: 'rgba(0,0,0,0.03)', border: '1px solid var(--border)' }}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label>Confirm Password</label>
                  <div style={{ position: 'relative' }}>
                    <CheckCircle size={15} style={{
                      position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                      color: form.confirmPassword && form.confirmPassword === form.password ? 'var(--green)' : 'var(--text-muted)'
                    }} />
                    <input
                      type="password"
                      placeholder="Re-enter password"
                      value={form.confirmPassword}
                      onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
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
                  {loading ? <><div className="spinner" style={{ width: 16, height: 16 }} />Creating...</> : <>Create Account <ArrowRight size={16} /></>}
                </button>
              </form>

              <div style={{ margin: '20px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                <div style={{ height: 1, background: 'var(--border)', flex: 1 }} />
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Or</span>
                <div style={{ height: 1, background: 'var(--border)', flex: 1 }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={(err) => { console.error('Google Sign-In Error:', err); toast.error('Google Sign-In failed') }}
                  useOneTap
                  theme="outline"
                  shape="rectangular"
                  size="large"
                  width="400"
                />
              </div>

              <p style={{ textAlign: 'center', marginTop: 32, fontSize: 14, color: 'var(--text-muted)' }}>
                Already have an account?{' '}
                <Link to="/login" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600, transition: 'var(--transition)' }}>
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
