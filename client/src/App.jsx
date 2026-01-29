import { Route, Routes, useLocation } from 'react-router-dom'
import './App.scss'
import background from './assets/background.jpeg'
import Navbar from './components/navigation/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { NotificationProvider } from './contexts/NotificationContext'
import Home from './pages/Home'
import LoginPage from './pages/LoginPage'
import LobbyPage from './pages/LobbyPage'
import ProfilePage from './pages/ProfilePage'
import MatchPage from './pages/MatchPage'
import AdminPage from './pages/AdminPage'
import TestPage from './pages/TestPage'
import ResultsPage from './pages/ResultsPage'
import CreateMatchPage from './pages/CreateMatchPage'
import JoinMatchPage from './pages/JoinMatchPage'

function App() {
  const location = useLocation();
  const routesWithoutNavbar = ['/login', '/match', '/test', '/lobby', '/results', '/create-match', '/join-match'];
  const routesWithoutBackgroundImg = ['/admin', '/login'];
   const showNavbar = !routesWithoutNavbar.includes(location.pathname) && 
                  routesWithoutNavbar.every(route => !location.pathname.startsWith(route)); 
  const showBackgroundImg = !routesWithoutBackgroundImg.includes(location.pathname) &&
                  routesWithoutBackgroundImg.every(route => !location.pathname.startsWith(route));

  return (
    <NotificationProvider>
      {showBackgroundImg && <img src={background} alt="Background" className="background-image" />}
      {showNavbar && <Navbar />}
        <Routes>
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/create-match" element={<ProtectedRoute><CreateMatchPage /></ProtectedRoute>} />
          <Route path="/lobby/:matchId" element={<LobbyPage />} />
          <Route path="/match/:id" element={<ProtectedRoute><MatchPage /></ProtectedRoute>} />
          <Route path="/results" element={<ProtectedRoute><ResultsPage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
          <Route path="/admin/:page" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
          <Route path="/test" element={<TestPage />} />
          <Route path="/join-match" element={<ProtectedRoute><JoinMatchPage /></ProtectedRoute>} />
        </Routes>
    </NotificationProvider>
  )
}

export default App
