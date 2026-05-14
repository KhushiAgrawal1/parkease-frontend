import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import Vehicles from './Vehicles'

vi.mock('../context/AuthContext', () => {
  const mockUser = { id: 1, role: 'DRIVER' };
  return { useAuth: () => ({ user: mockUser }) };
})

vi.mock('../services/api', () => ({
  vehicleAPI: { 
    getAll: vi.fn(() => Promise.resolve({ data: [] })),
    getByUser: vi.fn(() => Promise.resolve({ data: [] }))
  },
  adminAPI: { getUsers: vi.fn(() => Promise.resolve({ data: [] })) }
}))

describe('Vehicles Page Component', () => {
  it('renders without crashing and displays header', async () => {
    render(<BrowserRouter><Vehicles /></BrowserRouter>)
    const headers = await screen.findAllByText(/Vehicles/i)
    expect(headers.length).toBeGreaterThan(0)
  })
})
