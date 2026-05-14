import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import Register from './Register'

// Mock the Auth Context
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ login: vi.fn() })
}))

// Mock the Google OAuth Component
vi.mock('@react-oauth/google', () => ({
  GoogleLogin: () => <div data-testid="google-login-mock" />
}))

// Mock API calls
vi.mock('../services/api', () => ({
  authAPI: { register: vi.fn(), verifyRegistrationOtp: vi.fn() }
}))

describe('Register Page Component', () => {
  it('renders the registration form inputs correctly', () => {
    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    )
    
    // Assert all input placeholders exist
    expect(screen.getByPlaceholderText(/John Doe/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/you@example.com/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/Min. 8 characters/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/Re-enter password/i)).toBeInTheDocument()
  })

  it('renders visual headers and buttons', () => {
    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    )
    
    // Assert heading
    expect(screen.getAllByText(/Create Account/i).length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: /Create Account/i })).toBeInTheDocument()
  })
})
