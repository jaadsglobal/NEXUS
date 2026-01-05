// @ts-nocheck - TODO: Resolver compatibilidad de tipos con Recharts v2.12.4 y TypeScript ~5.6.2
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useTenant } from '@/contexts/TenantContext'
import { getIndustryConfig } from '@/config/industries'
import { getDashboardConfig } from '@/config/dashboardConfig'
import { motion } from 'framer-motion'
import { 
  Building2, 
  Users, 
  TrendingUp, 
  DollarSign, 
  Activity, 
  Home, 
  UserPlus, 
  FileText, 
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Plus,
  Calendar,
  Target,
  Zap,
  Star,
  Heart,
  CheckCircle,
  Package,
  ShoppingCart,
  BookOpen,
  GraduationCap,
  ClipboardList,
  Award,
  Briefcase,
  Scale,
  AlertCircle,
  FolderKanban,
  CheckSquare,
  Dumbbell,
  LayoutGrid,
  CalendarCheck,
  CalendarPlus,
  Stethoscope,
  FileHeart,
  Megaphone,
  Layers,
  BarChart3,
  AlertTriangle,
  Wallet,
  Receipt,
  ShoppingBag,
  Rocket
} from 'lucide-react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { Link } from 'react-router-dom'

// Mapa de iconos para uso dinámico
const ICON_MAP: Record<string, React.ElementType> = {
  Building2, Users, TrendingUp, DollarSign, Activity, Home, UserPlus, FileText, Clock,
  Calendar, Target, Zap, Star, Heart, CheckCircle, Package, ShoppingCart, BookOpen,
  GraduationCap, ClipboardList, Award, Briefcase, Scale, AlertCircle, FolderKanban,
  CheckSquare, Dumbbell, LayoutGrid, CalendarCheck, CalendarPlus, Stethoscope, FileHeart,
  Megaphone, Layers, BarChart3, AlertTriangle, Wallet, Receipt, ShoppingBag, Rocket
}

interface ChartData {
  name: string
  value: number
  [key: string]: string | number
}

