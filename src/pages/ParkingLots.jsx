import React, { useEffect, useState } from 'react'
import { lotAPI, adminAPI, spotAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Plus, MapPin, X, RefreshCw, Building2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function LotModal({ open, onClose, onCreated }) {
  const { user } = useAuth()
  const [form, setForm] = useState({ name: '', city: '', address: '', landmark: '', latitude: '', longitude: '', totalSpots: '', managerId: '' })
  const [loading, setLoading] = useState(false)
  const [managers, setManagers] = useState([])

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      adminAPI.getUsers()
        .then(res => setManagers(res.data.filter(u => u.role === 'MANAGER')))
        .catch(() => {})
    }
  }, [user])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const selectedManagerId = user?.role === 'ADMIN' ? Number(form.managerId) : user?.id
      await lotAPI.create({ 
        ...form, 
        totalSpots: Number(form.totalSpots), 
        managerId: selectedManagerId,
        latitude: form.latitude ? parseFloat(form.latitude) : null,
        longitude: form.longitude ? parseFloat(form.longitude) : null
      })
      toast.success('Parking lot created!')
      onCreated()
      onClose()
      setForm({ name: '', city: '', address: '', landmark: '', latitude: '', longitude: '', totalSpots: '', managerId: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create lot')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h2>Add Parking Lot</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="input-group">
            <label>Lot Name</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Central Parking Hub" required />
          </div>
          <div className="input-group">
            <label>City</label>
            <input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="e.g. Bhopal" required />
          </div>
          <div className="input-group">
            <label>Address</label>
            <input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="e.g. 123 Main St" />
          </div>
          <div className="input-group">
            <label>Landmark</label>
            <input value={form.landmark} onChange={e => setForm(f => ({ ...f, landmark: e.target.value }))} placeholder="e.g. Near City Center" />
          </div>
          <div className="input-group">
            <label>Latitude (Optional)</label>
            <input type="number" step="0.000001" value={form.latitude} onChange={e => setForm(f => ({ ...f, latitude: e.target.value }))} placeholder="e.g. 23.2599" />
          </div>
          <div className="input-group">
            <label>Longitude (Optional)</label>
            <input type="number" step="0.000001" value={form.longitude} onChange={e => setForm(f => ({ ...f, longitude: e.target.value }))} placeholder="e.g. 77.4126" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 10, gridColumn: '1 / -1' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => {
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                  (pos) => {
                    setForm(f => ({ ...f, latitude: pos.coords.latitude, longitude: pos.coords.longitude }));
                    toast.success('GPS location captured!');
                  },
                  () => toast.error('Failed to get GPS location')
                )
              }
            }}>
              <MapPin size={14} /> Use My Current GPS Location
            </button>
          </div>
          <div className="input-group">
            <label>Total Spots</label>
            <input type="number" value={form.totalSpots} onChange={e => setForm(f => ({ ...f, totalSpots: e.target.value }))} placeholder="e.g. 50" min="1" required />
          </div>
          {user?.role === 'ADMIN' && (
            <div className="input-group">
              <label>Assign Manager</label>
              <select value={form.managerId} onChange={e => setForm(f => ({ ...f, managerId: e.target.value }))} required>
                <option value="">Select a Manager</option>
                {managers.map(m => <option key={m.id} value={m.id}>{m.fullName || m.email}</option>)}
              </select>
            </div>
          )}
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? <><div className="spinner" style={{ width: 14, height: 14 }} />Creating...</> : 'Create Lot'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function MiniSpotGrid({ lotId }) {
  const [spots, setSpots] = useState([])
  useEffect(() => {
    spotAPI.getByLot(lotId).then(res => setSpots(res.data)).catch(() => {})
  }, [lotId])

  if (!spots || spots.length === 0) return <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 12 }}>No spots configured</div>

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 16 }}>
      {spots.map(spot => (
        <div key={spot.id} title={`Spot ${spot.spotNumber} - ${spot.status}`} style={{
          width: 14, height: 14, borderRadius: 3,
          background: spot.status === 'AVAILABLE' ? 'var(--green)' : spot.status === 'OCCUPIED' ? 'var(--red)' : 'var(--amber)',
          opacity: 0.8
        }} />
      ))}
    </div>
  )
}

