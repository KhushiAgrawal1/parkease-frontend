import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import Login from './Login'

// Mock the Auth Context
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ login: vi.fn() })
}))

// Mock the Google OAuth Component to prevent script loading issues in tests
vi.mock('@react-oauth/google', () => ({
  GoogleLogin: () => <div data-testid="google-login-mock" />
}))

// Mock API calls
vi.mock('../services/api', () => ({
  authAPI: { login: vi.fn(), googleLogin: vi.fn() }
}))

describe('Login Page Component', () => {
  it('renders the login form inputs correctly', () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    )
    
    // Assert email and password placeholders exist
    expect(screen.getByPlaceholderText(/you@example.com/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/••••••••/i)).toBeInTheDocument()
  })

  it('renders the sign in button and visual text', () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    )
    
    // Assert visual branding text and sign-in button
    expect(screen.getByText(/Welcome back/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument()
    expect(screen.getByTestId('google-login-mock')).toBeInTheDocument()
  })
})
