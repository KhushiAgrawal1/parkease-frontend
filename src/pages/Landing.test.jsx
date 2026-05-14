import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import Landing from './Landing'
import { lotAPI, spotAPI } from '../services/api'

// Mock the API calls so the component renders without hitting a real backend
vi.mock('../services/api', () => ({
  lotAPI: { 
    getAll: vi.fn(() => Promise.resolve({ data: [] })),
    search: vi.fn(() => Promise.resolve({ data: [] }))
  },
  spotAPI: { getAvailable: vi.fn(() => Promise.resolve({ data: [] })) }
}))

describe('Landing Page Component', () => {
  it('renders the main hero text successfully', () => {
    render(
      <BrowserRouter>
        <Landing />
      </BrowserRouter>
    )
    
    // Check if the main heading is present
    expect(screen.getByText(/Find Your Perfect/i)).toBeInTheDocument()
    expect(screen.getByText(/LIVE PARKING DATA/i)).toBeInTheDocument()
  })

  it('renders the navigation and call-to-action buttons', () => {
    render(
      <BrowserRouter>
        <Landing />
      </BrowserRouter>
    )
    
    // Check if Sign In and Get Started links exist
    expect(screen.getByRole('link', { name: /Sign In/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Get Started/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Browse Locations/i })).toBeInTheDocument()
  })

  it('fetches and renders lots, handles clicks, and displays modal', async () => {
    // Override the mock for this test
    vi.mocked(lotAPI.getAll).mockResolvedValueOnce({ data: [{ id: 1, name: 'Central Park Lot', city: 'NYC', availableSpots: 10, totalSpots: 50 }] })
    vi.mocked(spotAPI.getAvailable).mockResolvedValueOnce({ data: [{ id: 101, pricePerHour: 5 }] })

    render(
      <BrowserRouter>
        <Landing />
      </BrowserRouter>
    )

    // Wait for the lot to appear
    const lotName = await screen.findByText('Central Park Lot')
    expect(lotName).toBeInTheDocument()

    // Click the lot
    lotName.click()

    // Wait for modal to appear showing the spot
    const spotText = await screen.findByText('Spot 101')
    expect(spotText).toBeInTheDocument()
  })

  it('handles search query and updates lots', async () => {
    const mockLots = [{ id: 1, name: 'Search Lot', city: 'Test City', availableSpots: 5, totalSpots: 10 }]
    vi.mocked(lotAPI.search).mockResolvedValueOnce({ data: mockLots })
    render(<BrowserRouter><Landing /></BrowserRouter>)
    const input = screen.getByPlaceholderText(/Search by city/i)
    fireEvent.change(input, { target: { value: 'Search Query' } })
    fireEvent.click(screen.getByText('Search'))
    await waitFor(() => {
      expect(lotAPI.search).toHaveBeenCalledWith({ query: 'Search Query' })
      expect(screen.getByText('Search Lot')).toBeInTheDocument()
    })
  })

  it('handles GPS search', async () => {
    const mockLots = [{ id: 1, name: 'GPS Lot', city: 'GPS City', availableSpots: 5, totalSpots: 10 }]
    vi.mocked(lotAPI.search).mockResolvedValueOnce({ data: mockLots })
    const mockGeolocation = {
      getCurrentPosition: vi.fn().mockImplementationOnce((success) => success({
        coords: { latitude: 12.34, longitude: 56.78 }
      }))
    }
    vi.stubGlobal('navigator', { geolocation: mockGeolocation })
    render(<BrowserRouter><Landing /></BrowserRouter>)
    fireEvent.click(screen.getByText(/Use My Location/i))
    await waitFor(() => {
      expect(lotAPI.search).toHaveBeenCalledWith({ lat: 12.34, lng: 56.78, radius: 10.0 })
      expect(screen.getByText('GPS Lot')).toBeInTheDocument()
    })
  })

  it('handles API errors gracefully', async () => {
    vi.mocked(lotAPI.getAll).mockRejectedValueOnce(new Error('API Error'))
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<BrowserRouter><Landing /></BrowserRouter>)
    await waitFor(() => expect(consoleSpy).toHaveBeenCalled())
    consoleSpy.mockRestore()
  })
})
