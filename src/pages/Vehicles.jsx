import React, { useEffect, useState } from 'react'
import { vehicleAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Plus, Car, X, Trash2, RefreshCw, Zap } from 'lucide-react'

function VehicleModal({ open, onClose, onCreated }) {
  const { user } = useAuth()
  const [form, setForm] = useState({ userId: user?.id || '', licensePlate: '', make: '', model: '', type: '4W', isEV: false })
  const [loading, setLoading] = useState(false)

  const LICENSE_PLATE_REGEX = /^[a-zA-Z]{2}[ -]?[0-9]{2}[ -]?[a-zA-Z]{1,2}[ -]?[0-9]{4}$/;

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!LICENSE_PLATE_REGEX.test(form.licensePlate.trim())) {
      toast.error('Invalid license plate. Must follow standard Indian format (e.g., MH 12 AB 1234).')
      return
    }

    setLoading(true)
    try {
      await vehicleAPI.add({ ...form, userId: Number(form.userId) })
      toast.success('Vehicle added!')
      onCreated()
      onClose()
      setForm({ userId: user?.id || '', licensePlate: '', make: '', model: '', type: '4W', isEV: false })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add vehicle')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h2>Add Vehicle</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="input-group">
            <label>User ID</label>
            <input type="number" value={form.userId} onChange={e => setForm(f => ({ ...f, userId: e.target.value }))} required />
          </div>
          <div className="input-group">
            <label>License Plate</label>
            <input value={form.licensePlate} onChange={e => setForm(f => ({ ...f, licensePlate: e.target.value }))} placeholder="e.g. MP09AB1234" required />
          </div>
          <div className="grid-2">
            <div className="input-group">
              <label>Make</label>
              <input value={form.make} onChange={e => setForm(f => ({ ...f, make: e.target.value }))} placeholder="e.g. Tesla" required />
            </div>
            <div className="input-group">
              <label>Model</label>
              <input value={form.model} onChange={e => setForm(f => ({ ...f, model: e.target.value }))} placeholder="e.g. Model 3" required />
            </div>
          </div>
          <div className="input-group">
            <label>Vehicle Type</label>
            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              <option value="2W">2-Wheeler</option>
              <option value="4W">4-Wheeler</option>
              <option value="HEAVY">Heavy Vehicle</option>
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0' }}>
            <input
              type="checkbox"
              id="isEV"
              checked={form.isEV}
              onChange={e => setForm(f => ({ ...f, isEV: e.target.checked }))}
            />
            <label htmlFor="isEV" style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Zap size={14} color="var(--green)" /> Electric Vehicle (EV)
            </label>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? <><div className="spinner" style={{ width: 14, height: 14 }} />Adding...</> : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function EditVehicleModal({ open, onClose, vehicle, onUpdated }) {
  const [form, setForm] = useState({ ...vehicle })
  const [loading, setLoading] = useState(false)

  const LICENSE_PLATE_REGEX = /^[a-zA-Z]{2}[ -]?[0-9]{2}[ -]?[a-zA-Z]{1,2}[ -]?[0-9]{4}$/;

  useEffect(() => {
    if (vehicle) setForm({ ...vehicle })
  }, [vehicle])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!LICENSE_PLATE_REGEX.test(form.licensePlate.trim())) {
      toast.error('Invalid license plate. Must follow standard Indian format.')
      return
    }

    setLoading(true)
    try {
      await vehicleAPI.update(vehicle.id, { ...form })
      toast.success('Vehicle updated!')
      onUpdated()
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update vehicle')
    } finally {
      setLoading(false)
    }
  }

  if (!open || !vehicle) return null
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h2>Edit Vehicle</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="input-group">
            <label>License Plate</label>
            <input value={form.licensePlate} onChange={e => setForm(f => ({ ...f, licensePlate: e.target.value }))} required />
          </div>
          <div className="grid-2">
            <div className="input-group">
              <label>Make</label>
              <input value={form.make} onChange={e => setForm(f => ({ ...f, make: e.target.value }))} required />
            </div>
            <div className="input-group">
              <label>Model</label>
              <input value={form.model} onChange={e => setForm(f => ({ ...f, model: e.target.value }))} required />
            </div>
          </div>
          <div className="input-group">
            <label>Vehicle Type</label>
            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              <option value="2W">2-Wheeler</option>
              <option value="4W">4-Wheeler</option>
              <option value="HEAVY">Heavy Vehicle</option>
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0' }}>
            <input
              type="checkbox"
              id="editIsEV"
              checked={form.isEV}
              onChange={e => setForm(f => ({ ...f, isEV: e.target.checked }))}
            />
            <label htmlFor="editIsEV" style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Zap size={14} color="var(--green)" /> Electric Vehicle (EV)
            </label>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? <><div className="spinner" style={{ width: 14, height: 14 }} />Updating...</> : 'Update Vehicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Vehicles() {
  const { user } = useAuth()
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editVehicle, setEditVehicle] = useState(null)
  const [userId, setUserId] = useState(user?.id || '')

  const fetchVehicles = async (uid) => {
    if (!uid) return
    setLoading(true)
    try {
      const res = await vehicleAPI.getByUser(uid)
      setVehicles(res.data)
    } catch { setVehicles([]) }
    finally { setLoading(false) }
  }

  useEffect(() => {
    if (user?.id) { setUserId(user.id); fetchVehicles(user.id) }
    else setLoading(false)
  }, [user])

  const handleDelete = async (id) => {
    if (!confirm('Delete this vehicle?')) return
    try {
      await vehicleAPI.delete(id)
      toast.success('Vehicle removed')
      fetchVehicles(userId)
    } catch { toast.error('Failed to delete') }
  }

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ 
              width: 52, height: 52, borderRadius: 14, 
              background: 'linear-gradient(135deg, rgba(168,85,247,0.2), rgba(168,85,247,0.05))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid rgba(168,85,247,0.2)'
            }}>
              <Car size={28} color="var(--accent-bright)" />
            </div>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>Vehicles</h1>
              <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>Manage registered vehicles</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => fetchVehicles(userId)}><RefreshCw size={14} /></button>
            <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
              <Plus size={14} /> Add Vehicle
            </button>
          </div>
        </div>
      </div>

      {/* User ID lookup */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, alignItems: 'flex-end' }}>
        <div className="input-group" style={{ width: 240 }}>
          <label>Lookup by User ID</label>
          <input
            type="number"
            value={userId}
            onChange={e => setUserId(e.target.value)}
            placeholder="Enter user ID"
          />
        </div>
        <button className="btn btn-secondary" onClick={() => fetchVehicles(userId)}>
          <RefreshCw size={14} /> Fetch
        </button>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /><span>Loading vehicles…</span></div>
      ) : vehicles.length === 0 ? (
        <div className="empty-state"><Car size={40} /><p>No vehicles found for this user</p></div>
      ) : (
        <div className="grid-3">
          {vehicles.map((v, i) => (
            <div key={v.id} className={`stagger-${(i % 4) + 1}`} style={{ 
              background: 'linear-gradient(145deg, #ffffff, #f8fafc)',
              border: '1px solid var(--border)',
              borderTop: `6px solid ${v.isEV ? 'var(--green)' : 'var(--accent-bright)'}`,
              borderRadius: 12,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              transition: 'var(--transition)',
              backdropFilter: 'blur(20px)',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 10px 25px -5px rgba(0,0,0,0.5)` }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>

              {/* 3D Vehicle Image */}
              <div style={{ position: 'absolute', right: -20, top: 20, opacity: 0.9, pointerEvents: 'none', transition: 'all 0.3s ease' }}>
                <img 
                  src={v.type === '2W' ? '/images/bike.png' : v.type === 'HEAVY' ? '/images/truck.png' : '/images/car.png'} 
                  alt={v.type} 
                  style={{ 
                    width: 130, 
                    height: 130, 
                    objectFit: 'contain', 
                    filter: 'drop-shadow(0 15px 25px rgba(0,0,0,0.6))' 
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16, zIndex: 1 }}>
                <div style={{
                  width: 48, height: 48,
                  background: v.isEV ? 'var(--green-glow)' : 'var(--accent-glow)',
                  borderRadius: 12,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {v.isEV ? <Zap size={22} color="var(--green)" /> : <Car size={22} color="var(--accent-bright)" />}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => setEditVehicle(v)} className="btn btn-secondary btn-sm" style={{ padding: '0 8px', background: 'rgba(255,255,255,0.1)' }}>Edit</button>
                  <button onClick={() => handleDelete(v.id)} className="btn btn-danger btn-sm">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div style={{ zIndex: 1, fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 2, letterSpacing: '0.5px' }}>
                {v.licensePlate}
              </div>
              <div style={{ zIndex: 1, fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>
                {v.make} {v.model}
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span style={{
                  background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)',
                  borderRadius: 6, padding: '3px 9px', fontSize: 12, color: 'var(--text-secondary)',
                }}>
                  {v.type === '2W' ? '🏍️ 2-Wheeler' : v.type === 'HEAVY' ? '🚛 Heavy' : '🚗 4-Wheeler'}
                </span>
                {v.isEV && (
                  <span style={{
                    background: 'var(--green-glow)', border: '1px solid rgba(34,197,94,0.2)',
                    borderRadius: 6, padding: '3px 9px', fontSize: 12, color: 'var(--green)', fontWeight: 600,
                  }}>
                    ⚡ EV
                  </span>
                )}
              </div>

              <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
                Vehicle ID: <span style={{ color: 'var(--text-secondary)' }}>#{v.id}</span> · User: <span style={{ color: 'var(--text-secondary)' }}>#{v.userId}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <VehicleModal open={showModal} onClose={() => setShowModal(false)} onCreated={() => fetchVehicles(userId)} />
      <EditVehicleModal open={!!editVehicle} onClose={() => setEditVehicle(null)} vehicle={editVehicle} onUpdated={() => fetchVehicles(userId)} />
    </div>
  )
}
