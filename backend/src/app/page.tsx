const ENDPOINTS = [
  'POST /api/auth/signup',
  'POST /api/auth/login',
  'POST /api/quotes',
  'GET  /api/trips?userId=&scope=upcoming|past',
  'GET  /api/drivers',
  'POST /api/drivers (admin)',
  'GET  /api/admin/requests (admin)',
  'POST /api/admin/requests/:id/quote (admin)',
  'GET  /api/admin/trips/active (admin)',
  'GET  /api/admin/trips/completed (admin)',
  'GET  /api/users/:id',
  'PATCH /api/users/:id',
]

export default function Home() {
  return (
    <main style={{ fontFamily: 'monospace', padding: 40, maxWidth: 640, margin: '0 auto' }}>
      <h1>JogiCabs API</h1>
      <p>This app is the backend API only &mdash; the frontend lives in the sibling `frontend/` folder.</p>
      <h2>Endpoints</h2>
      <ul>
        {ENDPOINTS.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
    </main>
  )
}
