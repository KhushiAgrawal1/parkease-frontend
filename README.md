# ParkEase Frontend

A professional React + Vite frontend for the ParkEase parking management backend.

## Tech Stack
- **React 18** + **Vite** (fast dev server, HMR)
- **React Router v6** – client-side routing
- **Axios** – API calls with JWT interceptor
- **Recharts** – analytics charts on dashboard
- **React Hot Toast** – elegant notifications
- **Lucide React** – icons

## Design
- Dark theme with blue/teal accent palette
- Syne (display) + DM Sans (body) typography
- Animated page transitions, hover effects, micro-interactions
- Fully responsive (mobile sidebar)

## Project Structure

```
src/
├── context/
│   └── AuthContext.jsx       # JWT auth state (login/logout)
├── services/
│   └── api.js                # All axios calls mapping to backend endpoints
├── components/
│   └── Layout.jsx            # Sidebar + topbar shell
├── pages/
│   ├── Login.jsx             # POST /auth/login
│   ├── Register.jsx          # POST /auth/register
│   ├── Dashboard.jsx         # Analytics, status charts, recent bookings
│   ├── Bookings.jsx          # Full CRUD + check-in/out/cancel/retry
│   ├── ParkingLots.jsx       # GET/POST /lots
│   ├── Spots.jsx             # GET/POST /spots + occupy/free
│   ├── Vehicles.jsx          # GET/POST/DELETE /vehicles
│   └── Payments.jsx          # GET /payments + refund
├── App.jsx                   # Router setup, protected routes
├── index.css                 # Design system (CSS variables, utilities)
└── main.jsx
```

## Backend Endpoints Covered

| Service       | Endpoint                          | Feature             |
|---------------|-----------------------------------|---------------------|
| Auth          | POST /auth/register               | Register            |
| Auth          | POST /auth/login                  | Login → JWT         |
| Booking       | POST /bookings                    | Create booking      |
| Booking       | GET /bookings                     | List all            |
| Booking       | GET /bookings/user/:userId        | User bookings       |
| Booking       | PUT /bookings/:id/checkin         | Check in            |
| Booking       | PUT /bookings/:id/checkout        | Check out           |
| Booking       | PUT /bookings/:id/cancel          | Cancel              |
| Booking       | PUT /bookings/:id/retry-payment   | Retry payment       |
| Booking       | GET /bookings/analytics           | Dashboard stats     |
| Booking       | GET /bookings/status-count        | Status breakdown    |
| Booking       | GET /bookings/:id/details         | Full details modal  |
| Booking       | GET /bookings/recent/:userId      | Recent bookings     |
| Lots          | GET /lots                         | List lots           |
| Lots          | POST /lots                        | Create lot          |
| Spots         | GET /spots/:lotId                 | Spots by lot        |
| Spots         | GET /spots/available/:lotId       | Available spots     |
| Spots         | POST /spots                       | Add spot            |
| Spots         | PUT /spots/occupy/:id             | Occupy spot         |
| Spots         | PUT /spots/free/:id               | Free spot           |
| Vehicles      | GET /vehicles/user/:userId        | User vehicles       |
| Vehicles      | POST /vehicles                    | Add vehicle         |
| Vehicles      | DELETE /vehicles/:id              | Remove vehicle      |
| Payments      | GET /payments/user/:userId        | User payments       |
| Payments      | GET /payments/booking/:bookingId  | Booking payment     |
| Payments      | PUT /payments/refund/:bookingId   | Process refund      |

## Setup & Run

### Prerequisites
- Node.js 18+
- Your ParkEase backend running on `http://localhost:8080`

### Installation

```bash
cd parkease-frontend
npm install
npm run dev
```

App runs at **http://localhost:5173**

The Vite dev server proxies `/api/*` → `http://localhost:8080` automatically.
All API calls go directly to `http://localhost:8080` (no proxy needed — backend has CORS enabled for localhost:5173).

### Build for production

```bash
npm run build
# Output in /dist folder
```

## Notes
- JWT token is stored in `localStorage` and attached to all API requests via Axios interceptor
- Backend CORS already allows `http://localhost:5173`
- No backend code was modified — this is purely a frontend layer
