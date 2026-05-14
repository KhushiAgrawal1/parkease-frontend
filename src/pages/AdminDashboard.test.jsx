import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import AdminDashboard from './AdminDashboard'

vi.mock('../context/AuthContext', () => {
  const mockUser = { id: 1, role: 'ADMIN' };
  return { useAuth: () => ({ user: mockUser }) };
})

vi.mock('../services/api', () => ({
  adminAPI: { getUsers: vi.fn(() => Promise.resolve({ data: [] })) },
  lotAPI: { getPending: vi.fn(() => Promise.resolve({ data: [] })) },
  analyticsAPI: { getPlatform: vi.fn(() => Promise.resolve({ data: {} })) }
}))

// Mock Recharts
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
  LineChart: () => <div data-testid="line-chart" />,
  Line: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
  CartesianGrid: () => null
}))

describe('AdminDashboard Page Component', () => {
  it('renders without crashing and displays header', async () => {
    render(<BrowserRouter><AdminDashboard /></BrowserRouter>)
    const heading = await screen.findByText(/Admin/i)
    expect(heading).toBeInTheDocument()
  })
})
