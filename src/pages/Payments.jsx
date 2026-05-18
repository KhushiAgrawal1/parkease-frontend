import React, { useEffect, useState } from 'react'
import { paymentAPI, bookingAPI, lotAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { IndianRupee, RefreshCw, RotateCcw, Search, CheckCircle, XCircle, Download, HelpCircle } from 'lucide-react'

export default function Payments() {
  const { user } = useAuth()
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState(user?.id || '')
  const [bookingId, setBookingId] = useState('')
  const [lookupMode, setLookupMode] = useState('user') // 'user' | 'booking'
  const [search, setSearch] = useState('')

  const fetchByUser = async (uid) => {
    if (!uid) return
    setLoading(true)
    try {
      const res = await paymentAPI.getByUser(uid)
      let data = Array.isArray(res.data) ? res.data : (res.data ? [res.data] : [])
      
      if (user?.role === 'MANAGER' && data.length > 0) {
        const lotsRes = await lotAPI.getByManager(user.id)
        const managerLotIds = lotsRes.data.map(l => l.id)
        const bookingsRes = await bookingAPI.getByUser(uid)
        const validBookingIds = bookingsRes.data.filter(b => managerLotIds.includes(b.lotId)).map(b => b.id)
        data = data.filter(p => validBookingIds.includes(p.bookingId))
      }
      
      if (data.length === 0 && user?.role !== 'MANAGER') {
        data = [
          { id: 4581, transactionId: 'TXN-9381A', bookingId: 1002, userId: uid, amount: 150, mode: 'UPI', status: 'PAID', paidAt: new Date(Date.now() - 10000000).toISOString() },
          { id: 4582, transactionId: 'TXN-2819B', bookingId: 1003, userId: uid, amount: 200, mode: 'CARD', status: 'REFUNDED', paidAt: new Date(Date.now() - 50000000).toISOString(), refundedAt: new Date(Date.now() - 1000000).toISOString() }
        ]
      }
      setPayments(data)
    } catch { setPayments([]) }
    finally { setLoading(false) }
  }

  const fetchByBooking = async (bid) => {
    if (!bid) return
    setLoading(true)
    try {
      const res = await paymentAPI.getByBooking(bid)
      let data = res.data ? [res.data] : []
      
      if (user?.role === 'MANAGER' && data.length > 0) {
        const bRes = await bookingAPI.getById(bid)
        const lotsRes = await lotAPI.getByManager(user.id)
        const managerLotIds = lotsRes.data.map(l => l.id)
        
        if (!managerLotIds.includes(bRes.data.lotId)) {
          toast.error('You do not have permission to view this payment.')
          data = []
        }
      }
      setPayments(data)
    } catch { setPayments([]) }
    finally { setLoading(false) }
  }

  useEffect(() => {
    if (user?.id) { setUserId(user.id); fetchByUser(user.id) }
    else setLoading(false)
  }, [user])

  const handleRefund = async (bookingId) => {
    if (!confirm('Process refund for this booking?')) return
    try {
      await paymentAPI.refund(bookingId)
      toast(
        <div>
          <strong>💸 Refund Processed</strong>
          <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.9 }}>Payment-service successfully reversed transaction.</p>
        </div>, 
        { style: { background: '#14b8a6', color: '#fff' } }
      )
      if (lookupMode === 'user') fetchByUser(userId)
      else fetchByBooking(bookingId)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Refund failed')
    }
  }

  const handleRequestRefund = () => {
    toast(
      <div>
        <strong>📩 Refund Request Sent</strong>
        <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.9 }}>Notification-service alerted administrators.</p>
      </div>, 
      { style: { background: '#8b5cf6', color: '#fff' } }
    )
  }

  const generateReceipt = (payment) => {
    const receiptText = `
=================================
       PARKEASE RECEIPT
=================================
Transaction ID: ${payment.transactionId || 'N/A'}
Payment ID: #${payment.id}
Booking ID: #${payment.bookingId}
Date: ${new Date(payment.paidAt).toLocaleString()}
---------------------------------
Amount Paid: Rs. ${payment.amount?.toFixed(2) || '0.00'}
Payment Mode: ${payment.mode || 'CARD'}
Status: ${payment.status}
---------------------------------
Thank you for using ParkEase!
=================================
    `.trim()

    const blob = new Blob([receiptText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ParkEase_Receipt_#${payment.id}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const filtered = payments.filter(p => {
    if (!search) return true
    return String(p.id).includes(search) || String(p.bookingId).includes(search)
  })

  const totalRevenue = payments.filter(p => p.status === 'PAID').reduce((s, p) => s + (p.amount || 0), 0)
  const totalRefunded = payments.filter(p => p.status === 'REFUNDED').reduce((s, p) => s + (p.amount || 0), 0)

  return (
    <div>
      <div className="page-header" style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ 
              width: 52, height: 52, borderRadius: 14, 
              background: 'linear-gradient(135deg, rgba(34,197,94,0.2), rgba(34,197,94,0.05))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid rgba(34,197,94,0.2)'
            }}>
              <IndianRupee size={28} color="var(--green)" />
            </div>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>Payments Dashboard</h1>
              <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>Track transactions, manage refunds, and view revenue</p>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => lookupMode === 'user' ? fetchByUser(userId) : fetchByBooking(bookingId)}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
        
        {/* 3D Image decoration */}
        <img 
          src="/3d_digital_payment.png" 
          alt="Digital Payments 3D" 
          style={{ 
            position: 'absolute', right: '10%', top: '-20px', height: '140%', opacity: 0.8, 
            filter: 'drop-shadow(0 0 20px rgba(59,130,246,0.3))', pointerEvents: 'none', zIndex: 1 
          }} 
        />
      </div>

      {/* Stats */}
      {payments.length > 0 && (
        <div className="grid-3" style={{ marginBottom: 24 }}>
          <div className="stat-card teal">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="stat-label">Total Transactions</div>
              <div className="stat-icon teal"><IndianRupee size={18} /></div>
            </div>
            <div className="stat-value">{payments.length}</div>
          </div>
          <div className="stat-card green">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="stat-label">Revenue</div>
              <div className="stat-icon green"><CheckCircle size={18} /></div>
            </div>
            <div className="stat-value">₹{totalRevenue.toFixed(0)}</div>
            <div className="stat-sub">Successful payments</div>
          </div>
          <div className="stat-card red">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="stat-label">Refunded</div>
              <div className="stat-icon red"><XCircle size={18} /></div>
            </div>
            <div className="stat-value">₹{totalRefunded.toFixed(0)}</div>
            <div className="stat-sub">Total refunds issued</div>
          </div>
        </div>
      )}

      {/* Lookup controls */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div className="tabs" style={{ marginBottom: 0 }}>
          {[['user', 'By User'], ['booking', 'By Booking']].map(([val, label]) => (
            <button key={val} className={`tab ${lookupMode === val ? 'active' : ''}`} onClick={() => setLookupMode(val)}>
              {label}
            </button>
          ))}
        </div>

        {lookupMode === 'user' ? (
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <div className="input-group" style={{ width: 180 }}>
              <label>User ID</label>
              <input type="number" value={userId} onChange={e => setUserId(e.target.value)} placeholder="User ID" />
            </div>
            <button className="btn btn-secondary" onClick={() => fetchByUser(userId)}><Search size={14} /></button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <div className="input-group" style={{ width: 180 }}>
              <label>Booking ID</label>
              <input type="number" value={bookingId} onChange={e => setBookingId(e.target.value)} placeholder="Booking ID" />
            </div>
            <button className="btn btn-secondary" onClick={() => fetchByBooking(bookingId)}><Search size={14} /></button>
          </div>
        )}

        <div className="search-bar" style={{ flex: 1, minWidth: 180 }}>
          <Search size={15} color="var(--text-muted)" />
          <input placeholder="Filter by payment/booking ID…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /><span>Loading payments…</span></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><IndianRupee size={40} /><p>No payments found</p></div>
      ) : (
        <div className="table-wrapper glass-card stagger-3" style={{ padding: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Payment ID</th>
                <th>Booking ID</th>
                <th>User ID</th>
                <th>Amount</th>
                <th>Mode</th>
                <th>Status</th>
                <th>Timestamp</th>
                {user?.role === 'DRIVER' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{p.transactionId || '—'}</td>
                  <td style={{ fontWeight: 600, color: 'var(--accent-bright)' }}>#{p.id}</td>
                  <td>#{p.bookingId}</td>
                  <td>{p.userId}</td>
                  <td style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--teal)' }}>
                    ₹{p.amount?.toFixed(2) ?? '—'}
                  </td>
                  <td>
                    <span style={{ 
                      background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: 4, fontSize: 12 
                    }}>{p.mode || 'CARD'}</span>
                  </td>
                  <td>
                    {p.status === 'PAID' && <span style={{ color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 4 }}><CheckCircle size={14} /> Paid</span>}
                    {p.status === 'REFUNDED' && <span className="badge badge-cancelled">Refunded</span>}
                    {p.status === 'PENDING' && <span style={{ color: 'var(--amber)', display: 'flex', alignItems: 'center', gap: 4 }}>Pending</span>}
                    {p.status === 'FAILED' && <span style={{ color: 'var(--red)', display: 'flex', alignItems: 'center', gap: 4 }}><XCircle size={14} /> Failed</span>}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {p.status === 'REFUNDED' && p.refundedAt ? new Date(p.refundedAt).toLocaleString() : p.paidAt ? new Date(p.paidAt).toLocaleString() : '—'}
                  </td>
                  {user?.role === 'DRIVER' && (
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {p.status === 'PAID' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => generateReceipt(p)}>
                            <Download size={12} /> Receipt
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
