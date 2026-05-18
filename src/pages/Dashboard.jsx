import React, { useEffect, useState } from 'react'
import { bookingAPI, lotAPI, adminAPI, analyticsAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import {
  CalendarCheck, MapPin, Car, CreditCard, TrendingUp,
  CheckCircle, XCircle, Clock, Activity, ArrowRight, Download
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

const STATUS_COLORS = {
  RESERVED: '#f59e0b',
  ACTIVE: '#22c55e',
  COMPLETED: '#3b82f6',
  CANCELLED: '#ef4444',
  FAILED: '#ef4444',
}

export default function Dashboard() {
  const { user } = useAuth()
  const [analytics, setAnalytics] = useState(null)
  const [statusCount, setStatusCount] = useState({})
  const [recentBookings, setRecentBookings] = useState([])
  const [lots, setLots] = useState([])
  const [loading, setLoading] = useState(true)

  const [pendingLots, setPendingLots] = useState([])
  const [platformAnalytics, setPlatformAnalytics] = useState(null)
  const [usersMap, setUsersMap] = useState({})

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!user) return

        if (user.role === 'ADMIN') {
          const [lotsRes, pendingRes, analyticsRes, statusRes, usersRes] = await Promise.all([
            lotAPI.getAllAdmin(),
            lotAPI.getPending(),
            analyticsAPI.getPlatform(),
            bookingAPI.getStatusCount(),
            adminAPI.getUsers()
          ])
          
          setLots(lotsRes.data)
          setPendingLots(pendingRes.data)
          setPlatformAnalytics(analyticsRes.data)
          setStatusCount(statusRes.data)
          
          const uMap = {}
          usersRes.data.forEach(u => uMap[u.id] = u.fullName)
          setUsersMap(uMap)
        } else if (user.role === 'MANAGER') {
          const [lotsRes, analyticsRes, statusRes, usersRes] = await Promise.all([
            lotAPI.getByManager(user.id),
            bookingAPI.getAnalytics(),
            bookingAPI.getStatusCount(),
            adminAPI.getUsers()
          ])
          setLots(lotsRes.data)
          setAnalytics(analyticsRes.data)
          setStatusCount(statusRes.data)
          
          const uMap = {}
          usersRes.data.forEach(u => uMap[u.id] = u.fullName)
          setUsersMap(uMap)
        } else {
          // Driver
          const [lotsRes, recentRes] = await Promise.all([
            lotAPI.getAll(),
            bookingAPI.getRecent(user.id)
          ])
          setLots(lotsRes.data)
          setRecentBookings(recentRes.data)
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [user])

  const handleApprove = async (id) => {
    try {
      await lotAPI.approve(id)
      setPendingLots(prev => prev.filter(l => l.id !== id))
      toast.success(
        <div>
          <strong>✅ Lot Approved</strong>
          <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.9 }}>Lot-service updated status. Ready for bookings!</p>
        </div>
      )
      if (user.role === 'ADMIN') {
        const lotsRes = await lotAPI.getAllAdmin()
        setLots(lotsRes.data)
      }
    } catch (err) {
      toast.error("Failed to approve lot")
    }
  }

  const handleSuspend = async (id) => {
    try {
      await lotAPI.suspend(id)
      setLots(prev => prev.filter(l => l.id !== id))
      toast(
        <div>
          <strong>⛔ Lot Suspended</strong>
          <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.9 }}>Lot-service halted operations immediately.</p>
        </div>,
        { style: { background: '#dc2626', color: '#fff' } }
      )
      if (user.role === 'ADMIN') {
        const lotsRes = await lotAPI.getAllAdmin()
        setLots(lotsRes.data)
        const pendingRes = await lotAPI.getPending()
        setPendingLots(pendingRes.data)
      }
    } catch (err) {
      toast.error("Failed to suspend lot")
    }
  }

  const handleExtend = async (id) => {
    try {
      await bookingAPI.extend(id, 1)
      toast.success("Booking extended by 1 hour")
      const recentRes = await bookingAPI.getRecent(user.id)
      setRecentBookings(recentRes.data)
    } catch (err) {
      toast.error("Failed to extend booking")
    }
  }

  const handleToggleSurge = async (lotId, isOpen) => {
    if (!isOpen) {
      toast.error("Surge pricing can only be enabled when the lot is open")
      return
    }
    try {
      await lotAPI.toggleSurge(lotId)
      toast.success(
        <div>
          <strong>⚡ Surge Pricing Toggled</strong>
          <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.9 }}>Lot-service synchronized new rates.</p>
        </div>,
        { style: { background: '#f59e0b', color: '#fff' } }
      )
      const lotsRes = await lotAPI.getByManager(user.id)
      setLots(lotsRes.data)
    } catch (err) {
      toast.error("Failed to toggle surge pricing")
    }
  }

  const handleToggleOpen = async (id) => {
    try {
      await lotAPI.toggle(id)
      toast.success("Lot open status toggled")
      if (user.role === 'ADMIN') {
        const lotsRes = await lotAPI.getAllAdmin()
        setLots(lotsRes.data)
      } else {
        const lotsRes = await lotAPI.getByManager(user.id)
        setLots(lotsRes.data)
      }
    } catch (err) {
      toast.error("Failed to toggle lot status")
    }
  }

  const statusChartData = Object.entries(statusCount).map(([key, val]) => ({
    name: key.charAt(0) + key.slice(1).toLowerCase(),
    count: val,
    color: STATUS_COLORS[key] || '#64748b'
  }))

  const handleDownloadReport = () => {
    if (!platformAnalytics) return
    const lines = []
    lines.push('PARKEASE PLATFORM REVENUE REPORT')
    lines.push(`Generated On: ${new Date().toLocaleString()}`)
    lines.push('')
    lines.push('--- PLATFORM OVERVIEW ---')
    lines.push(`Total Revenue,Rs. ${platformAnalytics.totalRevenue}`)
    lines.push(`Total Bookings,${platformAnalytics.totalBookings}`)
    lines.push(`Total Active Lots,${platformAnalytics.totalLots || lots.length}`)
    lines.push('')
    lines.push('--- MOST BOOKED CITIES ---')
    if (platformAnalytics.mostBookedCities) {
      Object.entries(platformAnalytics.mostBookedCities)
        .sort((a,b) => b[1]-a[1])
        .forEach(([city, count]) => lines.push(`${city},${count} Bookings`))
    }
    lines.push('')
    lines.push('--- VEHICLE DEMOGRAPHICS ---')
    if (platformAnalytics.vehicleTypeBreakdown) {
      Object.entries(platformAnalytics.vehicleTypeBreakdown)
        .forEach(([type, count]) => lines.push(`${type},${count}`))
    }
    
    const blob = new Blob([lines.join('\\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ParkEase_Revenue_Report_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('Revenue Report generated!')
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 8, padding: '8px 12px', fontSize: 13, boxShadow: 'var(--shadow-card)'
      }}>
        <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{label}</div>
        <div style={{ color: 'var(--accent-bright)' }}>{payload[0].value} bookings</div>
      </div>
    )
  }

  const renderChart = () => (
    <div className="glass-card stagger-3" style={{ height: 320, marginTop: 24, display: 'flex', flexDirection: 'column' }}>
      <div className="section-title"><Activity size={16} style={{ color: 'var(--accent)' }} /> Booking Distribution</div>
      <div style={{ flex: 1, minHeight: 0, marginTop: 16 }}>
        {statusChartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg-card2)' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {statusChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="empty-state">No data available yet</div>
        )}
      </div>
    </div>
  )

  if (loading) return <div className="loading"><div className="spinner" /><span>Loading dashboard…</span></div>

  const renderDriverDashboard = () => (
    <>
      <div className="grid-2">
        <div className="glass-card stagger-1">
          <div className="section-title"><Clock size={16} style={{ color: 'var(--amber)' }} /> Recent Bookings</div>
          {recentBookings.length === 0 ? <div className="empty-state" style={{ padding: '30px 10px' }}>No recent bookings</div> : 
            recentBookings.map((b, i) => (
              <div key={b.id} className={`stagger-${(i % 4) + 1}`} style={{ 
                padding: 16, background: 'var(--bg-card2)', marginBottom: 12, borderRadius: 12, 
                border: '1px solid var(--border)', transition: 'var(--transition)'
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-card)'; e.currentTarget.style.borderColor = 'var(--border-hover)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = 'var(--border)' }}>
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                   <div>
                     <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6, fontSize: 15 }}>Spot {b.spotId}</div>
                     <span className={`badge badge-${b.status?.toLowerCase()}`}>{b.status}</span>
                   </div>
                   {(b.status === 'ACTIVE' || b.status === 'RESERVED') && (
                     <button className="btn btn-secondary btn-sm" onClick={() => handleExtend(b.id)}>+1 Hour</button>
                   )}
                 </div>
              </div>
            ))
          }
        </div>
        <div className="glass-card stagger-2">
          <div className="section-title"><MapPin size={16} style={{ color: 'var(--green)' }} /> Nearby Lots</div>
          {lots.map((lot, i) => (
             <div key={lot.id} className={`stagger-${(i % 4) + 1}`} style={{ 
               padding: 16, background: 'var(--bg-card2)', marginBottom: 12, borderRadius: 12, 
               border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'var(--transition)'
             }}
             onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-card)' }}
             onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
               <div>
                 <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 15 }}>{lot.name}</div>
                 <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{lot.city}</div>
                 <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{usersMap[lot.managerId] || `Manager #${lot.managerId}`}</div>
               </div>
               <div style={{ background: 'rgba(255,255,255,0.05)', padding: 8, borderRadius: '50%' }}>
                 <ArrowRight size={16} style={{ color: 'var(--text-muted)' }} />
               </div>
             </div>
          ))}
        </div>
      </div>
    </>
  )

  const renderManagerDashboard = () => (
    <>
      <div className="grid-3 stagger-1" style={{ marginBottom: 28 }}>
        <div className="stat-card amber">
          <div className="stat-label">My Active Lots</div>
          <div className="stat-value">{lots.length}</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Total Bookings</div>
          <div className="stat-value">{analytics?.totalBookings ?? '0'}</div>
        </div>
        <div className="stat-card teal">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value">₹{analytics?.totalRevenue?.toFixed(0) ?? '0'}</div>
        </div>
      </div>
      
      <div className="grid-2 stagger-2" style={{ alignItems: 'start' }}>
        <div className="glass-card">
          <div className="section-title">My Parking Lots</div>
          {lots.length === 0 ? <div className="empty-state">No lots created yet</div> :
            lots.map((lot, i) => (
              <div key={lot.id} className={`stagger-${(i % 4) + 1}`} style={{ 
                padding: 16, background: 'var(--bg-card2)', marginBottom: 12, borderRadius: 12, 
                border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'var(--transition)'
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-card)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 15 }}>
                    {lot.name} 
                    {(lot.surgeActive || lot.isSurgeActive) && <span className="badge badge-reserved">⚡ SURGE ACTIVE</span>}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
                    {lot.availableSpots} / {lot.totalSpots} Spots Available · ★ {lot.averageRating?.toFixed(1) || '0.0'}
                    {!lot.adminApproved && <span style={{ marginLeft: 8, color: 'var(--amber)', fontWeight: 600 }}>PENDING APPROVAL</span>}
                    {lot.adminApproved && !lot.open && <span style={{ marginLeft: 8, color: 'var(--red)', fontWeight: 600 }}>CLOSED FOR MAINTENANCE</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {lot.adminApproved ? (
                    <>
                      <button className={`btn btn-sm ${lot.open ? 'btn-danger' : 'btn-success'}`} onClick={() => handleToggleOpen(lot.id)}>
                        {lot.open ? 'Close Lot' : 'Open Lot'}
                      </button>
                      <button 
                        className={`btn btn-sm ${(lot.surgeActive || lot.isSurgeActive) ? 'btn-secondary' : 'btn-primary'}`} 
                        onClick={() => handleToggleSurge(lot.id, lot.open)}
                        style={{ opacity: lot.open ? 1 : 0.5, cursor: lot.open ? 'pointer' : 'not-allowed' }}
                      >
                        {(lot.surgeActive || lot.isSurgeActive) ? 'Disable Surge' : 'Enable Surge'}
                      </button>
                    </>
                  ) : (
                    <span className="badge badge-reserved" style={{ padding: '6px 12px' }}>Awaiting Admin Approval</span>
                  )}
                </div>
              </div>
            ))
          }
        </div>
        <div>
          {renderChart()}
        </div>
      </div>
    </>
  )

  const renderAdminDashboard = () => (
    <>
      <div className="grid-4 stagger-1" style={{ marginBottom: 28 }}>
        <div className="stat-card blue">
          <div className="stat-label">Platform Bookings</div>
          <div className="stat-value">{platformAnalytics?.totalBookings ?? '—'}</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-label">All Lots</div>
          <div className="stat-value">{platformAnalytics?.totalLots ?? lots.length}</div>
        </div>
        <div className="stat-card teal" style={{ position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="stat-label">Total Revenue</div>
            <button 
              onClick={handleDownloadReport} 
              style={{ background: 'rgba(20, 184, 166, 0.1)', border: '1px solid rgba(20, 184, 166, 0.2)', borderRadius: 4, padding: '4px 8px', color: 'var(--teal)', display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', fontSize: 11, fontWeight: 700, transition: 'var(--transition)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(20, 184, 166, 0.2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(20, 184, 166, 0.1)'}
              title="Download Revenue Report"
            >
              <Download size={12} /> CSV
            </button>
          </div>
          <div className="stat-value">₹{platformAnalytics?.totalRevenue?.toFixed(0) ?? '—'}</div>
        </div>
        <div className="stat-card violet">
          <div className="stat-label">Platform Health</div>
          <div className="stat-value">100%</div>
        </div>
      </div>
      
      {platformAnalytics && platformAnalytics.mostBookedCities && (
        <div className="grid-2 stagger-1" style={{ marginBottom: 28, alignItems: 'start' }}>
          <div className="glass-card">
            <div className="section-title"><MapPin size={16} style={{ color: 'var(--amber)' }} /> Most Booked Cities</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
              {Object.entries(platformAnalytics.mostBookedCities).sort((a,b)=>b[1]-a[1]).map(([city, count], idx) => (
                <div key={city} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>{idx+1}</div>
                    <span style={{ fontWeight: 600 }}>{city}</span>
                  </div>
                  <span className="badge badge-primary">{count} Bookings</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="glass-card">
            <div className="section-title"><Car size={16} style={{ color: 'var(--teal)' }} /> Vehicle Type Breakdown</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
              {Object.entries(platformAnalytics.vehicleTypeBreakdown).map(([type, count]) => (
                <div key={type} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <span style={{ fontWeight: 600 }}>{type === '2W' ? '🏍️ 2-Wheeler' : type === 'HEAVY' ? '🚛 Heavy' : '🚗 4-Wheeler'}</span>
                  <span className="badge badge-success">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      <div className="grid-2 stagger-2" style={{ alignItems: 'start', marginBottom: 24 }}>
        <div className="glass-card">
          <div className="section-title">Pending Lots for Approval</div>
          {pendingLots.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No pending lots at the moment.</p> : 
            <div className="grid-2">
              {pendingLots.map(lot => (
                <div key={lot.id} style={{ padding: 16, background: 'var(--bg-card2)', borderRadius: 12, border: '1px solid var(--border)', transition: 'var(--transition)' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-hover)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                  <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)' }}>{lot.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <MapPin size={12} /> {lot.city} · Manager: {usersMap[lot.managerId] || `ID #${lot.managerId}`}
                  </div>
                  <button className="btn btn-success" style={{ width: '100%', justifyContent: 'center' }} onClick={() => handleApprove(lot.id)}>
                    <CheckCircle size={16} /> Approve Lot
                  </button>
                </div>
              ))}
            </div>
          }
        </div>
        
        <div className="glass-card">
          <div className="section-title">Active Lots Management</div>
          {lots.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No active lots.</p> : 
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 340, overflowY: 'auto', paddingRight: 4 }}>
              {lots.map(lot => (
                <div key={lot.id} style={{ 
                  padding: 12, background: 'var(--bg-card2)', borderRadius: 10, border: '1px solid var(--border)', 
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'var(--transition)' 
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-hover)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>
                      {lot.name}
                      {!lot.open && <span style={{ marginLeft: 8, color: 'var(--red)', fontSize: 11 }}>CLOSED</span>}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Manager #{lot.managerId}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className={`btn btn-sm ${lot.open ? 'btn-danger' : 'btn-success'}`} onClick={() => handleToggleOpen(lot.id)}>
                      {lot.open ? 'Close' : 'Open'}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleSuspend(lot.id)}>
                      Suspend
                    </button>
                  </div>
                </div>
              ))}
            </div>
          }
        </div>
      </div>
      {renderChart()}
    </>
  )

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ 
              width: 52, height: 52, borderRadius: 14, 
              background: 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(245,158,11,0.05))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid rgba(245,158,11,0.2)'
            }}>
              <Activity size={28} color="var(--amber)" />
            </div>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>Dashboard</h1>
              <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>Welcome back, <strong style={{ color: 'var(--accent-bright)' }}>{user?.fullName || user?.email}</strong> · Real-time parking overview</p>
            </div>
          </div>
        </div>
      </div>

      {user?.role === 'DRIVER' && renderDriverDashboard()}
      {user?.role === 'MANAGER' && renderManagerDashboard()}
      {user?.role === 'ADMIN' && renderAdminDashboard()}
      {(!user?.role || (user.role !== 'DRIVER' && user.role !== 'MANAGER' && user.role !== 'ADMIN')) && renderDriverDashboard()}
    </div>
  )
}
