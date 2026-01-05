import { motion } from 'framer-motion'
import { IndustrySwitcher } from '@/components/IndustrySwitcher'
import { useTenant } from '@/contexts/TenantContext'
import { getIndustryConfig, INDUSTRIES } from '@/config/industries'
import { 
  ArrowRight, 
  Sparkles, 
  Zap, 
  Target, 
  TrendingUp,
  CheckCircle,
  Building2,
  BookOpen,
  ShoppingCart,
  Heart,
  Scale,
  Briefcase,
  Dumbbell,
  Hotel,
  Rocket
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { IndustryType } from '@/types/database'

const INDUSTRY_ICONS: Record<IndustryType, React.ElementType> = {
  real_estate: Building2,
  education: BookOpen,
  ecommerce: ShoppingCart,
  healthcare: Heart,
  legal: Scale,
  services: Briefcase,
  fitness: Dumbbell,
  hospitality: Hotel,
  marketing_agency: Rocket,
}

const INDUSTRY_FEATURES: Record<IndustryType, string[]> = {
  real_estate: ['Matching IA Inquilino-Propiedad', 'Tours Virtuales 360°', 'Gestión de Contratos', 'Portal del Inquilino'],
  education: ['Cursos con Módulos y Lecciones', 'Certificados Digitales', 'Gamificación y Badges', 'Materiales Multimedia'],
  ecommerce: ['Carrito Abandonado Recovery', 'Gestión de Inventario', 'Múltiples Monedas', 'Integraciones de Pago'],
  healthcare: ['Historial del Paciente', 'Agenda de Citas', 'Recetas Electrónicas', 'Portal del Paciente'],
  legal: ['Gestión de Casos', 'Facturación por Horas', 'Calendario Legal', 'Documentos Seguros'],
  services: ['Pipeline de Proyectos', 'Seguimiento de Tiempo', 'Presupuestos y Facturas', 'Portal del Cliente'],
  fitness: ['Membresías', 'Reserva de Clases', 'Rutinas Personalizadas', 'Tracking de Progreso'],
  hospitality: ['Reservas en Tiempo Real', 'Gestión de Habitaciones', 'Check-in Digital', 'Reviews y Reputación'],
  marketing_agency: ['Pipeline de Ventas B2B', 'Gestión de Retainers', 'ROI por Cliente', 'Reportes Automatizados'],
}

export function IndustrySelector() {
  const { industry, setIndustry } = useTenant()
  const navigate = useNavigate()
  const currentConfig = getIndustryConfig(industry)
  const industries = Object.values(INDUSTRIES)

  const handleIndustrySelect = (newIndustry: IndustryType) => {
    setIndustry(newIndustry)
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8 md:p-12"
      >
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVHJhbnNmb3JtPSJyb3RhdGUoNDUpIj48cGF0aCBkPSJNLTEwIDMwaDYwdjJoLTYweiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3QgZmlsbD0idXJsKCNhKSIgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIvPjwvc3ZnPg==')] opacity-40" />
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            <span className="text-yellow-400 text-sm font-medium">CRM Multi-Industria</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">
            Nexus CRM
          </h1>
          <p className="text-xl text-white/70 max-w-2xl mb-6">
            El CRM definitivo adaptado a tu sector. 8 industrias, una plataforma, 
            resultados extraordinarios.
          </p>
          
          {/* Current Industry Badge */}
          <div className="inline-flex items-center gap-3 px-4 py-3 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl"
              style={{ backgroundColor: `${currentConfig.color}30` }}
            >
              {currentConfig.icon}
            </div>
            <div>
              <p className="text-white/60 text-xs">Viendo industria</p>
              <p className="text-white font-semibold">{currentConfig.name}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Industrias', value: '8', icon: Target, color: 'from-violet-500 to-purple-500' },
          { label: 'Módulos', value: '50+', icon: Zap, color: 'from-blue-500 to-cyan-500' },
          { label: 'Automatizaciones', value: '100+', icon: Sparkles, color: 'from-amber-500 to-orange-500' },
          { label: 'Empresas', value: '10K+', icon: TrendingUp, color: 'from-emerald-500 to-teal-500' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i }}
            className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}>
              <stat.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Industry Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Selecciona una Industria</h2>
          <p className="text-gray-500">Haz clic para explorar cada sector</p>
        </div>
        
        <IndustrySwitcher variant="inline" onSelect={handleIndustrySelect} />
      </div>

      {/* Selected Industry Details */}
      <motion.div
        key={industry}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden"
      >
        <div 
          className="p-8"
          style={{ background: `linear-gradient(135deg, ${currentConfig.color}15, ${currentConfig.color}05)` }}
        >
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div 
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-lg"
              style={{ backgroundColor: currentConfig.color }}
            >
              {currentConfig.icon}
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-900">{currentConfig.name}</h3>
              <p className="text-gray-600 mt-1">{currentConfig.description}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                {currentConfig.modules.filter(m => m.enabled).map((mod) => (
                  <span 
                    key={mod.id}
                    className="px-3 py-1.5 rounded-full text-sm font-medium"
                    style={{ 
                      backgroundColor: `${currentConfig.color}20`,
                      color: currentConfig.color 
                    }}
                  >
                    {mod.name}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all"
              style={{ backgroundColor: currentConfig.color }}
            >
              <span>Ir al Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-8 border-t border-gray-100">
          <h4 className="font-semibold text-gray-900 mb-4">Características Exclusivas</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {INDUSTRY_FEATURES[industry].map((feature, i) => (
              <motion.div
                key={feature}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * i }}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl"
              >
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">{feature}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="p-8 bg-gray-50 border-t border-gray-100">
          <h4 className="font-semibold text-gray-900 mb-4">Terminología Adaptada</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(currentConfig.terminology).slice(0, 4).map(([key, value]) => (
              <div key={key} className="text-center p-4 bg-white rounded-xl border border-gray-200">
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{key}</p>
                <p className="font-semibold text-gray-900">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* All Industries Overview */}
      <div className="bg-white rounded-3xl border border-gray-200 p-8">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Comparativa de Industrias</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Industria</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Módulos</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Terminología Lead</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Terminología Deal</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">Acción</th>
              </tr>
            </thead>
            <tbody>
              {industries.map((config) => {
                const Icon = INDUSTRY_ICONS[config.id]
                const isActive = config.id === industry
                return (
                  <tr 
                    key={config.id} 
                    className={`border-b border-gray-100 transition-colors ${
                      isActive ? 'bg-primary-50' : 'hover:bg-gray-50'
                    }`}
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{ 
                            backgroundColor: `${config.color}20`,
                            color: config.color 
                          }}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-medium text-gray-900">{config.name}</span>
                        {isActive && (
                          <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full font-medium">
                            Activa
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-gray-600">
                      {config.modules.filter(m => m.enabled).length} módulos
                    </td>
                    <td className="py-4 px-4 text-gray-600">{config.terminology.lead}</td>
                    <td className="py-4 px-4 text-gray-600">{config.terminology.deal}</td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => handleIndustrySelect(config.id)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-gray-200 text-gray-500 cursor-default'
                            : 'bg-gray-900 text-white hover:bg-gray-800'
                        }`}
                        disabled={isActive}
                      >
                        {isActive ? 'Seleccionada' : 'Seleccionar'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
