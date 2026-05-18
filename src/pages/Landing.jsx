import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { lotAPI, spotAPI } from '../services/api'
import { Zap, MapPin, ArrowRight, Car, Bike, Truck, Shield, Clock, Smartphone } from 'lucide-react'

function MiniSpotGrid({ lotId, onUpdate }) {
  const [spots, setSpots] = useState([])
  useEffect(() => {
    spotAPI.getByLot(lotId).then(res => {
      setSpots(res.data)
      if (onUpdate) onUpdate(res.data.filter(s => s.status === 'AVAILABLE').length)
    }).catch(() => {})
  }, [lotId, onUpdate])

  if (!spots || spots.length === 0) return null

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
      {spots.map(spot => (
        <div key={spot.id} title={`Spot ${spot.spotNumber} - ${spot.status}`} style={{
          width: 12, height: 12, borderRadius: 3,
          background: spot.status === 'AVAILABLE' ? 'var(--green)' : spot.status === 'OCCUPIED' ? 'var(--red)' : 'var(--amber)',
          opacity: 0.8
        }} />
      ))}
    </div>
  )
}

function LotCard({ lot, index, onClick }) {
  const [avail, setAvail] = useState(lot.availableSpots)
  
  return (
    <div className={`glass-card stagger-${(index % 4) + 1}`} style={{ cursor: 'pointer', transition: 'all 0.3s ease', position: 'relative', overflow: 'hidden' }} onClick={() => onClick(lot)}>
      {/* Glowing top border */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, transparent, var(--accent), transparent)' }} />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 22, color: 'var(--text-primary)', marginBottom: 8, fontFamily: 'var(--font-display)' }}>{lot.name}</div>
          <div style={{ fontSize: 15, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <MapPin size={16} color="var(--accent)" /> {lot.city}
          </div>
        </div>
        
        {/* Isolated Spot Image */}
        <div style={{ width: 100, height: 100, flexShrink: 0 }}>
          <img src="/images/mixed-lot.png" alt="Parking Spot" style={{ width: '100%', height: '100%', objectFit: 'contain', mixBlendMode: 'multiply' }} />
        </div>
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 }}>Availability</span>
            <div style={{ fontSize: 16, color: 'var(--text-primary)', marginTop: 4 }}>
              <span style={{ fontWeight: 800, color: avail > 0 ? 'var(--green)' : 'var(--red)', fontSize: 24 }}>{avail}</span> / {lot.totalSpots}
            </div>
          </div>
          <button className="btn btn-primary" style={{ borderRadius: 20, padding: '10px 20px' }} onClick={(e) => { e.stopPropagation(); onClick(lot) }}>View Spots</button>
        </div>
      <MiniSpotGrid lotId={lot.id} onUpdate={setAvail} />
    </div>
  )
}

