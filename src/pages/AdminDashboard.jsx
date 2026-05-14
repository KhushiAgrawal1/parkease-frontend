import React, { useState, useEffect } from 'react'
import { adminAPI, lotAPI } from '../services/api'
import { Shield, Users, Search, Car, UserCog, Building2, MapPin, Check, XCircle, Clock } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [pendingLots, setPendingLots] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('users') // 'users' | 'lots'

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [usersRes, lotsRes] = await Promise.all([
        adminAPI.getUsers(),
        lotAPI.getPending()
      ])
      setUsers(usersRes.data)
      setPendingLots(lotsRes.data)
    } catch (err) {
      toast.error('Failed to load admin data')
    } finally {
      setLoading(false)
    }
  }

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingId(userId)
    try {
      await adminAPI.updateUserRole(userId, newRole)
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u))
      toast.success('User role updated successfully!')
    } catch (err) {
      toast.error('Failed to update role')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleToggleActive = async (userId, isActive) => {
    setUpdatingId(`active-${userId}`)
    try {
      await adminAPI.toggleUserActive(userId, !isActive)
      setUsers(users.map(u => u.id === userId ? { ...u, active: !isActive } : u))
      toast.success(isActive ? 'User suspended successfully!' : 'User reactivated successfully!')
    } catch (err) {
      toast.error('Failed to update user status')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to permanently delete this user?')) return
    
    setUpdatingId(`delete-${userId}`)
    try {
      await adminAPI.deleteUser(userId)
      setUsers(users.filter(u => u.id !== userId))
      toast.success('User deleted successfully!')
    } catch (err) {
      toast.error('Failed to delete user')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleLotApproval = async (lotId, isApproved) => {
    setUpdatingId(`lot-${lotId}`)
    try {
      if (isApproved) {
        await lotAPI.approve(lotId)
        toast.success(`Parking lot #${lotId} approved successfully!`)
      } else {
        await lotAPI.suspend(lotId) // Treat reject as suspend
        toast.success(`Parking lot #${lotId} rejected/suspended.`)
      }
      // Remove from pending queue
      setPendingLots(pendingLots.filter(l => l.id !== lotId))
    } catch (err) {
      toast.error('Failed to update parking lot status')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div style={{ maxWidth: 1100, margin: '40px auto', padding: '0 20px' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 16,
        marginBottom: 32, paddingBottom: 24,
        borderBottom: '1px solid var(--border-color)'
      }}>
        <div style={{
          width: 48, height: 48,
          background: 'linear-gradient(135deg, rgba(239,68,68,0.2), rgba(220,38,38,0.1))',
          borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Shield size={24} color="#ef4444" />
        </div>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, margin: 0 }}>
            Admin Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0', fontSize: 15 }}>
            Manage platform users and approve parking locations
          </p>
        </div>
      </div>

      {!loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 32 }}>
          <div style={{ background: 'var(--surface-color)', padding: 24, borderRadius: 16, border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={24} color="#3b82f6" />
            </div>
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Users</div>
              <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-display)', marginTop: 4 }}>{users.length}</div>
            </div>
          </div>

          <div style={{ background: 'var(--surface-color)', padding: 24, borderRadius: 16, border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <UserCog size={24} color="#f59e0b" />
            </div>
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Managers</div>
              <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-display)', marginTop: 4 }}>{users.filter(u => u.role === 'MANAGER').length}</div>
            </div>
          </div>

          <div style={{ background: 'var(--surface-color)', padding: 24, borderRadius: 16, border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(20,184,166,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={24} color="var(--teal)" />
            </div>
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Pending Lots</div>
              <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-display)', marginTop: 4, color: pendingLots.length > 0 ? 'var(--teal)' : 'inherit' }}>
                {pendingLots.length}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: 24 }}>
        <button className={`tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
          <Users size={16} /> User Management
        </button>
        <button className={`tab ${activeTab === 'lots' ? 'active' : ''}`} onClick={() => setActiveTab('lots')}>
          <Building2 size={16} /> Lot Approvals 
          {pendingLots.length > 0 && (
            <span style={{ background: 'var(--teal)', color: 'white', padding: '2px 6px', borderRadius: 10, fontSize: 10, fontWeight: 800 }}>
              {pendingLots.length}
            </span>
          )}
        </button>
      </div>

      <div className="table-responsive" style={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: 16 }}>
        {activeTab === 'users' ? (
          <>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
              <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>Registered Users</h2>
              <div className="search-bar" style={{ maxWidth: 300, margin: 0 }}>
                <Search size={15} color="var(--text-muted)" />
                <input 
                  type="text" 
                  placeholder="Search users..." 
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {loading ? (
              <div className="loading"><div className="spinner" /></div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                      <th style={{ padding: '16px 24px', fontSize: 13, color: 'var(--text-muted)' }}>ID</th>
                      <th style={{ padding: '16px 24px', fontSize: 13, color: 'var(--text-muted)' }}>User</th>
                      <th style={{ padding: '16px 24px', fontSize: 13, color: 'var(--text-muted)' }}>Joined</th>
                      <th style={{ padding: '16px 24px', fontSize: 13, color: 'var(--text-muted)' }}>Role</th>
                      <th style={{ padding: '16px 24px', fontSize: 13, color: 'var(--text-muted)' }}>Status</th>
                      <th style={{ padding: '16px 24px', fontSize: 13, color: 'var(--text-muted)', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.filter(u => 
                      (u.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      u.id.toString().includes(searchTerm)
                    ).map(u => (
                      <tr key={u.id} style={{ borderTop: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '16px 24px', fontSize: 14, color: 'var(--text-muted)' }}>#{u.id}</td>
                        <td style={{ padding: '16px 24px' }}>
                          <div style={{ fontWeight: 500 }}>{u.fullName || (u.email.split('@')[0])}</div>
                          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{u.email}</div>
                        </td>
                        <td style={{ padding: '16px 24px', fontSize: 14, color: 'var(--text-muted)' }}>
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td style={{ padding: '16px 24px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <select
                              value={u.role}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              disabled={updatingId === u.id}
                              style={{
                                padding: '6px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600, outline: 'none',
                                background: u.role === 'ADMIN' ? 'rgba(239,68,68,0.1)' : u.role === 'MANAGER' ? 'rgba(139,92,246,0.1)' : 'rgba(255,255,255,0.05)',
                                color: u.role === 'ADMIN' ? '#ef4444' : u.role === 'MANAGER' ? '#a78bfa' : 'var(--text-muted)',
                                border: '1px solid transparent', cursor: 'pointer'
                              }}
                            >
                              <option value="DRIVER" style={{ color: '#000' }}>DRIVER</option>
                              <option value="MANAGER" style={{ color: '#000' }}>MANAGER</option>
                              <option value="ADMIN" style={{ color: '#000' }}>ADMIN</option>
                            </select>
                            {updatingId === u.id && <div className="spinner" style={{ width: 14, height: 14 }} />}
                          </div>
                        </td>
                        <td style={{ padding: '16px 24px' }}>
                          <span className={`badge badge-${u.active ? 'active' : 'reserved'}`}>
                            {u.active ? 'ACTIVE' : 'SUSPENDED'}
                          </span>
                        </td>
                        <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                            <button 
                              className={`btn btn-sm ${u.active ? 'btn-secondary' : 'btn-success'}`}
                              onClick={() => handleToggleActive(u.id, u.active)}
                              disabled={updatingId === `active-${u.id}`}
                            >
                              {u.active ? 'Suspend' : 'Reactivate'}
                            </button>
                            <button 
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDeleteUser(u.id)}
                              disabled={updatingId === `delete-${u.id}`}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {users.length === 0 && <div className="empty-state">No users found.</div>}
              </div>
            )}
          </>
        ) : (
          <>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)' }}>
              <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0, color: 'var(--teal)' }}>Pending Parking Lots</h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Review and approve new parking lots requested by managers.</p>
            </div>

            {loading ? (
              <div className="loading"><div className="spinner" /></div>
            ) : pendingLots.length === 0 ? (
              <div className="empty-state">
                <Check size={40} color="var(--green)" style={{ opacity: 0.5 }} />
                <p>All caught up! No pending lots.</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                      <th style={{ padding: '16px 24px', fontSize: 13, color: 'var(--text-muted)' }}>ID</th>
                      <th style={{ padding: '16px 24px', fontSize: 13, color: 'var(--text-muted)' }}>Lot Details</th>
                      <th style={{ padding: '16px 24px', fontSize: 13, color: 'var(--text-muted)' }}>Manager ID</th>
                      <th style={{ padding: '16px 24px', fontSize: 13, color: 'var(--text-muted)' }}>Capacity</th>
                      <th style={{ padding: '16px 24px', fontSize: 13, color: 'var(--text-muted)', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingLots.map(lot => (
                      <tr key={lot.id} style={{ borderTop: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '16px 24px', fontSize: 14, color: 'var(--text-muted)' }}>#{lot.id}</td>
                        <td style={{ padding: '16px 24px' }}>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Building2 size={14} color="var(--teal)" /> {lot.name}
                          </div>
                          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <MapPin size={12} /> {lot.city}
                          </div>
                        </td>
                        <td style={{ padding: '16px 24px', fontSize: 14, color: 'var(--text-muted)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <UserCog size={14} /> #{lot.managerId}
                          </div>
                        </td>
                        <td style={{ padding: '16px 24px', fontSize: 14 }}>
                          <span className="badge badge-primary">{lot.totalSpots} Spots</span>
                        </td>
                        <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
                            <button 
                              className="btn btn-success btn-sm" 
                              onClick={() => handleLotApproval(lot.id, true)}
                              disabled={updatingId === `lot-${lot.id}`}
                            >
                              <Check size={14} /> Approve
                            </button>
                            <button 
                              className="btn btn-danger btn-sm" 
                              onClick={() => handleLotApproval(lot.id, false)}
                              disabled={updatingId === `lot-${lot.id}`}
                            >
                              <XCircle size={14} /> Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
