import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import Bookings from './Bookings'

vi.mock('../context/AuthContext', () => {
  const mockUser = { id: 1, role: 'DRIVER' };
  return { useAuth: () => ({ user: mockUser }) };
})

vi.mock('../services/api', () => ({
  bookingAPI: { getAll: vi.fn(() => Promise.resolve({ data: [] })) },
  lotAPI: { getAll: vi.fn(() => Promise.resolve({ data: [] })) },
  spotAPI: { getAvailable: vi.fn(() => Promise.resolve({ data: [] })) },
  vehicleAPI: { getByUser: vi.fn(() => Promise.resolve({ data: [] })) },
  paymentAPI: {},
  adminAPI: { getUsers: vi.fn(() => Promise.resolve({ data: [] })) }
}))

describe('Bookings Page Component', () => {
  it('renders without crashing and displays header', async () => {
    render(<BrowserRouter><Bookings /></BrowserRouter>)
    const headers = await screen.findAllByText(/Bookings/i)
    expect(headers.length).toBeGreaterThan(0)
  })
})
