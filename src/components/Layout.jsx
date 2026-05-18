import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, CalendarCheck, MapPin, ParkingSquare,
  Car, CreditCard, LogOut, Menu, X, ChevronRight, Zap, Bell, Shield
} from 'lucide-react'
import toast from 'react-hot-toast'
import { notifyAPI } from '../services/api'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['DRIVER', 'MANAGER', 'ADMIN'] },
  { to: '/bookings', icon: CalendarCheck, label: 'Bookings', roles: ['DRIVER', 'MANAGER', 'ADMIN'] },
  { to: '/lots', icon: MapPin, label: 'Parking Lots', roles: ['MANAGER', 'ADMIN'] },
  { to: '/spots', icon: ParkingSquare, label: 'Spots', roles: ['MANAGER', 'ADMIN'] },
  { to: '/vehicles', icon: Car, label: 'Vehicles', roles: ['DRIVER', 'ADMIN'] },
  { to: '/payments', icon: CreditCard, label: 'Payments', roles: ['DRIVER', 'MANAGER', 'ADMIN'] },
  { to: '/admin', icon: Shield, label: 'Admin Panel', roles: ['ADMIN'] },
]

function ProfileModal({ open, onClose, user, updateUser }) {
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    password: ''
  })
  const [loading, setLoading] = useState(false)

  if (!open) return null

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validations
    if (!form.fullName || form.fullName.trim().length < 3) {
      return toast.error('Full Name must be at least 3 characters long')
    }
    
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) {
      return toast.error('Please enter a valid 10-digit Indian phone number')
    }

    if (form.password && form.password.length < 6) {
      return toast.error('Password must be at least 6 characters long')
    }

    setLoading(true)
    try {
      // Import here to avoid circular dependency issues if api.js imports auth context
      const { authAPI } = await import('../services/api')
      const dataToSubmit = { ...form }
      if (!dataToSubmit.password) delete dataToSubmit.password // Don't send empty password
      
      const res = await authAPI.updateProfile(user.id, dataToSubmit)
      updateUser({ fullName: form.fullName, phone: form.phone })
      toast(
        <div>
          <strong>👤 Profile Updated</strong>
          <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.9 }}>Your personal information has been successfully saved.</p>
        </div>, 
        { style: { background: '#10b981', color: '#fff' } }
      )
      onClose()
    } catch (err) {
      toast.error(`Error (ID: ${user?.id}): ` + (err.response?.data?.message || 'Failed to update profile'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" style={{ zIndex: 100 }}>
      <div className="modal">
        <div className="modal-header">
          <h2>Edit Profile</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="input-group">
            <label>Full Name</label>
            <input 
              value={form.fullName} 
              onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} 
            />
          </div>
          <div className="input-group">
            <label>Phone Number (India)</label>
            <input 
              value={form.phone} 
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} 
              placeholder="e.g. 9876543210"
            />
          </div>
          <div className="input-group">
            <label>New Password (Optional)</label>
            <input 
              type="password"
              value={form.password} 
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))} 
              placeholder="Leave blank to keep current"
            />
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? <><div className="spinner" style={{ width: 14, height: 14 }} />Saving...</> : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Layout() {
  const { user, logout, updateUser } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const notifRef = React.useRef(null)

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [notifRef])

  React.useEffect(() => {
    let interval;
    if (user?.id) {
      const fetchNotifications = () => {
        notifyAPI.getByUser(user.id)
          .then(res => {
            let data = res.data || []
            
            // Filter out old verification emails to avoid confusion
            data = data.filter(n => !n.message?.includes('Verify Your Email'))
            
            const welcomeRead = sessionStorage.getItem(`parkease_welcome_${user.id}`)
            if (!welcomeRead) {
              data.unshift({id: 'welcome', message: 'Welcome to ParkEase!', createdAt: new Date().toISOString()})
            }
            
            setNotifications(data)
            const readCount = parseInt(sessionStorage.getItem(`parkease_read_count_${user.id}`) || '0', 10)
            setUnreadCount(Math.max(0, data.length - readCount))
          })
          .catch(err => console.error("Failed to load notifications", err))
      }
      
      fetchNotifications()
      interval = setInterval(fetchNotifications, 10000)
    }
    return () => clearInterval(interval)
  }, [user])

  const handleToggleNotifications = () => {
    setShowNotifications(!showNotifications)
    if (!showNotifications) {
      setUnreadCount(0)
      sessionStorage.setItem(`parkease_read_count_${user?.id}`, notifications.length.toString())
      if (notifications.some(n => n.id === 'welcome')) {
        sessionStorage.setItem(`parkease_welcome_${user?.id}`, 'true')
      }
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem(`parkease_welcome_${user?.id}`)
    sessionStorage.removeItem(`parkease_read_count_${user?.id}`)
    logout()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  const formatMessage = (msg) => {
    if (!msg) return '';
    if (msg.includes('<')) {
      let text = msg.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
                   .replace(/<[^>]*>?/gm, ' ')
                   .replace(/\s+/g, ' ').trim();
      
      text = text.replace(/^ParkEase\s+SMART\s+PARKING\s+/i, '');
      
      return text.length > 80 ? text.substring(0, 80) + '...' : text;
    }
    return msg;
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.6)', zIndex: 40,
            backdropFilter: 'blur(4px)'
          }}
        />
      )}

      {/* Sidebar */}
      <aside className={`layout-sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div style={{
          padding: '24px 20px 20px',
          borderBottom: '1px solid var(--border)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 38, height: 38, background: 'linear-gradient(135deg, #3b82f6 0%, #0ea5e9 50%, #14b8a6 100%)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(14, 165, 233, 0.3)'
            }}>
              <Zap size={20} color="white" fill="white" strokeWidth={0} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 900, letterSpacing: '0px', lineHeight: 1 }} className="text-gradient">ParkEase</div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: 9, fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '1px', marginTop: 2 }}>SMART PARKING</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {navItems
            .filter(item => !user?.role || item.roles.includes(user.role))
            .map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: 500,
                transition: 'var(--transition)',
                color: isActive ? 'var(--accent-bright)' : 'var(--text-secondary)',
                background: isActive
                  ? 'linear-gradient(90deg, rgba(59,130,246,0.1), transparent)'
                  : 'transparent',
                borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
              })}
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div style={{
          padding: '20px 16px',
          borderTop: '1px solid var(--border)',
          background: 'rgba(255,255,255,0.3)',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '12px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-card)',
            borderRadius: 'var(--radius)',
            marginBottom: 12,
            transition: 'var(--transition)'
          }}>
            <div style={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, var(--accent) 0%, var(--violet) 100%)',
              borderRadius: '10px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, color: 'white', flexShrink: 0,
              boxShadow: '0 4px 10px rgba(124,58,237,0.3)'
            }}>
              {user?.fullName?.[0]?.toUpperCase() || (user?.email?.[0]?.toUpperCase() || 'U')}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.fullName || (user?.email ? user.email.split('@')[0].charAt(0).toUpperCase() + user.email.split('@')[0].slice(1) : '')}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 2 }}>
                {user?.role || 'DRIVER'} · #{user?.id || '—'}
              </div>
              <button 
                onClick={() => setShowProfile(true)}
                style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: 11, fontWeight: 600, padding: 0, marginTop: 4, cursor: 'pointer', textAlign: 'left' }}
              >
                Edit Profile
              </button>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'center', fontSize: 13, background: 'rgba(239,68,68,0.05)', color: 'var(--red)', border: '1px solid rgba(239,68,68,0.1)' }}
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="layout-main" style={{ display: 'flex', flexDirection: 'column' }}>
        {/* Topbar */}
        <header className="glass-panel" style={{
          height: 64,
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 24px',
          position: 'sticky',
          top: 0, zIndex: 30,
          gap: 12,
          boxShadow: 'var(--shadow-card)',
          borderRadius: 0,
          borderTop: 'none',
          borderLeft: 'none',
          borderRight: 'none',
        }}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
            className="hamburger-btn"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div style={{ flex: 1 }} />

          {/* Notifications */}
          <div style={{ position: 'relative' }} ref={notifRef}>
            <button 
              onClick={handleToggleNotifications}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', position: 'relative', display: 'flex', alignItems: 'center' }}
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute', top: -5, right: -5,
                  background: 'var(--accent)', color: 'white',
                  fontSize: 10, fontWeight: 700,
                  width: 16, height: 16, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {unreadCount}
                </span>
              )}
            </button>
            
            {showNotifications && (
              <div style={{
                position: 'absolute', top: 30, right: 0, width: 300,
                background: 'var(--bg-sidebar)', border: '1px solid var(--border)',
                backdropFilter: 'blur(20px)', borderRadius: 8, padding: 12,
                boxShadow: 'var(--shadow-card)', zIndex: 60,
                maxHeight: 400, overflowY: 'auto'
              }}>
                <div style={{ fontWeight: 600, marginBottom: 10, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
                  Notifications
                </div>
                {notifications.length === 0 ? (
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>No notifications</div>
                ) : (
                  notifications.map(n => (
                    <div key={n.id} style={{ fontSize: 13, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ color: 'var(--text-primary)' }}>{formatMessage(n.message)}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                        {new Date(n.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 16 }}>
            <div style={{
              width: 8, height: 8, background: 'var(--green)',
              borderRadius: '50%',
              boxShadow: '0 0 8px var(--green)',
            }} />
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>System Online</span>
          </div>
        </header>

        <main style={{ flex: 1, overflow: 'auto' }}>
          <div className="container page">
            <Outlet />
          </div>
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sidebar {
            transform: translateX(-100%);
          }
          .sidebar.open {
            transform: translateX(0);
          }
          .main-content {
            margin-left: 0 !important;
          }
          .hamburger {
            display: block !important;
          }
        }
      `}</style>

      <ProfileModal open={showProfile} onClose={() => setShowProfile(false)} user={user} updateUser={updateUser} />
    </div>
  )
}
