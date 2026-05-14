import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import Payments from './Payments'

vi.mock('../context/AuthContext', () => {
  const mockUser = { id: 1, role: 'DRIVER' };
  return { useAuth: () => ({ user: mockUser }) };
})

vi.mock('../services/api', () => ({
  paymentAPI: { getAll: vi.fn(() => Promise.resolve({ data: [] })) }
}))

describe('Payments Page Component', () => {
  it('renders without crashing and displays header', async () => {
    render(<BrowserRouter><Payments /></BrowserRouter>)
    const headings = await screen.findAllByText(/Payments/i)
    expect(headings.length).toBeGreaterThan(0)
  })
})
