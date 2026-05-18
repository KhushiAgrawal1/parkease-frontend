import React, { useEffect, useState } from 'react'
import { bookingAPI, lotAPI, spotAPI, vehicleAPI, paymentAPI, adminAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import {
  Plus, Search, RefreshCw, LogIn, LogOut, X,
  Eye, RotateCcw, Filter, CalendarCheck, MapPin, AlertTriangle
} from 'lucide-react'

function StatusBadge({ status }) {
  return <span className={`badge badge-${status?.toLowerCase()}`}>{status}</span>
}

function BookingModal({ open, onClose, lots, onCreated }) {
  const { user } = useAuth()
  const [form, setForm] = useState({ userId: user?.id || '', lotId: '', spotId: '', vehicleId: '', bookingType: 'PRE_BOOKING', startTime: '' })
  const [spots, setSpots] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [usersList, setUsersList] = useState([])
  const [loading, setLoading] = useState(false)
  const [filteredLots, setFilteredLots] = useState([])

  useEffect(() => {
    setFilteredLots(lots)
  }, [lots])

  const handleGPS = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser')
      return
    }
    const toastId = toast.loading('Finding nearest lots...')
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords
          const res = await lotAPI.search({ lat: latitude, lng: longitude, radius: 10.0 })
          if (res.data.length > 0) {
            setFilteredLots(res.data)
            setForm(f => ({ ...f, lotId: res.data[0].id, spotId: '' }))
            toast.success(`Found ${res.data.length} lot(s) near you`, { id: toastId })
          } else {
            setFilteredLots(lots)
            toast.error('No parking lots found near your location', { id: toastId })
          }
        } catch (err) {
          toast.error('Failed to search nearby lots', { id: toastId })
        }
      },
      () => toast.error('Location access denied', { id: toastId })
    )
  }

  useEffect(() => {
    if (user?.id && open) {
      setForm(f => ({ ...f, userId: user.id }))
    }
  }, [user, open])

  useEffect(() => {
    if (user?.role === 'ADMIN' || user?.role === 'MANAGER') {
      adminAPI.getUsers().then(r => setUsersList(r.data)).catch(() => {})
    }
  }, [user])

  useEffect(() => {
    if (form.userId) {
      vehicleAPI.getByUser(form.userId)
        .then(r => setVehicles(r.data))
        .catch(() => setVehicles([]))
    } else {
      setVehicles([])
    }
  }, [form.userId])

  useEffect(() => {
    if (form.lotId) {
      spotAPI.getAvailable(form.lotId).then(r => setSpots(r.data)).catch(() => setSpots([]))
    } else {
      setSpots([])
    }
  }, [form.lotId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!form.userId || form.userId === '0') return toast.error("User not identified. Please re-login.")
    if (!form.lotId) return toast.error("Please select a parking lot")
    if (!form.spotId) return toast.error("Please select a spot")
    if (!form.vehicleId) return toast.error("Please select a vehicle")
    
    setLoading(true)
    try {
      const payload = {
        userId: Number(form.userId),
        lotId: Number(form.lotId),
        spotId: Number(form.spotId),
        vehicleId: Number(form.vehicleId),
        bookingType: form.bookingType,
        startTime: form.bookingType === 'PRE_BOOKING' && form.startTime ? form.startTime + ':00' : undefined,
      }
      await bookingAPI.create(payload)
      toast.success('Spot reserved successfully!')
      onCreated()
      handleClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create booking')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    onClose()
    setForm({ userId: user?.id || '', lotId: '', spotId: '', vehicleId: '', bookingType: 'PRE_BOOKING', startTime: '' })
  }

  if (!open) return null
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h2>New Booking</h2>
          <button className="modal-close" onClick={handleClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          {user?.role !== 'DRIVER' && (
            <div className="input-group">
              <label>Select User</label>
              <select value={form.userId} onChange={e => setForm(f => ({ ...f, userId: e.target.value }))} required>
                <option value="">Select a user</option>
                {usersList.map(u => <option key={u.id} value={u.id}>{u.fullName || u.email}</option>)}
              </select>
            </div>
          )}
          <div className="input-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ margin: 0 }}>Parking Lot</label>
              <button type="button" onClick={handleGPS} style={{ 
                background: 'none', border: 'none', color: 'var(--accent)', 
                fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, 
                cursor: 'pointer', padding: 0, fontWeight: 600 
              }}>
                <MapPin size={12} /> Find Nearest
              </button>
            </div>
            <select value={form.lotId} onChange={e => setForm(f => ({ ...f, lotId: e.target.value, spotId: '' }))} required>
              <option value="">Select a lot</option>
              {filteredLots.map(l => <option key={l.id} value={l.id}>{l.name} – {l.city}</option>)}
            </select>
          </div>
          <div className="input-group">
            <label>Available Spot</label>
            <select value={form.spotId} onChange={e => setForm(f => ({ ...f, spotId: e.target.value }))} required disabled={!form.lotId}>
              <option value="">Select a spot</option>
              {spots.map(s => <option key={s.id} value={s.id}>{s.spotNumber}</option>)}
            </select>
          </div>
          <div className="input-group">
            <label>Vehicle</label>
            <select value={form.vehicleId} onChange={e => setForm(f => ({ ...f, vehicleId: e.target.value }))} required>
              <option value="">Select vehicle</option>
              {vehicles.map(v => <option key={v.id} value={v.id}>{v.licensePlate} ({v.type})</option>)}
            </select>
          </div>
          <div className="input-group">
            <label>Booking Type</label>
            <select value={form.bookingType} onChange={e => setForm(f => ({ ...f, bookingType: e.target.value }))}>
              <option value="PRE_BOOKING">Pre-Booking</option>
              <option value="WALK_IN">Walk-In</option>
            </select>
          </div>
          {form.bookingType === 'PRE_BOOKING' && (
            <div className="input-group">
              <label>Start Time</label>
              <input 
                type="datetime-local" 
                value={form.startTime} 
                onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} 
                min={new Date().toISOString().slice(0, 16)} 
                required 
              />
            </div>
          )}
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={handleClose} style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? <><div className="spinner" style={{ width: 14, height: 14 }} />Creating...</> : 'Create Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function PaymentModal({ booking, onClose, onPaid }) {
  const [loading, setLoading] = useState(false)

  const handlePay = async () => {
    setLoading(true)
    try {
      // 1. Create Order on Backend
      const orderData = { bookingId: booking.id, amount: booking.totalAmount }
      const orderRes = await paymentAPI.createOrder(orderData)
      const order = orderRes.data

      // 2. Open Razorpay Checkout
      const options = {
        key: 'rzp_test_SkatxKYW5Fpru6', // Test API Key
        amount: order.amount * 100, // paise
        currency: 'INR',
        name: 'ParkEase',
        description: 'Parking Fee for Booking #' + booking.id,
        order_id: order.razorpayOrderId,
        prefill: {
          name: 'Test Driver',
          email: 'driver@parkease.com',
          contact: '9999999999'
        },
        handler: async function (response) {
          try {
            // 3. Verify Payment Signature
            await paymentAPI.verify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            })
            
            // 4. Update Booking Status
            await bookingAPI.pay(booking.id)
            toast.success('Payment verified successfully!')
            onPaid(booking.id)
            onClose()
          } catch (err) {
            toast.error('Payment verification failed!')
          }
        },
        theme: {
          color: '#3b82f6'
        }
      }

      const rzp1 = new window.Razorpay(options)
      rzp1.on('payment.failed', function (response){
        toast.error('Payment failed: ' + response.error.description)
      })
      rzp1.open()

    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to initialize payment')
    } finally {
      setLoading(false)
    }
  }

  if (!booking) return null

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h2>Checkout Payment</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div style={{ padding: '20px 0', textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>₹{booking.totalAmount || 0}</div>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Final amount due for Booking #{booking.id}</p>
          
          <div style={{ background: 'rgba(59,130,246,0.1)', padding: 16, borderRadius: 8, marginBottom: 24, fontSize: 13, color: 'var(--text-secondary)' }}>
            This will open the official Razorpay secure checkout.
          </div>

          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handlePay} disabled={loading}>
            {loading ? <><div className="spinner" style={{ width: 14, height: 14 }} />Connecting to Razorpay...</> : 'Pay with Razorpay'}
          </button>
        </div>
      </div>
    </div>
  )
}

