import React, { useEffect, useState } from 'react'
import { spotAPI, lotAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Plus, ParkingSquare, X, RefreshCw, CheckCircle, XCircle, Unlock, Lock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function SpotModal({ open, onClose, lots, onCreated }) {
  const [form, setForm] = useState({ 
    lotId: '', spotNumber: '', status: 'AVAILABLE', 
    spotType: 'STANDARD', vehicleType: '4W', pricePerHour: 50, 
    isEVCharging: false, isHandicapped: false 
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const selectedLotObj = lots.find(l => l.id === Number(form.lotId))
    if (!selectedLotObj) return toast.error("Invalid lot selected")

    setLoading(true)
    try {
      const existingSpotsRes = await spotAPI.getByLot(Number(form.lotId))
      if (existingSpotsRes.data.length >= selectedLotObj.totalSpots) {
        setLoading(false)
        return toast.error(`Cannot create spot. Lot capacity of ${selectedLotObj.totalSpots} reached.`)
      }

      await spotAPI.create({ 
        ...form, 
        lotId: Number(form.lotId), 
        pricePerHour: Number(form.pricePerHour) 
      })
      toast.success('Spot created!')
      onCreated()
      onClose()
      setForm({ 
        lotId: '', spotNumber: '', status: 'AVAILABLE', 
        spotType: 'STANDARD', vehicleType: '4W', pricePerHour: 50, 
        isEVCharging: false, isHandicapped: false 
      })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create spot: A spot with this number may already exist in the selected lot.')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h2>Add Parking Spot</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="input-group">
            <label>Parking Lot</label>
            <select value={form.lotId} onChange={e => setForm(f => ({ ...f, lotId: e.target.value }))} required>
              <option value="">Select a lot</option>
              {lots.map(l => <option key={l.id} value={l.id}>{l.name} – {l.city}</option>)}
            </select>
          </div>
          <div className="input-group">
            <label>Spot Number</label>
            <input value={form.spotNumber} onChange={e => setForm(f => ({ ...f, spotNumber: e.target.value }))} placeholder="e.g. A-01" required />
          </div>
          <div className="input-group">
            <label>Initial Status</label>
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              <option value="AVAILABLE">Available</option>
              <option value="OCCUPIED">Occupied</option>
            </select>
          </div>
          <div className="grid-2">
            <div className="input-group">
              <label>Spot Type</label>
              <select value={form.spotType} onChange={e => setForm(f => ({ ...f, spotType: e.target.value }))}>
                <option value="COMPACT">Compact</option>
                <option value="STANDARD">Standard</option>
                <option value="LARGE">Large</option>
                <option value="MOTORBIKE">Motorbike</option>
                <option value="EV">EV-Only</option>
              </select>
            </div>
            <div className="input-group">
              <label>Vehicle Type</label>
              <select value={form.vehicleType} onChange={e => setForm(f => ({ ...f, vehicleType: e.target.value }))}>
                <option value="2W">2-Wheeler</option>
                <option value="4W">4-Wheeler</option>
                <option value="HEAVY">Heavy Vehicle</option>
              </select>
            </div>
          </div>
          <div className="input-group">
            <label>Price Per Hour (₹)</label>
            <input type="number" value={form.pricePerHour} onChange={e => setForm(f => ({ ...f, pricePerHour: e.target.value }))} min="1" required />
          </div>
          <div style={{ display: 'flex', gap: 16, padding: '10px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" id="isEVCharging" checked={form.isEVCharging} onChange={e => setForm(f => ({ ...f, isEVCharging: e.target.checked }))} />
              <label htmlFor="isEVCharging" style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}>EV Charging</label>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" id="isHandicapped" checked={form.isHandicapped} onChange={e => setForm(f => ({ ...f, isHandicapped: e.target.checked }))} />
              <label htmlFor="isHandicapped" style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}>Handicapped</label>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? <><div className="spinner" style={{ width: 14, height: 14 }} />Creating...</> : 'Create Spot'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function BulkSpotModal({ open, onClose, lots, allSpots, onCreated }) {
  const [form, setForm] = useState({ 
    lotId: '', prefix: 'A', count: '', status: 'AVAILABLE', 
    spotType: 'STANDARD', vehicleType: '4W', pricePerHour: 50, 
    isEVCharging: false, isHandicapped: false 
  })
  const [loading, setLoading] = useState(false)

  // Update default count when lotId changes
  useEffect(() => {
    if (form.lotId && lots.length > 0 && open) {
      const selectedLot = lots.find(l => l.id === Number(form.lotId))
      if (selectedLot) {
        spotAPI.getByLot(Number(form.lotId)).then(res => {
          const currentSpots = res.data.length
          const remaining = selectedLot.totalSpots - currentSpots
          setForm(f => ({ ...f, count: remaining > 0 ? remaining : 0 }))
        }).catch(() => {})
      }
    }
  }, [form.lotId, lots, open])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const selectedLotObj = lots.find(l => l.id === Number(form.lotId))
    if (!selectedLotObj) return toast.error("Invalid lot selected")

    setLoading(true)
    try {
      const existingSpotsRes = await spotAPI.getByLot(Number(form.lotId))
      const currentSpots = existingSpotsRes.data.length
      if (currentSpots + Number(form.count) > selectedLotObj.totalSpots) {
        setLoading(false)
        return toast.error(`Cannot create ${form.count} spots. Only ${selectedLotObj.totalSpots - currentSpots} slots remaining in this lot.`)
      }

      const existingInLot = allSpots.filter(s => s.lotId === Number(form.lotId))
      let maxNum = 0
      existingInLot.forEach(s => {
        if (s.spotNumber.startsWith(`${form.prefix}-`)) {
          const numPart = parseInt(s.spotNumber.replace(`${form.prefix}-`, ''), 10)
          if (!isNaN(numPart) && numPart > maxNum) maxNum = numPart
        }
      })

      const newSpots = Array.from({ length: form.count }).map((_, i) => ({
        lotId: Number(form.lotId),
        spotNumber: `${form.prefix}-${String(maxNum + i + 1).padStart(2, '0')}`,
        status: form.status,
        spotType: form.spotType,
        vehicleType: form.vehicleType,
        pricePerHour: Number(form.pricePerHour),
        isEVCharging: form.isEVCharging,
        isHandicapped: form.isHandicapped
      }))

      await spotAPI.bulkCreate(newSpots)
      toast.success(`${form.count} Spots created successfully!`)
      onCreated(form.lotId)
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to bulk create spots: One or more spot numbers may already exist in this lot.')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h2>Bulk Add Parking Spots</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="input-group">
            <label>Parking Lot</label>
            <select value={form.lotId} onChange={e => setForm(f => ({ ...f, lotId: e.target.value }))} required>
              <option value="">Select a lot</option>
              {lots.map(l => <option key={l.id} value={l.id}>{l.name} – {l.city}</option>)}
            </select>
          </div>
          <div className="grid-2">
            <div className="input-group">
              <label>Spot Prefix</label>
              <input value={form.prefix} onChange={e => setForm(f => ({ ...f, prefix: e.target.value }))} placeholder="e.g. A" required />
            </div>
            <div className="input-group">
              <label>Count</label>
              <input type="number" value={form.count} onChange={e => setForm(f => ({ ...f, count: e.target.value }))} min="1" max="100" required />
            </div>
          </div>
          <div className="grid-2">
            <div className="input-group">
              <label>Spot Type</label>
              <select value={form.spotType} onChange={e => setForm(f => ({ ...f, spotType: e.target.value }))}>
                <option value="COMPACT">Compact</option>
                <option value="STANDARD">Standard</option>
                <option value="LARGE">Large</option>
                <option value="MOTORBIKE">Motorbike</option>
                <option value="EV">EV-Only</option>
              </select>
            </div>
            <div className="input-group">
              <label>Vehicle Type</label>
              <select value={form.vehicleType} onChange={e => setForm(f => ({ ...f, vehicleType: e.target.value }))}>
                <option value="2W">2-Wheeler</option>
                <option value="4W">4-Wheeler</option>
                <option value="HEAVY">Heavy Vehicle</option>
              </select>
            </div>
          </div>
          <div className="input-group">
            <label>Price Per Hour (₹)</label>
            <input type="number" value={form.pricePerHour} onChange={e => setForm(f => ({ ...f, pricePerHour: e.target.value }))} min="1" required />
          </div>
          <div style={{ display: 'flex', gap: 16, padding: '10px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" id="bulkIsEV" checked={form.isEVCharging} onChange={e => setForm(f => ({ ...f, isEVCharging: e.target.checked }))} />
              <label htmlFor="bulkIsEV" style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}>EV Charging</label>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" id="bulkIsHandicapped" checked={form.isHandicapped} onChange={e => setForm(f => ({ ...f, isHandicapped: e.target.checked }))} />
              <label htmlFor="bulkIsHandicapped" style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}>Handicapped</label>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? <><div className="spinner" style={{ width: 14, height: 14 }} />Creating...</> : 'Bulk Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function EditSpotModal({ open, onClose, spot, onUpdated }) {
  const [form, setForm] = useState({ ...spot })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (spot) setForm({ ...spot })
  }, [spot])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await spotAPI.update(spot.id, { 
        ...form, 
        pricePerHour: Number(form.pricePerHour) 
      })
      toast.success('Spot updated!')
      onUpdated()
      onClose()
    } catch (err) {
      toast.error('Failed to update spot')
    } finally {
      setLoading(false)
    }
  }

  if (!open || !spot) return null
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h2>Edit Parking Spot</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="input-group">
            <label>Spot Number</label>
            <input value={form.spotNumber} onChange={e => setForm(f => ({ ...f, spotNumber: e.target.value }))} required />
          </div>
          <div className="grid-2">
            <div className="input-group">
              <label>Spot Type</label>
              <select value={form.spotType} onChange={e => setForm(f => ({ ...f, spotType: e.target.value }))}>
                <option value="COMPACT">Compact</option>
                <option value="STANDARD">Standard</option>
                <option value="LARGE">Large</option>
                <option value="MOTORBIKE">Motorbike</option>
                <option value="EV">EV-Only</option>
              </select>
            </div>
            <div className="input-group">
              <label>Vehicle Type</label>
              <select value={form.vehicleType} onChange={e => setForm(f => ({ ...f, vehicleType: e.target.value }))}>
                <option value="2W">2-Wheeler</option>
                <option value="4W">4-Wheeler</option>
                <option value="HEAVY">Heavy Vehicle</option>
              </select>
            </div>
          </div>
          <div className="input-group">
            <label>Price Per Hour (₹)</label>
            <input type="number" value={form.pricePerHour} onChange={e => setForm(f => ({ ...f, pricePerHour: e.target.value }))} min="1" required />
          </div>
          <div style={{ display: 'flex', gap: 16, padding: '10px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" id="editIsEV" checked={form.isEVCharging} onChange={e => setForm(f => ({ ...f, isEVCharging: e.target.checked }))} />
              <label htmlFor="editIsEV" style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}>EV Charging</label>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" id="editIsHandicapped" checked={form.isHandicapped} onChange={e => setForm(f => ({ ...f, isHandicapped: e.target.checked }))} />
              <label htmlFor="editIsHandicapped" style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}>Handicapped</label>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? <><div className="spinner" style={{ width: 14, height: 14 }} />Updating...</> : 'Update Spot'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Spots() {
  const { user } = useAuth()
  const [lots, setLots] = useState([])
  const [selectedLot, setSelectedLot] = useState('')
  const [spots, setSpots] = useState([])
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [showBulkModal, setShowBulkModal] = useState(false)
  const [editSpot, setEditSpot] = useState(null)

  useEffect(() => {
    lotAPI.getAll().then(r => {
      setLots(r.data)
      if (r.data.length > 0) setSelectedLot(String(r.data[0].id))
    }).catch(() => {})
  }, [])

  const fetchSpots = async (lotId) => {
    if (!lotId) return
    setLoading(true)
    try {
      const res = await spotAPI.getByLot(lotId)
      setSpots(res.data)
    } catch { setSpots([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { if (selectedLot) fetchSpots(selectedLot) }, [selectedLot])

  const handleToggle = async (spot) => {
    try {
      if (spot.status === 'AVAILABLE') {
        await spotAPI.occupy(spot.id)
        toast.success(`Spot ${spot.spotNumber} marked occupied`)
      } else {
        await spotAPI.free(spot.id)
        toast.success(`Spot ${spot.spotNumber} marked available`)
      }
      fetchSpots(selectedLot)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update spot')
    }
  }

  const handleDelete = async (spotId) => {
    if (!window.confirm('Are you sure you want to delete this spot?')) return
    try {
      await spotAPI.delete(spotId)
      toast.success('Spot deleted')
      fetchSpots(selectedLot)
    } catch (e) {
      toast.error('Failed to delete spot')
    }
  }

  const available = spots.filter(s => s.status === 'AVAILABLE').length
  const occupied = spots.filter(s => s.status === 'OCCUPIED').length

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1>Parking Spots</h1>
            <p>View and manage individual parking spots</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => fetchSpots(selectedLot)}><RefreshCw size={14} /></button>
            {user?.role !== 'DRIVER' && (
              <>
                <button className="btn btn-secondary btn-sm" onClick={() => setShowBulkModal(true)}>
                  Bulk Add
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
                  <Plus size={14} /> Add Spot
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Lot selector */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="input-group" style={{ flex: 1, minWidth: 220, maxWidth: 360, gap: 4 }}>
          <label>Select Parking Lot</label>
          <select value={selectedLot} onChange={e => setSelectedLot(e.target.value)}>
            {lots.map(l => <option key={l.id} value={l.id}>{l.name} – {l.city}</option>)}
          </select>
        </div>

        {spots.length > 0 && (
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--green-glow)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 8, padding: '6px 12px' }}>
              <CheckCircle size={14} color="var(--green)" />
              <span style={{ fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>{available} Available</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--red-glow)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, padding: '6px 12px' }}>
              <XCircle size={14} color="var(--red)" />
              <span style={{ fontSize: 13, color: 'var(--red)', fontWeight: 600 }}>{occupied} Occupied</span>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /><span>Loading spots…</span></div>
      ) : spots.length === 0 ? (
        <div className="empty-state">
          <ParkingSquare size={40} />
          <p>No spots found for this lot</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
          {spots.map((spot, i) => (
            <div key={spot.id} className={`stagger-${(i % 4) + 1}`} style={{
              background: spot.status === 'AVAILABLE' ? 'rgba(34,197,94,0.05)' : 'rgba(239,68,68,0.05)',
              border: `1px solid ${spot.status === 'AVAILABLE' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
              borderRadius: 12,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              transition: 'var(--transition)',
              backdropFilter: 'blur(20px)',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-card)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <ParkingSquare size={18} color={spot.status === 'AVAILABLE' ? 'var(--green)' : 'var(--red)'} />
                <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>#{spot.id}</span>
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>
                {spot.spotNumber}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <span className="badge badge-primary">{spot.spotType}</span>
                <span className="badge badge-secondary">{spot.vehicleType}</span>
                {spot.isEVCharging && <span className="badge badge-success">⚡ EV</span>}
                {spot.isHandicapped && <span className="badge badge-reserved">♿</span>}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>₹{spot.pricePerHour}/hr</div>
              <span className={`badge badge-${spot.status?.toLowerCase()}`}>{spot.status}</span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  onClick={() => handleToggle(spot)}
                  className={`btn btn-sm ${spot.status === 'AVAILABLE' ? 'btn-danger' : 'btn-success'}`}
                  style={{ justifyContent: 'center', flex: 1 }}
                >
                  {spot.status === 'AVAILABLE' ? <><Lock size={12} /> Occupy</> : <><Unlock size={12} /> Free</>}
                </button>
                <button className="btn btn-sm btn-secondary" onClick={() => setEditSpot(spot)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(spot.id)} style={{ padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title="Delete Spot"><X size={14} style={{ pointerEvents: 'none' }} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <SpotModal open={showModal} onClose={() => setShowModal(false)} lots={lots} onCreated={() => fetchSpots(selectedLot)} />
      <BulkSpotModal 
        open={showBulkModal} 
        onClose={() => setShowBulkModal(false)} 
        lots={lots}
        allSpots={spots}
        onCreated={fetchSpots}
      />
      <EditSpotModal open={!!editSpot} onClose={() => setEditSpot(null)} spot={editSpot} onUpdated={() => fetchSpots(selectedLot)} />
    </div>
  )
}
