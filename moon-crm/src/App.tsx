import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { TenantProvider, useTenant } from './contexts/TenantContext'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { Properties } from './pages/Properties'
import { Leads } from './pages/Leads'
import { Deals } from './pages/Deals'
import { Matching } from './pages/Matching'
import { Users } from './pages/Users'
import { Pricing } from './pages/Pricing'
import { Courses } from './pages/Courses'
import { Materials } from './pages/Materials'
import { Certificates } from './pages/Certificates'
import { Gamification } from './pages/Gamification'
import { IndustrySelector } from './pages/IndustrySelector'
import { Integrations } from './pages/Integrations'
import { Settings } from './pages/Settings'
import { ProtectedRoute } from './components/ProtectedRoute'
import { MainLayout } from './components/MainLayout'
import { OnboardingFlow } from './components/OnboardingFlow'
import { useIndustryTheme } from './hooks/useTheme'
import './index.css'

// Componente wrapper que aplica el tema según la industria
function ThemeWrapper({ children }: { children: React.ReactNode }) {
  const { industry } = useTenant()
  useIndustryTheme(industry)
  return <>{children}</>
}

// Componente que muestra onboarding o la app principal
function AppContent() {
  const { onboarding, isLoading } = useTenant()
  
  // Mostrar loading mientras carga
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }
  
  if (!onboarding.completed) {
    return <OnboardingFlow />
  }
  
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="industries" element={<IndustrySelector />} />
        <Route path="properties" element={<Properties />} />
        <Route path="courses" element={<Courses />} />
        <Route path="leads" element={<Leads />} />
        <Route path="deals" element={<Deals />} />
        <Route path="matching" element={<Matching />} />
        <Route path="users" element={<Users />} />
        <Route path="pricing" element={<Pricing />} />
        <Route path="materials" element={<Materials />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="gamification" element={<Gamification />} />
        <Route path="integrations" element={<Integrations />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <TenantProvider>
        <ThemeWrapper>
          <Router>
            <AppContent />
          </Router>
        </ThemeWrapper>
      </TenantProvider>
    </AuthProvider>
  )
}

export default App