export default function ParkingLots() {
  const { user } = useAuth()
  const [lots, setLots] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState('')
  const [currentParams, setCurrentParams] = useState({})

  const fetchLots = async (params = currentParams) => {
    setLoading(true)
    try {
      let res;
      if (Object.keys(params).length > 0) {
        res = await lotAPI.search(params)
        // If manager is searching, strictly filter to their own lots
        if (user?.role === 'MANAGER') {
          res.data = res.data.filter(l => l.managerId === user.id);
        }
      } else if (!user) {
        res = await lotAPI.getAll()
      } else if (user.role === 'MANAGER') {
        res = await lotAPI.getByManager(user.id)
      } else if (user.role === 'ADMIN') {
        res = await lotAPI.getAllAdmin()
      } else {
        res = await lotAPI.getAll()
      }
      setLots(res.data || [])
    } catch { toast.error('Failed to load lots') }
    finally { setLoading(false) }
  }

  useEffect(() => { 
    fetchLots(currentParams)
  }, [user, currentParams])

  const handleSearch = () => {
    const params = { query: search }
    setCurrentParams(params)
    fetchLots(params)
  }

  const handleGpsSearch = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser')
      return
    }
    setLoading(true)
    navigator.geolocation.getCurrentPosition((position) => {
      const { latitude, longitude } = position.coords
      const params = { lat: latitude, lng: longitude, radius: 10.0 }
      setCurrentParams(params)
      fetchLots(params)
    }, () => {
      setLoading(false)
      toast.error('Failed to get location')
    })
  }

  const toggleOpen = async (id) => {
    try {
      await lotAPI.toggle(id);
      toast.success('Lot status toggled');
      fetchLots();
    } catch(e) {
      toast.error('Failed to toggle lot status');
    }
  }

  const toggleSurge = async (lotId, isOpen) => {
    if (!isOpen) {
      toast.error('Surge pricing can only be enabled when the lot is open');
      return;
    }
    try {
      await lotAPI.toggleSurge(lotId);
      toast.success('Surge pricing toggled');
      fetchLots();
    } catch(e) {
      toast.error('Failed to toggle surge pricing');
    }
  }

  const filtered = lots // already filtered by backend now, or we can keep fallback client-side filter
    // .filter(l => l.name?.toLowerCase().includes(search.toLowerCase()) || l.city?.toLowerCase().includes(search.toLowerCase()))

  return (
    <div>
      <div className="page-header" style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ 
              width: 52, height: 52, borderRadius: 14, 
              background: 'linear-gradient(135deg, rgba(20,184,166,0.2), rgba(20,184,166,0.05))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid rgba(20,184,166,0.2)'
            }}>
              <MapPin size={28} color="var(--teal)" />
            </div>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>Parking Lots</h1>
              <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>Manage your parking locations · {lots.length} lots</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={fetchLots}><RefreshCw size={14} /></button>
            {user?.role !== 'DRIVER' && (
              <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
                <Plus size={14} /> Add Lot
              </button>
            )}
          </div>
        </div>

        {/* 3D Image decoration */}
        <img 
          src="/3d_parking_lot.png" 
          alt="3D Parking Lot" 
          style={{ 
            position: 'absolute', right: '5%', top: '-30px', height: '160%', opacity: 0.9, 
            filter: 'drop-shadow(0 0 25px rgba(20,184,166,0.4))', pointerEvents: 'none', zIndex: 1 
          }} 
        />
      </div>

      <div style={{ marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ maxWidth: 360, margin: 0, flex: 1 }}>
          <MapPin size={15} color="var(--text-muted)" />
          <input 
            placeholder="Search by city, address, or landmark…" 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <button className="btn btn-primary" onClick={handleSearch}>Search</button>
        <button className="btn btn-secondary" onClick={handleGpsSearch}><MapPin size={16} /> GPS Proximity</button>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /><span>Loading lots…</span></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <Building2 size={40} />
          <p>{currentParams?.lat ? 'No parking lots found near your location' : 'No parking lots found'}</p>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((lot, i) => (
            <div key={lot.id} className={`stagger-${(i % 4) + 1}`} style={{ 
              background: (lot.open && lot.adminApproved) ? 'linear-gradient(145deg, rgba(20,184,166,0.1), rgba(20,184,166,0.02))' : 'linear-gradient(145deg, rgba(239,68,68,0.1), rgba(239,68,68,0.02))',
              border: `2px solid ${(lot.open && lot.adminApproved) ? 'rgba(20,184,166,0.4)' : 'rgba(239,68,68,0.4)'}`,
              borderTop: `6px solid ${(lot.open && lot.adminApproved) ? 'var(--teal)' : 'var(--red)'}`,
              borderRadius: 12,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              transition: 'var(--transition)',
              backdropFilter: 'blur(20px)',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 10px 25px -5px ${lot.open ? 'rgba(20,184,166,0.3)' : 'rgba(239,68,68,0.3)'}` }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
              
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <div style={{ padding: 6, background: (lot.open && lot.adminApproved) ? 'rgba(20,184,166,0.15)' : 'rgba(239,68,68,0.15)', borderRadius: 8 }}>
                      <Building2 size={20} color={(lot.open && lot.adminApproved) ? 'var(--teal)' : 'var(--red)'} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>#{lot.id}</span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 900, color: 'var(--text-primary)', marginBottom: 4, letterSpacing: '-0.5px' }}>
                    {lot.name}
                  </div>
                </div>
                
                {/* Isolated Spot Image */}
                <div style={{ width: 100, height: 100, flexShrink: 0, opacity: (lot.open && lot.adminApproved) ? 1 : 0.5 }}>
                  <img src="/images/mixed-lot.png" alt="Parking Spot" style={{ width: '100%', height: '100%', objectFit: 'contain', mixBlendMode: 'multiply' }} />
                </div>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 12 }}>
                  <MapPin size={14} /> {lot.city}
                </div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
                  {!lot.adminApproved && (
                    <span className="badge badge-reserved" style={{ fontSize: 10 }}>PENDING</span>
                  )}
                  {lot.adminApproved && (
                    <span className="badge badge-active" style={{ fontSize: 10 }}>APPROVED</span>
                  )}
                  <span className={`badge ${(lot.open && lot.adminApproved) ? 'badge-active' : 'badge-reserved'}`} style={{ fontSize: 10 }}>
                    {(lot.open && lot.adminApproved) ? 'OPEN' : 'CLOSED'}
                  </span>
                </div>
                
                {(user?.role === 'ADMIN' || user?.id === lot.managerId) && (
                  <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                    {lot.adminApproved ? (
                      <>
                        <button className="btn btn-secondary btn-sm" onClick={() => toggleOpen(lot.id)}>Toggle Open/Close</button>
                        <button 
                          className={`btn btn-sm ${(lot.surgeActive || lot.isSurgeActive) ? 'btn-danger' : 'btn-primary'}`} 
                          onClick={() => toggleSurge(lot.id, lot.open)}
                          style={{ opacity: lot.open ? 1 : 0.5, cursor: lot.open ? 'pointer' : 'not-allowed' }}
                        >
                          {(lot.surgeActive || lot.isSurgeActive) ? 'Disable Surge' : 'Enable Surge'}
                        </button>
                      </>
                    ) : (
                      <span className="badge badge-reserved" style={{ fontSize: 10, padding: '4px 8px' }}>Waiting for Admin Approval</span>
                    )}
                  </div>
                )}
              </div>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.06)',
              }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total Capacity</span>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--teal)' }}>
                  {lot.totalSpots}
                </span>
              </div>
              <MiniSpotGrid lotId={lot.id} />
            </div>
          ))}
        </div>
      )}

      <LotModal open={showModal} onClose={() => setShowModal(false)} onCreated={fetchLots} />
    </div>
  )
}