function DetailsModal({ booking, onClose }) {
  const [details, setDetails] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    bookingAPI.getDetails(booking.id)
      .then(r => setDetails(r.data))
      .catch(() => toast.error('Could not load details'))
      .finally(() => setLoading(false))
  }, [booking.id])

  const handleDownloadReceipt = () => {
    if (!details) return;
    
    const printWindow = window.open('', '_blank');
    const html = `
      <html>
        <head>
          <title>Parking Receipt - #${booking.id}</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #333; max-width: 600px; margin: 0 auto; }
            h1 { color: #2563eb; margin: 0 0 10px 0; }
            .header { border-bottom: 2px solid #eee; padding-bottom: 20px; margin-bottom: 20px; text-align: center; }
            .row { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 14px; padding: 8px 0; border-bottom: 1px dashed #eee; }
            .total { font-size: 18px; font-weight: bold; border-top: 2px solid #333; padding-top: 12px; margin-top: 20px; display: flex; justify-content: space-between; }
            .footer { text-align: center; margin-top: 40px; font-size: 12px; color: #888; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>ParkEase</h1>
            <div>Parking Receipt</div>
          </div>
          <div class="row"><span>Booking ID:</span> <strong>#${booking.id}</strong></div>
          <div class="row"><span>Status:</span> <strong>${details.booking?.status || 'N/A'}</strong></div>
          <div class="row"><span>Date:</span> <strong>${new Date().toLocaleDateString()}</strong></div>
          <div class="row"><span>Spot:</span> <strong>${details.spot?.spotNumber || 'N/A'}</strong></div>
          <div class="row"><span>Duration:</span> <strong>${details.booking?.startTime ? new Date(details.booking.startTime).toLocaleString() : 'N/A'} to ${details.booking?.actualCheckOutTime ? new Date(details.booking.actualCheckOutTime).toLocaleString() : (details.booking?.endTime ? new Date(details.booking.endTime).toLocaleString() : 'N/A')}</strong></div>
          
          <div class="total"><span>Total Amount:</span> <span>Rs. ${details.payment?.amount || booking.totalAmount || 0}</span></div>
          <div class="row" style="border:none"><span>Payment Status:</span> <strong>${details.payment?.status === 'PAID' ? 'Success' : 'Pending'}</strong></div>
          
          <div class="footer">
            Thank you for choosing ParkEase!<br/>
            This is a computer generated receipt and does not require a physical signature.
          </div>
          <script>
            window.onload = () => { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  }

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h2>Booking #{booking.id} Details</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        {loading ? <div className="loading"><div className="spinner" /></div> : details ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Section title="Booking">
              <Row label="Status"><StatusBadge status={details.booking?.status} /></Row>
              <Row label="Type"><span className="badge badge-primary">{details.booking?.bookingType || 'PRE_BOOKING'}</span></Row>
              <Row label="Start">{details.booking?.startTime ? new Date(details.booking.startTime).toLocaleString() : '—'}</Row>
              {details.booking?.endTime && (
                <Row label="Est. End">{new Date(details.booking.endTime).toLocaleString()}</Row>
              )}
              {details.booking?.actualCheckOutTime && (
                <Row label="Checked Out">{new Date(details.booking.actualCheckOutTime).toLocaleString()}</Row>
              )}
            </Section>
            <Section title="Spot">
              <Row label="Spot #">{details.spot?.spotNumber || '—'}</Row>
              <Row label="Status"><span className={`badge badge-${details.spot?.status?.toLowerCase()}`}>{details.spot?.status}</span></Row>
            </Section>
            <Section title="Payment">
              <Row label="Amount">₹{details.payment?.amount ?? booking.totalAmount ?? '—'}</Row>
              <Row label="Success">{details.payment?.status === 'PAID' ? '✅ Yes' : '❌ No'}</Row>
              <Row label="Refunded">{details.payment?.status === 'REFUNDED' ? '✅ Yes' : '—'}</Row>
            </Section>
            
            <button className="btn btn-primary" onClick={handleDownloadReceipt} style={{ justifyContent: 'center', marginTop: 10 }}>
              Download PDF Receipt
            </button>
          </div>
        ) : <p style={{ color: 'var(--text-muted)' }}>No details available.</p>}
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 10, padding: 14, border: '1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10 }}>{title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>{children}</div>
    </div>
  )
}
function Row({ label, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
      <span style={{ color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{children}</span>
    </div>
  )
}

export default function Bookings() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [lots, setLots] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [showModal, setShowModal] = useState(false)
  const [detailsBooking, setDetailsBooking] = useState(null)
  const [payingBooking, setPayingBooking] = useState(null)
  const [tab, setTab] = useState('all') // 'all' | 'mine'
  const [usersMap, setUsersMap] = useState({})
  const [spotsMap, setSpotsMap] = useState({})
  const [vehiclesMap, setVehiclesMap] = useState({})

  const showAutoCancelToast = (bookingId, reason) => {
    toast.custom((t) => (
      <div style={{
        background: 'rgba(15, 23, 42, 0.95)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(239, 68, 68, 0.3)',
        padding: '16px 20px',
        borderRadius: '16px',
        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5), 0 0 40px rgba(239, 68, 68, 0.15)',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        maxWidth: '380px',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        opacity: t.visible ? 1 : 0,
        transform: t.visible ? 'translateY(0)' : 'translateY(20px)',
        fontFamily: 'var(--font-body)'
      }}>
        <div style={{
          width: 42, height: 42, borderRadius: '12px',
          background: 'linear-gradient(135deg, #ef4444, #dc2626)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(239, 68, 68, 0.4)',
          flexShrink: 0
        }}>
          <AlertTriangle size={20} color="#fff" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#fca5a5', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>⚠️ Auto-Cancellation Triggered</span>
          </div>
          <div style={{ fontSize: 12, marginTop: 4, color: '#cbd5e1', lineHeight: 1.4 }}>
            Booking <strong style={{ color: '#fff' }}>#{bookingId}</strong> has been cancelled due to <strong style={{ color: '#ef4444' }}>{reason}</strong> (2-min limit).
          </div>
        </div>
        <button 
          onClick={() => toast.dismiss(t.id)} 
          style={{
            background: 'none', border: 'none', color: '#94a3b8', 
            cursor: 'pointer', padding: 4, display: 'flex', 
            alignItems: 'center', justifyContent: 'center',
            borderRadius: '50%', transition: 'background 0.2s'
          }}
        >
          <X size={14} />
        </button>
      </div>
    ), { id: `auto-cancel-${bookingId}`, duration: 6000 })
  }

  const fetchBookings = async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const promises = [
        user?.role === 'DRIVER' ? bookingAPI.getByUser(user.id) : bookingAPI.getAll(),
        user?.role === 'MANAGER' ? lotAPI.getByManager(user.id) : lotAPI.getAll()
      ]
      
      if (user?.role === 'ADMIN' || user?.role === 'MANAGER') {
        promises.push(adminAPI.getUsers().catch(() => ({ data: [] })))
      } else {
        promises.push(Promise.resolve({ data: [user] }))
      }

      const [allRes, lotsRes, usersRes] = await Promise.all(promises)
      
      const managerLotIds = lotsRes.data.map(l => l.id)
      let filteredBookings = allRes.data
      if (user?.role === 'MANAGER') {
        filteredBookings = allRes.data.filter(b => managerLotIds.includes(b.lotId))
      }
      
      setLots(lotsRes.data)
      
      // 🔥 Proactive Auto-Cancellation Check
      const now = new Date()
      let updatedSome = false
      for (const b of filteredBookings) {
        if (b.status === 'PENDING_PAYMENT' && b.bookingType === 'PRE_BOOKING' && b.createdAt) {
          const createdTime = new Date(b.createdAt)
          if (now - createdTime > 120000) { // 2 minutes
            try {
              await bookingAPI.cancel(b.id)
              showAutoCancelToast(b.id, 'unpaid deposit')
              updatedSome = true
            } catch (err) {
              console.error("Auto-cancel failed", err)
            }
          }
        }
        else if (b.status === 'RESERVED' && b.startTime) {
          const startTime = new Date(b.startTime)
          if (now - startTime > 120000) { // 2 minutes past start time
            try {
              await bookingAPI.cancel(b.id)
              showAutoCancelToast(b.id, 'no-show check-in')
              updatedSome = true
            } catch (err) {
              console.error("Auto-cancel failed", err)
            }
          }
        }
      }

      if (updatedSome) {
        const freshRes = await (user?.role === 'DRIVER' ? bookingAPI.getByUser(user.id) : bookingAPI.getAll())
        filteredBookings = freshRes.data
        if (user?.role === 'MANAGER') {
          filteredBookings = freshRes.data.filter(b => managerLotIds.includes(b.lotId))
        }
      }

      setBookings(filteredBookings)
      
      const uMap = {}
      usersRes.data.forEach(u => { uMap[u.id] = u.fullName || u.email })
      setUsersMap(uMap)

      const uniqueLots = [...new Set(filteredBookings.map(b => b.lotId))]
      const uniqueUsers = [...new Set(filteredBookings.map(b => b.userId))]

      const spotPromises = uniqueLots.map(id => spotAPI.getByLot(id).catch(() => ({ data: [] })))
      const vehiclePromises = uniqueUsers.map(id => vehicleAPI.getByUser(id).catch(() => ({ data: [] })))

      const spotsResults = await Promise.all(spotPromises)
      const vehiclesResults = await Promise.all(vehiclePromises)

      const sMap = {}
      spotsResults.forEach(res => {
        res.data.forEach(s => { sMap[s.id] = s.spotNumber })
      })
      setSpotsMap(sMap)

      const vMap = {}
      vehiclesResults.forEach(res => {
        res.data.forEach(v => { vMap[v.id] = v.licensePlate })
      })
      setVehiclesMap(vMap)
    } catch { toast.error('Failed to load bookings') }
    finally { if (!silent) setLoading(false) }
  }

  const handlePaymentComplete = (bookingId) => {
    setPayingBooking(null)
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'COMPLETED' } : b))
    fetchBookings()
    setDetailsBooking({ id: bookingId }) // Automatically open details/receipt after payment
  }

  useEffect(() => { 
    fetchBookings() 
    const interval = setInterval(() => fetchBookings(true), 10000)
    return () => clearInterval(interval)
  }, [])

  const handleAction = async (action, id) => {
    try {
      if (action === 'checkin') { 
        await bookingAPI.checkIn(id); 
        toast.success(
          <div>
            <strong>🚗 Check-in Logged!</strong>
            <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.9 }}>Booking-service initiated live timer.</p>
          </div>, 
          { style: { background: '#16a34a', color: '#fff' } }
        ) 
      }
      else if (action === 'checkout') { 
        await bookingAPI.checkOut(id); 
        toast.success(
          <div>
            <strong>💳 Check-out Complete</strong>
            <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.9 }}>Booking-service generated final invoice.</p>
          </div>, 
          { style: { background: '#2563eb', color: '#fff' } }
        ) 
      }
      else if (action === 'cancel') { 
        const b = bookings.find(x => x.id === id)
        await bookingAPI.cancel(id); 
        if (b && b.status === 'RESERVED') {
          toast(
            <div>
              <strong>💸 Booking Cancelled & Refunded</strong>
              <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.9 }}>Refund has been automatically processed to your account.</p>
            </div>, 
            { style: { background: '#10b981', color: '#fff' } }
          )
        } else {
          toast.success('Booking cancelled successfully.')
        }
      }
      else if (action === 'retry') { await bookingAPI.retryPayment(id); toast.success('Payment retried') }
      else if (action === 'refund') { 
        await bookingAPI.refund(id); 
        toast(
          <div>
            <strong>💸 Refund Processed</strong>
            <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.9 }}>Payment-service successfully reversed transaction.</p>
          </div>, 
          { style: { background: '#14b8a6', color: '#fff' } }
        ) 
      }
      fetchBookings()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed')
    }
  }

  const displayed = bookings
    .filter(b => tab === 'mine' ? String(b.userId) === String(user?.id) : true)
    .filter(b => filterStatus === 'ALL' ? true : b.status === filterStatus)
    .filter(b => {
      if (!search) return true
      return String(b.id).includes(search) || String(b.userId).includes(search) || String(b.spotId).includes(search)
    })

  const statuses = ['ALL', 'PENDING_PAYMENT', 'RESERVED', 'ACTIVE', 'COMPLETED', 'CANCELLED', 'FAILED']

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ 
              width: 52, height: 52, borderRadius: 14, 
              background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(59,130,246,0.05))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid rgba(59,130,246,0.2)'
            }}>
              <CalendarCheck size={28} color="var(--accent-bright)" />
            </div>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>Bookings</h1>
              <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>Manage parking reservations · {bookings.length} total</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={fetchBookings}><RefreshCw size={14} /></button>
            <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
              <Plus size={14} /> New Booking
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
          <Search size={15} color="var(--text-muted)" />
          <input placeholder="Search by booking ID, user, spot…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="tabs" style={{ marginBottom: 0 }}>
          {['all', 'mine'].map(t => (
            <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'all' ? 'All Bookings' : 'My Bookings'}
            </button>
          ))}
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)', padding: '8px 12px', color: 'var(--text-primary)',
            fontFamily: 'var(--font-body)', fontSize: 13, cursor: 'pointer',
          }}
        >
          {statuses.map(s => <option key={s} value={s}>{s === 'ALL' ? 'All Statuses' : s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /><span>Loading bookings…</span></div>
      ) : (
        <div className="table-wrapper glass-card stagger-3" style={{ padding: 0 }}>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>User Name</th>
                <th>Lot Name</th>
                <th>Spot Name</th>
                <th>Vehicle Plate</th>
                <th>Status</th>
                <th>Start Time</th>
                <th>End / Checkout</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayed.length === 0 ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  No bookings found
                </td></tr>
              ) : displayed.map(b => (
                <tr key={b.id}>
                  <td style={{ fontWeight: 600, color: 'var(--accent-bright)' }}>#{b.id}</td>
                  <td style={{ fontWeight: 500 }}>{usersMap[b.userId] || `ID: ${b.userId}`}</td>
                  <td>{lots.find(l => l.id === b.lotId)?.name || b.lotId}</td>
                  <td>{spotsMap[b.spotId] || b.spotId}</td>
                  <td><span className="badge badge-primary">{vehiclesMap[b.vehicleId] || b.vehicleId}</span></td>
                  <td><StatusBadge status={b.status} /></td>
                  <td style={{ fontSize: 12 }}>{b.startTime ? new Date(b.startTime).toLocaleString() : '—'}</td>
                  <td style={{ fontSize: 12 }}>{b.actualCheckOutTime ? new Date(b.actualCheckOutTime).toLocaleString() : (b.endTime ? new Date(b.endTime).toLocaleString() : '—')}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setDetailsBooking(b)} title="View Details">
                        <Eye size={12} />
                      </button>
                      {b.status === 'PENDING_PAYMENT' && (
                        <button className="btn btn-primary btn-sm" onClick={() => setPayingBooking(b)} title="Pay Now">
                          Pay Now
                        </button>
                      )}
                      {b.status === 'RESERVED' && (
                        <button className="btn btn-success btn-sm" onClick={() => handleAction('checkin', b.id)}>
                          Check In
                        </button>
                      )}
                      {b.status === 'ACTIVE' && (
                        <button className="btn btn-primary btn-sm" onClick={() => handleAction('checkout', b.id)}>
                          Check Out
                        </button>
                      )}
                      {(b.status === 'PENDING_PAYMENT' || b.status === 'RESERVED' || b.status === 'ACTIVE') && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleAction('cancel', b.id)} title="Cancel">
                          <X size={12} /> Cancel
                        </button>
                      )}
                      {b.status === 'CANCELLED' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleAction('refund', b.id)} title={user?.role === 'DRIVER' ? "Retry Refund" : "Force Refund"}>
                          {user?.role === 'DRIVER' ? "Retry Refund" : "Force Refund"}
                        </button>
                      )}
                      {b.status === 'FAILED' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleAction('retry', b.id)} title="Retry Payment">
                          <RotateCcw size={12} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <BookingModal open={showModal} onClose={() => setShowModal(false)} lots={lots} onCreated={fetchBookings} />
      {detailsBooking && <DetailsModal booking={detailsBooking} onClose={() => setDetailsBooking(null)} />}
      <PaymentModal booking={payingBooking} onClose={() => setPayingBooking(null)} onPaid={handlePaymentComplete} />
    </div>
  )
}
