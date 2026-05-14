import axios from 'axios'

const BASE_URL = 'http://localhost:8080'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' }
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('parkease_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auth service
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  googleLogin: (credential) => api.post('/auth/google', { credential }),
  verifyRegistrationOtp: (data) => api.post('/auth/register/verify', data),
  updateProfile: (id, data) => api.put(`/auth/users/${id}`, data)
}

export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  updateUserRole: (userId, role) => api.put(`/admin/users/${userId}/role`, { role }),
  toggleUserActive: (userId, isActive) => api.put(`/admin/users/${userId}/toggle-active`, { isActive }),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
}

// Booking service
export const bookingAPI = {
  create: (data) => api.post('/bookings', data),
  pay: (id) => api.post(`/bookings/${id}/pay`),
  getAll: () => api.get('/bookings'),
  getById: (id) => api.get(`/bookings/${id}`),
  getByUser: (userId) => api.get(`/bookings/user/${userId}`),
  checkIn: (id) => api.put(`/bookings/${id}/checkin`),
  checkOut: (id) => api.put(`/bookings/${id}/checkout`),
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
  refund: (id) => api.put(`/bookings/${id}/refund`),
  retryPayment: (id) => api.put(`/bookings/${id}/retry-payment`),
  getAnalytics: () => api.get('/bookings/analytics'),
  getStatusCount: () => api.get('/bookings/status-count'),
  getDetails: (id) => api.get(`/bookings/${id}/details`),
  getRecent: (userId) => api.get(`/bookings/recent/${userId}`),
  extend: (id, extraHours) => api.put(`/bookings/${id}/extend?extraHours=${extraHours}`),
}

// Parking lot service
export const lotAPI = {
  create: (data) => api.post('/lots', data),
  getAll: () => api.get('/lots'),
  getAllAdmin: () => api.get('/lots/admin/all'),
  search: (params) => api.get('/lots/search', { params }),
  getPending: () => api.get('/lots/pending'),
  approve: (id) => api.put(`/lots/${id}/approve`),
  getByManager: (managerId) => api.get(`/lots/manager/${managerId}`),
  toggle: (id) => api.put(`/lots/${id}/toggle`),
  toggleSurge: (id) => api.put(`/lots/${id}/surge`),
  suspend: (id) => api.put(`/lots/${id}/suspend`),
  addReview: (id, data) => api.post(`/lots/${id}/reviews`, data),
  getReviews: (id) => api.get(`/lots/${id}/reviews`),
}

// Spot service
export const spotAPI = {
  create: (data) => api.post('/spots', data),
  bulkCreate: (data) => api.post('/spots/bulk', data),
  update: (id, data) => api.put(`/spots/${id}`, data),
  delete: (id) => api.delete(`/spots/${id}`),
  getByLot: (lotId) => api.get(`/spots/${lotId}`),
  getSingle: (id) => api.get(`/spots/single/${id}`),
  getAvailable: (lotId) => api.get(`/spots/available/${lotId}`),
  occupy: (id) => api.put(`/spots/occupy/${id}`),
  free: (id) => api.put(`/spots/free/${id}`),
}

// Payment service
export const paymentAPI = {
  createOrder: (data) => api.post('/payments/create-order', data),
  verify: (data) => api.post('/payments/verify', data),
  make: (data) => api.post('/payments', data),
  getByBooking: (bookingId) => api.get(`/payments/booking/${bookingId}`),
  refund: (bookingId) => api.put(`/payments/refund/${bookingId}`),
  getByUser: (userId) => api.get(`/payments/user/${userId}`),
}

// Vehicle service
export const vehicleAPI = {
  add: (data) => api.post('/vehicles', data),
  update: (id, data) => api.put(`/vehicles/${id}`, data),
  getByUser: (userId) => api.get(`/vehicles/user/${userId}`),
  getById: (id) => api.get(`/vehicles/${id}`),
  delete: (id) => api.delete(`/vehicles/${id}`),
}

// Analytics service
export const analyticsAPI = {
  getPlatform: () => api.get('/analytics/platform'),
}

// Notification service
export const notifyAPI = {
  getByUser: (userId) => api.get(`/notify/user/${userId}`),
}

export default api
