import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import {
  Home,
  Building2,
  Users as UsersIcon,
  UserPlus,
  FileText,
  Heart,
  LogOut,
  LayoutDashboard,
  CreditCard
} from 'lucide-react'

export function MainLayout() {
  const { signOut, user } = useAuth()
  const location = useLocation()

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/properties', label: 'Propiedades', icon: Building2 },
    { path: '/leads', label: 'Leads', icon: UserPlus },
    { path: '/deals', label: 'Contratos', icon: FileText },
    { path: '/matching', label: 'Matching', icon: Heart },
    { path: '/users', label: 'Usuarios', icon: UsersIcon },
    { path: '/pricing', label: 'Planes', icon: CreditCard },
  ]

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 glass-heavy border-r border-white/20 shadow-glass-lg z-10">
        <div className="flex flex-col h-full p-6">
          {/* Logo */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-primary-600 flex items-center gap-2">
              <Home className="w-8 h-8" />
              MoOn CRM
            </h1>
            <p className="text-sm text-neutral-600 mt-1">Coliving Inteligente</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                    isActive(item.path)
                      ? 'bg-primary-500 text-white shadow-glass-md'
                      : 'text-neutral-700 hover:glass-light hover:shadow-glass-sm'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* User Info */}
          <div className="pt-4 border-t border-white/20">
            <div className="flex items-center gap-3 px-4 py-3 glass-light rounded-xl mb-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-semibold">
                {user?.email?.[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-neutral-900 truncate">
                  {user?.email}
                </p>
                <p className="text-xs text-neutral-600">Admin</p>
              </div>
            </div>
            <button
              onClick={() => signOut()}
              className="w-full flex items-center gap-2 px-4 py-3 text-neutral-700 hover:text-error hover:glass-light rounded-xl transition-all duration-300"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Salir</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="ml-64 min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 h-16 glass-medium border-b border-white/20 shadow-glass-sm z-20 flex items-center px-8">
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-neutral-900">
              {navItems.find((item) => isActive(item.path))?.label || 'Dashboard'}
            </h2>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
