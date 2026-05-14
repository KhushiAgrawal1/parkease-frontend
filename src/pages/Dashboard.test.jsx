import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import Dashboard from './Dashboard'

// Mock the Auth Context specifically as a DRIVER
vi.mock('../context/AuthContext', () => {
  const mockUser = { id: 1, role: 'DRIVER', email: 'driver@test.com', name: 'Test User' };
  return { useAuth: () => ({ user: mockUser }) };
})

// Mock API calls
vi.mock('../services/api', () => ({
  bookingAPI: { 
    getRecent: vi.fn(() => Promise.resolve({ data: [] })),
    getStatusCount: vi.fn(() => Promise.resolve({ data: {} })),
    getAnalytics: vi.fn(() => Promise.resolve({ data: {} }))
  },
  lotAPI: { 
    getAll: vi.fn(() => Promise.resolve({ data: [] })),
    getPending: vi.fn(() => Promise.resolve({ data: [] })),
    getByManager: vi.fn(() => Promise.resolve({ data: [] }))
  },
  analyticsAPI: {
    getPlatform: vi.fn(() => Promise.resolve({ data: {} }))
  }
}))

// Mock Recharts to prevent canvas/DOM errors in jsdom
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
  BarChart: () => <div data-testid="bar-chart" />,
  Bar: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
  Cell: () => null
}))

describe('Dashboard Page Component', () => {
  it('renders the generic dashboard header with user email', async () => {
    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    )
    
    // Wait for loading to finish by waiting for the email to appear
    const emailEl = await screen.findByText(/driver@test.com/i)
    expect(emailEl).toBeInTheDocument()
    
    // Verify standard page headers
    const dashboardTexts = screen.getAllByText(/Dashboard/i)
    expect(dashboardTexts.length).toBeGreaterThan(0)
  })

  it('renders DRIVER specific widgets', async () => {
    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    )
    
    // Wait for the specific widget headers (exact match to avoid matching 'No recent bookings')
    const recentElements = await screen.findAllByText('Recent Bookings', { exact: false })
    expect(recentElements.length).toBeGreaterThan(0)
    
    const nearbyElements = screen.getAllByText('Nearby Lots', { exact: false })
    expect(nearbyElements.length).toBeGreaterThan(0)
  })
})
