import { useEffect } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router'
import { Navbar } from './components/Navbar.tsx'
import { ProtectedRoute } from './components/ProtectedRoute.tsx'
import { tr } from './content/tr.ts'
import { useToast } from './context/useToast.ts'
import { HomePage } from './pages/HomePage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { NewCarPage } from './pages/NewCarPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { OrdersPage } from './pages/OrdersPage.tsx'
import { RegisterPage } from './pages/RegisterPage.tsx'

export function App() {
  return (
    <div className="min-h-screen bg-bg text-ink">
      <a href="#icerik" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">
        {tr.skipToContent}
      </a>
      <Navbar />
      <SessionWatcher />
      <main id="icerik" className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route element={<Outlet />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/cars/new" element={<ProtectedRoute><NewCarPage /></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Route>
        </Routes>
      </main>
    </div>
  )
}

function SessionWatcher() {
  const navigate = useNavigate()
  const location = useLocation()
  const { notify } = useToast()

  useEffect(() => {
    const onUnauthorized = () => {
      if (location.pathname === '/login' || location.pathname === '/register') {
        return
      }
      notify(tr.auth.sessionExpired)
      navigate('/login', { replace: true, state: { from: location.pathname } })
    }
    window.addEventListener('automarket:unauthorized', onUnauthorized)
    return () => window.removeEventListener('automarket:unauthorized', onUnauthorized)
  }, [location.pathname, navigate, notify])

  return null
}