export default function Landing() {
  const navigate = useNavigate()
  const [lots, setLots] = useState([])
  const [selectedLot, setSelectedLot] = useState(null)
  const [spots, setSpots] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearched, setIsSearched] = useState(false)

  useEffect(() => {
    fetchLots()
  }, [])

  const fetchLots = async () => {
    try {
      const res = await lotAPI.getAll()
      setLots(res.data.filter(lot => lot.open && lot.adminApproved))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleLotClick = async (lot) => {
    setSelectedLot(lot)
    try {
      const res = await spotAPI.getAvailable(lot.id)
      setSpots(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleSearch = async () => {
    setLoading(true)
    try {
      const res = await lotAPI.search({ query: searchQuery })
      setLots(res.data.filter(lot => lot.open && lot.adminApproved))
      setIsSearched(true)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleGpsSearch = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser')
      return
    }
    setLoading(true)
    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        const { latitude, longitude } = position.coords
        const res = await lotAPI.search({ lat: latitude, lng: longitude, radius: 10.0 })
        const filteredLots = res.data.filter(lot => lot.open && lot.adminApproved)
        if (filteredLots.length === 0) {
          alert('No open parking lots found near your location within a 10km radius.')
        }
        setLots(filteredLots)
        setIsSearched(true)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }, (err) => {
      console.error(err)
      setLoading(false)
      alert('Failed to get location')
    })
  }

  const handleClearSearch = () => {
    setSearchQuery('')
    setIsSearched(false)
    setLoading(true)
    fetchLots()
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', overflowX: 'hidden' }}>
      {/* Navbar */}
      <header className="glass-panel landing-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 44, height: 44, background: 'linear-gradient(135deg, #3b82f6 0%, #0ea5e9 50%, #14b8a6 100%)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 15px rgba(14, 165, 233, 0.4)'
          }}>
            <Zap size={24} color="white" fill="white" strokeWidth={0} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 900, letterSpacing: '0px', lineHeight: 1 }} className="text-gradient">ParkEase</div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: 10, fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '1.5px', marginTop: 2 }}>SMART PARKING</div>
          </div>
        </div>
        <div className="landing-nav-btns">
          <Link to="/login" className="btn btn-secondary" style={{ padding: '10px 24px', fontSize: 14 }}>Sign In</Link>
          <Link to="/join" className="btn btn-primary" style={{ padding: '10px 24px', fontSize: 14 }}>Get Started</Link>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ 
        position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '160px 20px 20px', backgroundImage: `url('/hero-bg.png')`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed'
      }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(255,255,255,0.7), var(--bg))' }} />
        
        <div style={{ position: 'relative', zIndex: 10, textAlign: 'center', maxWidth: 800 }}>
          <div className="stagger-1" style={{ 
            display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(20, 184, 166, 0.1)', border: '1px solid rgba(20, 184, 166, 0.3)',
            padding: '8px 16px', borderRadius: 30, color: 'var(--teal)', fontWeight: 600, fontSize: 13, marginBottom: 32, letterSpacing: '1px'
          }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--teal)', boxShadow: '0 0 10px var(--teal)' }} />
            LIVE PARKING DATA
          </div>
          
          <h1 className="stagger-2" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(48px, 6vw, 80px)', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-1px', marginBottom: 24, lineHeight: 1.1 }}>
            Find Your Perfect <br/> <span className="text-gradient">Parking Spot.</span>
          </h1>
          
          <p className="stagger-3" style={{ fontSize: 'clamp(16px, 2vw, 20px)', color: 'var(--text-secondary)', maxWidth: 650, margin: '0 auto 40px', lineHeight: 1.6, fontWeight: 500 }}>
            Experience hassle-free parking with ParkEase. Browse available lots in real-time, book instantly, and drive right in without the stress.
          </p>
          
          <div className="stagger-4" style={{ display: 'flex', gap: 20, justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => document.getElementById('lots').scrollIntoView({ behavior: 'smooth' })} style={{ padding: '18px 40px', fontSize: 16, borderRadius: 30 }}>
              Browse Locations <ArrowRight size={18} />
            </button>
            <Link to="/join" className="btn btn-secondary" style={{ padding: '18px 40px', fontSize: 16, borderRadius: 30, background: 'rgba(255,255,255,0.8)', border: '1px solid var(--border)' }}>
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '30px 24px 60px', background: 'var(--bg)', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 0, left: '20%', width: 500, height: 500, background: 'radial-gradient(circle, rgba(139,92,246,0.05), transparent 60%)', pointerEvents: 'none' }} />
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 16 }}>Why Choose ParkEase?</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 18, maxWidth: 500, margin: '0 auto' }}>We leverage cutting-edge technology to make parking seamless.</p>
          </div>
          
          <div className="grid-3">
            {[
              { icon: <Clock size={32} color="var(--accent)" />, title: 'Real-time Availability', desc: 'See exactly how many spots are open before you even leave your house.' },
              { icon: <Shield size={32} color="var(--green)" />, title: 'Secure Booking', desc: 'Reserve and pay for your spot securely. Guaranteed parking upon arrival.' },
              { icon: <Smartphone size={32} color="var(--violet)" />, title: 'Digital Experience', desc: 'No more paper tickets. Manage your entire parking session from your device.' },
            ].map((feature, i) => (
              <div key={i} className="glass-card stagger-1" style={{ padding: 40, textAlign: 'center', borderTop: `2px solid ${i===0 ? 'var(--accent)' : i===1 ? 'var(--green)' : 'var(--violet)'}` }}>
                <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'center' }}>{feature.icon}</div>
                <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12, color: 'var(--text-primary)' }}>{feature.title}</h3>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lots Section */}
      <section id="lots" style={{ padding: '30px 24px 60px', position: 'relative', background: 'var(--bg-card2)' }}>
        <div className="container">
          <div className="section-title stagger-1" style={{ fontSize: 36, justifyContent: 'center', marginBottom: 16, border: 'none' }}>Available Locations</div>
          <p style={{ color: 'var(--text-muted)', fontSize: 18, maxWidth: 600, margin: '0 auto 30px', textAlign: 'center' }}>Click on a lot to view live spot availability and pricing.</p>
          
          <div className="stagger-2" style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 40, flexWrap: 'wrap' }}>
            <div className="search-bar" style={{ maxWidth: 400, flex: 1, position: 'relative', margin: 0 }}>
              <input 
                placeholder="Search by city, address, or landmark…" 
                value={searchQuery} 
                onChange={e => setSearchQuery(e.target.value)} 
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                style={{ width: '100%' }}
              />
            </div>
            <button className="btn btn-primary" style={{ padding: '0 24px' }} onClick={handleSearch}>
              Search
            </button>
            <button className="btn btn-secondary" style={{ padding: '0 24px' }} onClick={handleGpsSearch}>
              <MapPin size={16} /> Use My Location
            </button>
            {isSearched && (
              <button className="btn btn-secondary" style={{ padding: '0 24px', background: 'rgba(239,68,68,0.1)', color: 'var(--red)', border: '1px solid rgba(239,68,68,0.3)' }} onClick={handleClearSearch}>
                Reset
              </button>
            )}
          </div>

          {loading ? <div className="loading"><div className="spinner"/><span>Loading locations...</span></div> : 
            lots.length > 0 ? (
              <div className="grid-3">
                {lots.map((lot, i) => (
                  <LotCard key={lot.id} lot={lot} index={i} onClick={handleLotClick} />
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(255,255,255,0.5)', borderRadius: 16, border: '1px dashed var(--border)' }}>
                <MapPin size={48} color="var(--text-muted)" style={{ marginBottom: 16, opacity: 0.5 }} />
                <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>No Lots Found</div>
                <div style={{ color: 'var(--text-secondary)' }}>We couldn't find any open parking lots matching your criteria.</div>
              </div>
            )
          }
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '40px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <p>&copy; 2026 ParkEase Technologies. All rights reserved.</p>
      </footer>

      {/* Spots Modal */}
      {selectedLot && (
        <div className="modal-backdrop" onClick={() => setSelectedLot(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 800, padding: 0, overflow: 'hidden' }}>
            <div style={{ background: 'var(--bg-card)', padding: '30px 40px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, margin: 0, color: 'var(--text-primary)' }}>{selectedLot.name}</h2>
                <p style={{ fontSize: 15, color: 'var(--text-muted)', margin: '4px 0 0' }}>{selectedLot.city} • {spots.length} spots available</p>
              </div>
              <button className="modal-close" onClick={() => setSelectedLot(null)} style={{ background: 'var(--bg-card2)', width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)' }}>✕</button>
            </div>
            
            <div style={{ padding: 40, maxHeight: '60vh', overflowY: 'auto' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
                {spots.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No available spots currently.</p> :
                  spots.map((spot, i) => (
                    <div key={spot.id} className={`stagger-${(i % 4) + 1}`} style={{
                      background: 'linear-gradient(145deg, rgba(34,197,94,0.1), rgba(34,197,94,0.02))',
                      border: '1px solid rgba(34,197,94,0.3)',
                      borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', gap: 16,
                      position: 'relative', overflow: 'hidden'
                    }}>
                      <div style={{ position: 'absolute', top: 0, left: 0, width: 4, height: '100%', background: 'var(--green)' }} />
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        {spot.vehicleType === '2W' ? <Bike size={24} color="var(--green)" /> : 
                         spot.vehicleType === 'HEAVY' ? <Truck size={24} color="var(--green)" /> : 
                         <Car size={24} color="var(--green)" />}
                        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '1px' }}>ID: {spot.id}</span>
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: 20 }}>Spot {spot.id}</div>
                        <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--teal)', marginTop: 4 }}>₹{spot.pricePerHour}/hr</div>
                      </div>
                      <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', borderRadius: 8, padding: '12px' }} onClick={() => navigate('/login')}>
                        Book Now
                      </button>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
