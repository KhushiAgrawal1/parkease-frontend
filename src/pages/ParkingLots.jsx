import React, { useEffect, useState } from 'react'
import { lotAPI, adminAPI } from '../services/api'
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

export default function ParkingLots() {
  const { user } = useAuth()
  const [lots, setLots] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState('')

  const fetchLots = async (params = {}) => {
    if (!user) return
    setLoading(true)
    try {
      let res;
      if (user.role === 'MANAGER') {
        res = await lotAPI.getByManager(user.id)
      } else if (Object.keys(params).length > 0) {
        res = await lotAPI.search(params)
      } else if (user.role === 'ADMIN') {
        res = await lotAPI.getAllAdmin()
      } else {
        res = await lotAPI.getAll()
      }
      setLots(res.data)
    } catch { toast.error('Failed to load lots') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchLots() }, [user])

  const handleSearch = () => {
    fetchLots({ query: search })
  }

  const handleGpsSearch = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser')
      return
    }
    setLoading(true)
    navigator.geolocation.getCurrentPosition((position) => {
      const { latitude, longitude } = position.coords
      fetchLots({ lat: latitude, lng: longitude, radius: 10.0 })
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

  const filtered = lots // already filtered by backend now, or we can keep fallback client-side filter
    // .filter(l => l.name?.toLowerCase().includes(search.toLowerCase()) || l.city?.toLowerCase().includes(search.toLowerCase()))

  return (
    <div>
      <div className="page-header" style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1>Parking Lots</h1>
            <p>Manage your parking locations · {lots.length} lots</p>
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
          <p>No parking lots found</p>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((lot, i) => (
            <div key={lot.id} className={`stat-card teal stagger-${(i % 4) + 1}`} style={{ cursor: 'default' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div className="stat-icon teal"><MapPin size={20} /></div>
                <div style={{
                  background: 'rgba(20,184,166,0.1)', color: 'var(--teal)',
                  padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700,
                }}>
                  #{lot.id}
                </div>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
                  {lot.name}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
                  <MapPin size={12} /> {lot.city}
                </div>
                {!lot.adminApproved && (
                  <span className="badge badge-reserved" style={{ fontSize: 10, marginRight: 6 }}>PENDING</span>
                )}
                {lot.adminApproved && (
                  <span className="badge badge-active" style={{ fontSize: 10, marginRight: 6 }}>APPROVED</span>
                )}
                <span className={`badge ${lot.open ? 'badge-active' : 'badge-reserved'}`} style={{ fontSize: 10 }}>
                  {lot.open ? 'OPEN' : 'CLOSED'}
                </span>
                
                {(user?.role === 'ADMIN' || user?.role === 'MANAGER') && (
                  <div style={{ marginTop: 8 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => toggleOpen(lot.id)}>Toggle Open/Close</button>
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
            </div>
          ))}
        </div>
      )}

      <LotModal open={showModal} onClose={() => setShowModal(false)} onCreated={fetchLots} />
    </div>
  )
}
