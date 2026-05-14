import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import Spots from './Spots'

vi.mock('../context/AuthContext', () => {
  const mockUser = { id: 1, role: 'MANAGER' };
  return { useAuth: () => ({ user: mockUser }) };
})

vi.mock('../services/api', () => ({
  spotAPI: { getAll: vi.fn(() => Promise.resolve({ data: [] })) },
  lotAPI: { getByManager: vi.fn(() => Promise.resolve({ data: [] })), getAll: vi.fn(() => Promise.resolve({ data: [] })) }
}))

describe('Spots Page Component', () => {
  it('renders without crashing and displays header', async () => {
    render(<BrowserRouter><Spots /></BrowserRouter>)
    const headers = await screen.findAllByText(/Parking Spots/i)
    expect(headers.length).toBeGreaterThan(0)
  })
})