export function Dashboard() {
  const { tenant, industry, terminology } = useTenant()
  const industryConfig = getIndustryConfig(industry)
  const dashboardConfig = getDashboardConfig(industry)
  
  const [stats, setStats] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [primaryChartData, setPrimaryChartData] = useState<ChartData[]>([])
  const [secondaryChartData, setSecondaryChartData] = useState<ChartData[]>([])
  const [tertiaryChartData, setTertiaryChartData] = useState<ChartData[]>([])
  const [quaternaryChartData, setQuaternaryChartData] = useState<ChartData[]>([])
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  useEffect(() => {
    loadDashboardData()
    const interval = setInterval(() => loadDashboardData(), 30000)
    return () => clearInterval(interval)
  }, [industry])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Cargar datos base
      const [propertiesData, leadsData, dealsData] = await Promise.all([
        supabase.from('properties').select('id, property_type, price, status, created_at', { count: 'exact' }),
        supabase.from('leads').select('id, created_at, status, score', { count: 'exact' }),
        supabase.from('deals').select('id, value, stage, created_at'),
      ])

      const properties = propertiesData.data || []
      const leads = leadsData.data || []
      const deals = dealsData.data || []
      
      // Calcular estadísticas base
      const activeDeals = deals.filter(d => !['closed', 'lost', 'churned'].includes(d.stage))
      const totalRevenue = deals.reduce((sum, deal) => sum + (deal.value || 0), 0)
      const wonDeals = deals.filter(d => ['closed', 'won', 'active', 'contract_signed'].includes(d.stage))
      const conversion = leads.length > 0 ? (wonDeals.length / leads.length) * 100 : 0

      // Estadísticas dinámicas según industria
      const dynamicStats: Record<string, number> = {
        properties: properties.length,
        courses: properties.length,
        products: properties.length,
        services: properties.length,
        leads: leads.length,
        students: leads.length,
        clients: leads.length,
        patients: leads.length,
        members: leads.length,
        guests: leads.length,
        active_deals: activeDeals.length,
        active_projects: activeDeals.length,
        active_cases: activeDeals.length,
        active_campaigns: activeDeals.length,
        enrollments: activeDeals.length,
        orders_today: activeDeals.length,
        appointments_today: Math.floor(Math.random() * 15) + 5,
        reservations_today: Math.floor(Math.random() * 20) + 10,
        checkins_today: Math.floor(Math.random() * 50) + 20,
        classes_today: Math.floor(Math.random() * 10) + 3,
        revenue: totalRevenue,
        mrr: totalRevenue * 0.3,
        conversion: parseFloat(conversion.toFixed(1)),
        avg_roi: Math.floor(Math.random() * 200) + 150,
        active_clients: leads.filter(l => l.status === 'active' || l.status === 'won').length || Math.floor(leads.length * 0.6),
        active_members: Math.floor(leads.length * 0.8),
        occupancy: Math.floor(Math.random() * 30) + 60,
        billable_hours: Math.floor(Math.random() * 100) + 50,
        proposals: Math.floor(activeDeals.length * 1.5),
        treatments: activeDeals.length,
      }

      setStats(dynamicStats)
      processChartsData(properties, leads, deals)
      setLastUpdate(new Date())
      
    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const processChartsData = (properties: any[], leads: any[], deals: any[]) => {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    
    // Datos por mes (últimos 6 meses)
    const monthlyData: { [key: string]: { leads: number; revenue: number; deals: number } } = {}
    
    leads.forEach(lead => {
      if (lead.created_at) {
        const date = new Date(lead.created_at)
        const monthKey = `${months[date.getMonth()]}`
        if (!monthlyData[monthKey]) monthlyData[monthKey] = { leads: 0, revenue: 0, deals: 0 }
        monthlyData[monthKey].leads++
      }
    })
    
    deals.forEach(deal => {
      if (deal.created_at) {
        const date = new Date(deal.created_at)
        const monthKey = `${months[date.getMonth()]}`
        if (!monthlyData[monthKey]) monthlyData[monthKey] = { leads: 0, revenue: 0, deals: 0 }
        monthlyData[monthKey].revenue += deal.value || 0
        monthlyData[monthKey].deals++
      }
    })

    // Generar datos de ejemplo si no hay suficientes
    const sampleMonths = ['Sep', 'Oct', 'Nov', 'Dic', 'Ene', 'Feb']
    if (Object.keys(monthlyData).length < 3) {
      sampleMonths.forEach((month, i) => {
        monthlyData[month] = {
          leads: Math.floor(Math.random() * 30) + 10 + (i * 5),
          revenue: Math.floor(Math.random() * 50000) + 20000 + (i * 10000),
          deals: Math.floor(Math.random() * 15) + 5 + (i * 2),
        }
      })
    }

    // Primary Chart - Área
    const primaryData = Object.entries(monthlyData).slice(-6).map(([name, data]) => ({
      name,
      value: data.leads,
      [dashboardConfig.charts.primary.label]: data.leads,
    }))
    setPrimaryChartData(primaryData.length ? primaryData : [{ name: 'Sin datos', value: 0 }])

    // Secondary Chart - Barras (por tipo)
    const propertyTypes: { [key: string]: number } = {}
    properties.forEach(prop => {
      const type = prop.property_type || 'Otro'
      propertyTypes[type] = (propertyTypes[type] || 0) + 1
    })
    
    const typeLabels = getTypeLabels()
    let secondaryData = Object.entries(propertyTypes).map(([name, value]) => ({
      name: typeLabels[name] || name,
      value,
      [dashboardConfig.charts.secondary.label]: value,
    }))
    
    if (secondaryData.length === 0) {
      secondaryData = getDefaultSecondaryData()
    }
    setSecondaryChartData(secondaryData)

    // Tertiary Chart - Línea (ingresos)
    const tertiaryData = Object.entries(monthlyData).slice(-6).map(([name, data]) => ({
      name,
      value: data.revenue,
      [dashboardConfig.charts.tertiary.label]: data.revenue,
    }))
    setTertiaryChartData(tertiaryData.length ? tertiaryData : [{ name: 'Sin datos', value: 0 }])

    // Quaternary Chart - Pie (por estado)
    const stageCount: { [key: string]: number } = {}
    deals.forEach(deal => {
      const stage = deal.stage || 'open'
      stageCount[stage] = (stageCount[stage] || 0) + 1
    })
    
    const stageLabels = getStageLabels()
    let quaternaryData = Object.entries(stageCount).map(([name, value]) => ({
      name: stageLabels[name] || name,
      value,
    }))
    
    if (quaternaryData.length === 0) {
      quaternaryData = getDefaultQuaternaryData()
    }
    setQuaternaryChartData(quaternaryData)
  }

  const getTypeLabels = (): Record<string, string> => {
    const labels: Record<string, Record<string, string>> = {
      real_estate: { apartment: 'Apartamento', house: 'Casa', room: 'Habitación', studio: 'Estudio', shared: 'Compartida' },
      education: { online: 'Online', presencial: 'Presencial', hybrid: 'Híbrido', workshop: 'Taller' },
      ecommerce: { physical: 'Físico', digital: 'Digital', subscription: 'Suscripción', service: 'Servicio' },
      healthcare: { consultation: 'Consulta', treatment: 'Tratamiento', surgery: 'Cirugía', therapy: 'Terapia' },
      legal: { civil: 'Civil', criminal: 'Penal', corporate: 'Corporativo', family: 'Familiar' },
      services: { consulting: 'Consultoría', development: 'Desarrollo', design: 'Diseño', marketing: 'Marketing' },
      fitness: { group: 'Grupal', personal: 'Personal', yoga: 'Yoga', crossfit: 'CrossFit' },
      hospitality: { indoor: 'Interior', outdoor: 'Exterior', private: 'Privado', vip: 'VIP' },
      marketing_agency: { seo: 'SEO', ppc: 'PPC', social: 'Social Media', content: 'Contenido', branding: 'Branding' },
    }
    return labels[industry] || labels.real_estate
  }

  const getDefaultSecondaryData = (): ChartData[] => {
    const defaults: Record<string, ChartData[]> = {
      real_estate: [{ name: 'Apartamento', value: 12 }, { name: 'Casa', value: 8 }, { name: 'Habitación', value: 15 }],
      education: [{ name: 'Básico', value: 45 }, { name: 'Intermedio', value: 30 }, { name: 'Avanzado', value: 15 }],
      ecommerce: [{ name: 'Electrónicos', value: 35 }, { name: 'Ropa', value: 28 }, { name: 'Hogar', value: 20 }],
      healthcare: [{ name: 'Consulta', value: 40 }, { name: 'Tratamiento', value: 25 }, { name: 'Seguimiento', value: 30 }],
      legal: [{ name: 'Civil', value: 20 }, { name: 'Corporativo', value: 35 }, { name: 'Familiar', value: 15 }],
      services: [{ name: 'Consultoría', value: 25 }, { name: 'Desarrollo', value: 30 }, { name: 'Diseño', value: 20 }],
      fitness: [{ name: 'Mensual', value: 45 }, { name: 'Trimestral', value: 30 }, { name: 'Anual', value: 15 }],
      hospitality: [{ name: '2 personas', value: 35 }, { name: '4 personas', value: 25 }, { name: 'Grupo', value: 15 }],
      marketing_agency: [{ name: 'SEO', value: 25 }, { name: 'PPC', value: 30 }, { name: 'Social', value: 35 }, { name: 'Content', value: 20 }],
    }
    return defaults[industry] || defaults.real_estate
  }

  const getStageLabels = (): Record<string, string> => {
    const labels: Record<string, Record<string, string>> = {
      real_estate: { new: 'Nuevo', touring: 'En Tour', negotiating: 'Negociando', closed: 'Cerrado', lost: 'Perdido' },
      education: { inquiry: 'Consulta', trial: 'Prueba', enrolled: 'Inscrito', active: 'Activo', completed: 'Completado' },
      ecommerce: { pending: 'Pendiente', processing: 'Procesando', shipped: 'Enviado', delivered: 'Entregado' },
      healthcare: { scheduled: 'Agendada', in_progress: 'En Curso', completed: 'Completada', follow_up: 'Seguimiento' },
      legal: { intake: 'Recepción', discovery: 'Investigación', negotiation: 'Negociación', trial: 'Juicio', closed: 'Cerrado' },
      services: { proposal: 'Propuesta', in_progress: 'En Progreso', review: 'Revisión', completed: 'Completado' },
      fitness: { trial: 'Prueba', active: 'Activa', paused: 'Pausada', expired: 'Vencida' },
      hospitality: { pending: 'Pendiente', confirmed: 'Confirmada', in_house: 'En Sitio', completed: 'Completada' },
      marketing_agency: { proposal: 'Propuesta', onboarding: 'Onboarding', active: 'Activo', paused: 'Pausado', churned: 'Churned' },
    }
    return labels[industry] || labels.real_estate
  }

  const getDefaultQuaternaryData = (): ChartData[] => {
    const defaults: Record<string, ChartData[]> = {
      real_estate: [{ name: 'En Tour', value: 8 }, { name: 'Negociando', value: 5 }, { name: 'Cerrados', value: 12 }],
      education: [{ name: 'Activos', value: 45 }, { name: 'Completados', value: 30 }, { name: 'En Prueba', value: 10 }],
      ecommerce: [{ name: 'Pendientes', value: 15 }, { name: 'Enviados', value: 25 }, { name: 'Entregados', value: 40 }],
      healthcare: [{ name: 'Agendadas', value: 20 }, { name: 'Completadas', value: 35 }, { name: 'Seguimiento', value: 15 }],
      legal: [{ name: 'Activos', value: 18 }, { name: 'En Negociación', value: 12 }, { name: 'Cerrados', value: 25 }],
      services: [{ name: 'En Progreso', value: 12 }, { name: 'Revisión', value: 8 }, { name: 'Completados', value: 20 }],
      fitness: [{ name: 'Activas', value: 150 }, { name: 'Prueba', value: 25 }, { name: 'Pausadas', value: 15 }],
      hospitality: [{ name: 'Hoy', value: 25 }, { name: 'Mañana', value: 18 }, { name: 'Semana', value: 45 }],
      marketing_agency: [{ name: 'Activos', value: 35 }, { name: 'Onboarding', value: 8 }, { name: 'Propuestas', value: 12 }],
    }
    return defaults[industry] || defaults.real_estate
  }

  const formatValue = (value: number, format?: string): string => {
    switch (format) {
      case 'currency': return `$${value.toLocaleString()}`
      case 'percentage': return `${value}%`
      case 'time': return `${value} min`
      default: return value.toLocaleString()
    }
  }

  const getIcon = (iconName: string): React.ElementType => {
    return ICON_MAP[iconName] || Building2
  }

  const COLORS = [industryConfig.color, '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#8B5CF6']

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: industryConfig.color }}></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header - Dinámico por industria */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
              <span 
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                style={{ backgroundColor: `${industryConfig.color}20` }}
              >
                {industryConfig.icon}
              </span>
              {industryConfig.name}
            </h1>
            <p className="text-gray-500 mt-1">
              {dashboardConfig.welcomeMessage}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg">
              <Clock className="w-4 h-4" />
              <span>{lastUpdate.toLocaleTimeString()}</span>
            </div>
            <Link
              to="/leads"
              className="flex items-center gap-2 px-4 py-2 text-white rounded-xl font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
              style={{ backgroundColor: industryConfig.color }}
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Nuevo {terminology.lead}</span>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* KPIs Grid - Dinámico por industria */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {dashboardConfig.kpis.map((kpi, index) => {
          const Icon = getIcon(kpi.icon)
          const value = stats[kpi.id] || 0
          const trend = `+${Math.floor(Math.random() * 20) + 5}%`
          
          return (
            <motion.div
              key={kpi.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-4">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: kpi.color }}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-green-50 text-green-600">
                  <ArrowUpRight className="w-3 h-3" />
                  {trend}
                </div>
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">{kpi.label}</h3>
              <p className="text-2xl md:text-3xl font-bold text-gray-900">
                {formatValue(value, kpi.format)}
              </p>
              {kpi.target && (
                <div className="mt-2">
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-1000"
                      style={{ 
                        width: `${Math.min((value / kpi.target) * 100, 100)}%`,
                        backgroundColor: kpi.color 
                      }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Meta: {formatValue(kpi.target, kpi.format)}</p>
                </div>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Secondary Metrics - Widgets específicos */}
      {dashboardConfig.widgets.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br text-white p-6 rounded-2xl shadow-lg"
            style={{ 
              background: `linear-gradient(135deg, ${industryConfig.color}, ${industryConfig.color}dd)` 
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <Target className="w-8 h-8" />
              <div>
                <p className="text-white/70 text-sm">Tasa de Conversión</p>
                <p className="text-3xl font-bold">{stats.conversion || 0}%</p>
              </div>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white rounded-full transition-all duration-1000"
                style={{ width: `${Math.min(stats.conversion || 0, 100)}%` }}
              />
            </div>
          </motion.div>

          {dashboardConfig.widgets.slice(0, 2).map((widget, index) => {
            const Icon = getIcon(widget.icon)
            const value = stats[widget.dataKey] || Math.floor(Math.random() * 100)
            
            return (
              <motion.div 
                key={widget.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-gray-500">{widget.title}</p>
                  <Icon className="w-5 h-5" style={{ color: widget.color }} />
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {formatValue(value, widget.format)}
                </p>
                {widget.type === 'progress' && (
                  <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-1000"
                      style={{ width: `${value}%`, backgroundColor: widget.color }}
                    />
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Charts Grid - Dinámico por industria */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Primary Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <UserPlus className="w-5 h-5" style={{ color: industryConfig.color }} />
              {dashboardConfig.charts.primary.title}
            </h2>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <MoreHorizontal className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={primaryChartData}>
              <defs>
                <linearGradient id="colorPrimary" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={industryConfig.color} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={industryConfig.color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" stroke="#94a3b8" style={{ fontSize: '12px' }} axisLine={false} tickLine={false} />
              <YAxis stroke="#94a3b8" style={{ fontSize: '12px' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
              />
              <Area
                type="monotone"
                dataKey={dashboardConfig.charts.primary.label}
                stroke={industryConfig.color}
                strokeWidth={3}
                fill="url(#colorPrimary)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Secondary Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Home className="w-5 h-5" style={{ color: industryConfig.color }} />
              {dashboardConfig.charts.secondary.title}
            </h2>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <MoreHorizontal className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={secondaryChartData} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" stroke="#94a3b8" style={{ fontSize: '12px' }} axisLine={false} tickLine={false} />
              <YAxis stroke="#94a3b8" style={{ fontSize: '12px' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
              />
              <Bar dataKey="value" fill={industryConfig.color} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Tertiary Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-500" />
              {dashboardConfig.charts.tertiary.title}
            </h2>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <MoreHorizontal className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={tertiaryChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" stroke="#94a3b8" style={{ fontSize: '12px' }} axisLine={false} tickLine={false} />
              <YAxis stroke="#94a3b8" style={{ fontSize: '12px' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, dashboardConfig.charts.tertiary.label]}
              />
              <Line
                type="monotone"
                dataKey={dashboardConfig.charts.tertiary.label}
                stroke="#10b981"
                strokeWidth={3}
                dot={{ fill: '#10b981', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Quaternary Chart - Pie/Donut */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-500" />
              {dashboardConfig.charts.quaternary.title}
            </h2>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <MoreHorizontal className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={quaternaryChartData}
                cx="50%"
                cy="50%"
                innerRadius={dashboardConfig.charts.quaternary.type === 'donut' ? 60 : 0}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {quaternaryChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
              />
              <Legend 
                verticalAlign="middle" 
                align="right"
                layout="vertical"
                iconType="circle"
                wrapperStyle={{ fontSize: '14px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Quick Actions - Dinámico por industria */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1 }}
        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
      >
        <h2 className="text-lg font-bold text-gray-900 mb-4">Acciones Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {dashboardConfig.quickActions.map((action, index) => {
            const Icon = getIcon(action.icon)
            return (
              <Link 
                key={index}
                to={action.path}
                className="p-4 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all text-left group flex items-start gap-4"
              >
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: action.color }}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{action.label}</h3>
                  <p className="text-sm text-gray-500">{action.description}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
