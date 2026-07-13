import { Route, Routes } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import TripsPage from './pages/TripsPage'
import ProfilePage from './pages/ProfilePage'
import AuthPage from './pages/AuthPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import InfoPage from './pages/InfoPage'
import DriverDashboardPage from './pages/DriverDashboardPage'
import DriverSetPasswordPage from './pages/DriverSetPasswordPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/trips" element={<TripsPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/admin" element={<AdminDashboardPage />} />
      <Route path="/info/:slug" element={<InfoPage />} />
      <Route path="/driver" element={<DriverDashboardPage />} />
      <Route path="/driver/set-password" element={<DriverSetPasswordPage />} />
    </Routes>
  )
}

export default App
