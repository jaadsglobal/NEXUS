import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useTenant } from '@/contexts/TenantContext'
import { getIndustryConfig } from '@/config/industries'
import { motion, AnimatePresence } from 'framer-motion'
import { IndustrySwitcher } from './IndustrySwitcher'
import {
  Home,
  Building2,
  Users as UsersIcon,
  UserPlus,
  FileText,
  Heart,
  LogOut,
  LayoutDashboard,
  CreditCard,
  Settings,
  Bell,
  Search,
  ChevronDown,
  Menu,
  X,
  Sparkles,
  BarChart3,
  BookOpen,
  ShoppingCart,
  Calendar,
  Package,
  GraduationCap,
  Stethoscope,
  Briefcase,
  Dumbbell,
  UtensilsCrossed,
  HelpCircle,
  Zap,
  FolderOpen,
  Award,
  Trophy,
  Video,
  ClipboardList,
  Layers,
  Plug
} from 'lucide-react'
import { useState } from 'react'

// Mapeo de iconos por nombre
const ICON_MAP: Record<string, React.ElementType> = {
  LayoutDashboard,
  Building2,
  Users: UsersIcon,
  UserPlus,
  FileText,
  Heart,
  BarChart3,
  BookOpen,
  ShoppingCart,
  Calendar,
  Package,
  GraduationCap,
  Stethoscope,
  Briefcase,
  Dumbbell,
  UtensilsCrossed,
  Sparkles,
  CreditCard,
  Settings,
  FolderOpen,
  Award,
  Trophy,
  Video,
  ClipboardList,
}

export function MainLayout() {
  const { signOut, user } = useAuth()
  const { tenant, industry, terminology, modules } = useTenant()
  const location = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  const industryConfig = getIndustryConfig(industry)

  // Navegación dinámica basada en la industria
  const navItems = modules
    .filter(m => m.enabled)
    .sort((a, b) => a.order - b.order)
    .map(module => ({
      path: module.path,
      label: module.name,
      icon: ICON_MAP[module.icon] || LayoutDashboard,
    }))

  // Agregar items fijos
  const fixedItems = [
    { path: '/industries', label: 'Industrias', icon: Layers },
    { path: '/integrations', label: 'Integraciones', icon: Plug },
    { path: '/settings', label: 'Configuración', icon: Settings },
    { path: '/pricing', label: 'Planes', icon: CreditCard },
  ]

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  const currentPage = navItems.find((item) => isActive(item.path))?.label || 
                      fixedItems.find((item) => isActive(item.path))?.label || 
                      'Dashboard'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside 
        className={`fixed left-0 top-0 h-screen w-72 bg-white border-r border-gray-200 shadow-xl z-50 transition-transform duration-300 lg:translate-x-0 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-lg"
                  style={{ 
                    background: `linear-gradient(135deg, ${tenant?.branding?.primaryColor || industryConfig.color}, ${tenant?.branding?.primaryColor || industryConfig.color}dd)` 
                  }}
                >
                  {tenant?.name?.charAt(0) || 'M'}
                </div>
                <div>
                  <h1 className="font-bold text-gray-900 truncate max-w-[150px]">
                    {tenant?.name || 'Nexus'}
                  </h1>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <span>{industryConfig.icon}</span>
                    {industryConfig.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="p-4">
            <button 
              onClick={() => setIsSearchOpen(true)}
              className="w-full flex items-center gap-3 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl text-gray-500 text-sm transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Buscar...</span>
              <span className="ml-auto text-xs bg-gray-200 px-2 py-0.5 rounded">⌘K</span>
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
            <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Principal
            </p>
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.path)
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 ${
                    active
                      ? 'text-white shadow-lg'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                  style={active ? { 
                    background: `linear-gradient(135deg, ${tenant?.branding?.primaryColor || industryConfig.color}, ${tenant?.branding?.primaryColor || industryConfig.color}dd)` 
                  } : {}}
                >
                  <Icon className={`w-5 h-5 ${active ? '' : 'text-gray-400 group-hover:text-gray-600'}`} />
                  <span className="font-medium">{item.label}</span>
                  {item.path === '/matching' && (
                    <span className="ml-auto px-2 py-0.5 text-xs bg-yellow-100 text-yellow-700 rounded-full font-medium">
                      AI
                    </span>
                  )}
                </Link>
              )
            })}

            <div className="pt-4">
              <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Sistema
              </p>
              {fixedItems.map((item) => {
                const Icon = item.icon
                const active = isActive(item.path)
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 ${
                      active
                        ? 'bg-gray-900 text-white shadow-lg'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? '' : 'text-gray-400 group-hover:text-gray-600'}`} />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                )
              })}
            </div>
          </nav>

          {/* Upgrade Banner */}
          {tenant?.settings?.plan === 'starter' && (
            <div className="mx-4 mb-4 p-4 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 text-white">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-5 h-5" />
                <span className="font-semibold">Actualizar Plan</span>
              </div>
              <p className="text-sm text-white/80 mb-3">
                Desbloquea todas las funciones premium
              </p>
              <Link
                to="/pricing"
                className="block w-full py-2 bg-white text-purple-600 rounded-lg text-center font-medium text-sm hover:bg-white/90 transition-colors"
              >
                Ver Planes
              </Link>
            </div>
          )}

          {/* User Info */}
          <div className="p-4 border-t border-gray-100">
            <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors">
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold"
                style={{ 
                  background: `linear-gradient(135deg, ${tenant?.branding?.primaryColor || industryConfig.color}, ${tenant?.branding?.primaryColor || industryConfig.color}dd)` 
                }}
              >
                {user?.email?.[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.email}
                </p>
                <p className="text-xs text-gray-500 capitalize">
                  {tenant?.settings?.plan || 'Starter'} Plan
                </p>
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </div>
            <button
              onClick={() => signOut()}
              className="w-full flex items-center gap-3 px-4 py-2.5 mt-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Cerrar sesión</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:ml-72 min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 h-16 bg-white/80 backdrop-blur-xl border-b border-gray-200 z-30 flex items-center px-4 lg:px-8">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg mr-4"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex-1">
            <h2 className="text-lg font-semibold text-gray-900">
              {currentPage}
            </h2>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <IndustrySwitcher variant="dropdown" />
            <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors relative">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <HelpCircle className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
