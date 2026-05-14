import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import ParkingLots from './ParkingLots'

vi.mock('../context/AuthContext', () => {
  const mockUser = { id: 1, role: 'MANAGER' };
  return { useAuth: () => ({ user: mockUser }) };
})

vi.mock('../services/api', () => ({
  lotAPI: { getAll: vi.fn(() => Promise.resolve({ data: [] })), getByManager: vi.fn(() => Promise.resolve({ data: [] })) },
  adminAPI: {}
}))

describe('ParkingLots Page Component', () => {
  it('renders without crashing and displays header', async () => {
    render(<BrowserRouter><ParkingLots /></BrowserRouter>)
    expect(await screen.findByText(/Parking Lots/i)).toBeInTheDocument()
  })
})
