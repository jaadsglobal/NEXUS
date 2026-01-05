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
import { Invoices } from './pages/Invoices'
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
        {/* Real Estate */}
        <Route path="properties" element={<Properties />} />
        <Route path="leads" element={<Leads />} />
        <Route path="deals" element={<Deals />} />
        <Route path="matching" element={<Matching />} />
        {/* Education */}
        <Route path="courses" element={<Courses />} />
        <Route path="materials" element={<Materials />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="gamification" element={<Gamification />} />
        {/* E-commerce - mapear a componentes genéricos */}
        <Route path="products" element={<Properties />} />
        <Route path="orders" element={<Deals />} />
        <Route path="customers" element={<Leads />} />
        <Route path="inventory" element={<Properties />} />
        <Route path="marketing" element={<Leads />} />
        {/* Healthcare */}
        <Route path="patients" element={<Leads />} />
        <Route path="appointments" element={<Deals />} />
        <Route path="treatments" element={<Deals />} />
        <Route path="records" element={<Properties />} />
        <Route path="billing" element={<Pricing />} />
        {/* Legal */}
        <Route path="cases" element={<Deals />} />
        <Route path="clients" element={<Leads />} />
        <Route path="documents" element={<Properties />} />
        <Route path="calendar" element={<Deals />} />
        {/* Services */}
        <Route path="services" element={<Properties />} />
        <Route path="projects" element={<Deals />} />
        <Route path="quotes" element={<Deals />} />
        {/* Fitness */}
        <Route path="members" element={<Leads />} />
        <Route path="classes" element={<Courses />} />
        <Route path="trainers" element={<Users />} />
        <Route path="memberships" element={<Pricing />} />
        {/* Hospitality */}
        <Route path="reservations" element={<Deals />} />
        <Route path="rooms" element={<Properties />} />
        <Route path="guests" element={<Leads />} />
        <Route path="tables" element={<Properties />} />
        <Route path="menu" element={<Properties />} />
        <Route path="reviews" element={<Leads />} />
        <Route path="housekeeping" element={<Properties />} />
        {/* Fitness */}
        <Route path="schedule" element={<Deals />} />
        {/* Marketing Agency */}
        <Route path="campaigns" element={<Deals />} />
        <Route path="creatives" element={<Properties />} />
        <Route path="analytics" element={<Dashboard />} />
        <Route path="automations" element={<Deals />} />
        <Route path="content" element={<Properties />} />
        {/* Common */}
        <Route path="reports" element={<Dashboard />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="ai-tools" element={<Dashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="pricing" element={<Pricing />} />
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
