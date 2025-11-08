// @ts-nocheck - TODO: Resolver compatibilidad de tipos con Recharts v2.12.4 y TypeScript ~5.6.2
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Building2, Users, TrendingUp, DollarSign, Activity, Home, UserPlus, FileText, Clock } from 'lucide-react'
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

interface DashboardStats {
  properties: number
  leads: number
  activeDeals: number
  revenue: number
  conversion: number
  avgDealValue: number
}

interface ChartData {
  name: string
  value: number
  [key: string]: string | number
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    properties: 0,
    leads: 0,
    activeDeals: 0,
    revenue: 0,
    conversion: 0,
    avgDealValue: 0,
  })
  const [loading, setLoading] = useState(true)
  const [leadsOverTime, setLeadsOverTime] = useState<ChartData[]>([])
  const [propertiesByType, setPropertiesByType] = useState<ChartData[]>([])
  const [revenueOverTime, setRevenueOverTime] = useState<ChartData[]>([])
  const [dealsByStage, setDealsByStage] = useState<ChartData[]>([])
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  useEffect(() => {
    loadDashboardData()
    
    // Auto-refresh cada 30 segundos
    const interval = setInterval(() => {
      loadDashboardData()
    }, 30000)
    
    return () => clearInterval(interval)
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Cargar estadísticas principales
      const [propertiesData, leadsData, dealsData, closedDealsData] = await Promise.all([
        supabase.from('properties').select('id, property_type', { count: 'exact' }),
        supabase.from('leads').select('id, created_at, status', { count: 'exact' }),
        supabase.from('deals').select('id, value, stage, created_at'),
        supabase.from('deals').select('id').eq('stage', 'closed'),
      ])

      const properties = propertiesData.data || []
      const leads = leadsData.data || []
      const deals = dealsData.data || []
      const closedDeals = closedDealsData.data || []
      
      const activeDeals = deals.filter(d => d.stage === 'open')
      const totalRevenue = activeDeals.reduce((sum, deal) => sum + (deal.value || 0), 0)
      const avgDealValue = activeDeals.length > 0 ? totalRevenue / activeDeals.length : 0
      const conversion = leads.length > 0 ? (closedDeals.length / leads.length) * 100 : 0

      setStats({
        properties: properties.length,
        leads: leads.length,
        activeDeals: activeDeals.length,
        revenue: totalRevenue,
        conversion: parseFloat(conversion.toFixed(1)),
        avgDealValue: avgDealValue,
      })

      // Procesar datos para gráficos
      processChartsData(properties, leads, deals)
      setLastUpdate(new Date())
      
    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const processChartsData = (properties: any[], leads: any[], deals: any[]) => {
    // Leads por mes (últimos 6 meses)
    const leadsMonthly: { [key: string]: number } = {}
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    
    leads.forEach(lead => {
      if (lead.created_at) {
        const date = new Date(lead.created_at)
        const monthKey = `${months[date.getMonth()]} ${date.getFullYear()}`
        leadsMonthly[monthKey] = (leadsMonthly[monthKey] || 0) + 1
      }
    })
    
    const leadsChartData = Object.entries(leadsMonthly).slice(-6).map(([name, value]) => ({
      name,
      leads: value,
      value,
    }))
    setLeadsOverTime(leadsChartData.length > 0 ? leadsChartData : [
      { name: 'Ene 2025', leads: 0, value: 0 },
      { name: 'Feb 2025', leads: 0, value: 0 },
    ])

    // Propiedades por tipo
    const propertyTypes: { [key: string]: number } = {}
    properties.forEach(prop => {
      const type = prop.property_type || 'Sin tipo'
      propertyTypes[type] = (propertyTypes[type] || 0) + 1
    })
    
    const typeLabels: { [key: string]: string } = {
      'apartment': 'Apartamento',
      'house': 'Casa',
      'room': 'Habitación',
      'studio': 'Estudio',
      'shared': 'Compartida',
    }
    
    const propertiesChartData = Object.entries(propertyTypes).map(([name, value]) => ({
      name: typeLabels[name] || name,
      value,
      propiedades: value,
    }))
    setPropertiesByType(propertiesChartData.length > 0 ? propertiesChartData : [
      { name: 'Apartamento', value: 0, propiedades: 0 },
    ])

    // Ingresos por mes
    const revenueMonthly: { [key: string]: number } = {}
    deals.forEach(deal => {
      if (deal.created_at && deal.value) {
        const date = new Date(deal.created_at)
        const monthKey = `${months[date.getMonth()]} ${date.getFullYear()}`
        revenueMonthly[monthKey] = (revenueMonthly[monthKey] || 0) + deal.value
      }
    })
    
    const revenueChartData = Object.entries(revenueMonthly).slice(-6).map(([name, value]) => ({
      name,
      ingresos: value,
      value,
    }))
    setRevenueOverTime(revenueChartData.length > 0 ? revenueChartData : [
      { name: 'Ene 2025', ingresos: 0, value: 0 },
    ])

    // Deals por stage
    const stageLabels: { [key: string]: string } = {
      'open': 'Abiertos',
      'negotiation': 'Negociación',
      'closed': 'Cerrados',
      'lost': 'Perdidos',
    }
    
    const dealStages: { [key: string]: number } = {}
    deals.forEach(deal => {
      const stage = deal.stage || 'open'
      dealStages[stage] = (dealStages[stage] || 0) + 1
    })
    
    const dealsChartData = Object.entries(dealStages).map(([name, value]) => ({
      name: stageLabels[name] || name,
      value,
      deals: value,
    }))
    setDealsByStage(dealsChartData.length > 0 ? dealsChartData : [
      { name: 'Abiertos', value: 0, deals: 0 },
    ])
  }

  const statCards = [
    {
      title: 'Propiedades',
      value: stats.properties,
      icon: Building2,
      color: 'from-primary-500 to-primary-600',
      bgColor: 'bg-primary-50',
      trend: '+12%',
    },
    {
      title: 'Leads Activos',
      value: stats.leads,
      icon: Users,
      color: 'from-secondary-500 to-secondary-600',
      bgColor: 'bg-secondary-50',
      trend: '+8%',
    },
    {
      title: 'Contratos Abiertos',
      value: stats.activeDeals,
      icon: TrendingUp,
      color: 'from-info to-info/80',
      bgColor: 'bg-blue-50',
      trend: '+15%',
    },
    {
      title: 'Valor Total',
      value: `$${stats.revenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'from-success to-success/80',
      bgColor: 'bg-green-50',
      trend: '+24%',
    },
  ]

  const secondaryStats = [
    {
      title: 'Tasa de Conversión',
      value: `${stats.conversion}%`,
      icon: TrendingUp,
      color: 'text-success',
    },
    {
      title: 'Valor Promedio Deal',
      value: `$${stats.avgDealValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      icon: DollarSign,
      color: 'text-primary-600',
    },
  ]

  const COLORS = ['#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#3B82F6']

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Welcome + Last Update */}
      <div className="glass-medium p-6 rounded-2xl shadow-glass-md border border-white/30">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">
              Dashboard Analítico
            </h1>
            <p className="text-neutral-600">
              Gestiona tu negocio de coliving de manera inteligente y eficiente
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-600">
            <Clock className="w-4 h-4" />
            <span>Última actualización: {lastUpdate.toLocaleTimeString()}</span>
          </div>
        </div>
      </div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.title}
              className="glass-medium p-6 rounded-2xl shadow-glass-md border border-white/30 hover:shadow-glass-lg hover:scale-105 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="text-xs font-semibold text-success flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  {stat.trend}
                </div>
              </div>
              <h3 className="text-sm font-medium text-neutral-600 mb-1">{stat.title}</h3>
              <p className="text-3xl font-bold text-neutral-900">{stat.value}</p>
            </div>
          )
        })}
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {secondaryStats.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.title}
              className="glass-light p-6 rounded-2xl shadow-glass-sm border border-white/20"
            >
              <div className="flex items-center gap-4">
                <Icon className={`w-8 h-8 ${stat.color}`} />
                <div>
                  <h3 className="text-sm font-medium text-neutral-600">{stat.title}</h3>
                  <p className="text-2xl font-bold text-neutral-900">{stat.value}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leads Over Time */}
        <div className="glass-medium p-6 rounded-2xl shadow-glass-md border border-white/30">
          <h2 className="text-xl font-bold text-neutral-900 mb-6 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-secondary-500" />
            Leads por Mes
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={leadsOverTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '12px' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  borderRadius: '12px',
                  backdropFilter: 'blur(10px)',
                }}
              />
              <Line
                type="monotone"
                dataKey="leads"
                stroke="#10B981"
                strokeWidth={3}
                dot={{ fill: '#10B981', r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Properties by Type */}
        <div className="glass-medium p-6 rounded-2xl shadow-glass-md border border-white/30">
          <h2 className="text-xl font-bold text-neutral-900 mb-6 flex items-center gap-2">
            <Home className="w-5 h-5 text-primary-500" />
            Propiedades por Tipo
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={propertiesByType}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '12px' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  borderRadius: '12px',
                  backdropFilter: 'blur(10px)',
                }}
              />
              <Bar dataKey="propiedades" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue Over Time */}
        <div className="glass-medium p-6 rounded-2xl shadow-glass-md border border-white/30">
          <h2 className="text-xl font-bold text-neutral-900 mb-6 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-success" />
            Ingresos por Mes
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueOverTime}>
              <defs>
                <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '12px' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  borderRadius: '12px',
                  backdropFilter: 'blur(10px)',
                }}
                formatter={(value: number) => `$${value.toLocaleString()}`}
              />
              <Area
                type="monotone"
                dataKey="ingresos"
                stroke="#10B981"
                strokeWidth={2}
                fill="url(#colorIngresos)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Deals by Stage */}
        <div className="glass-medium p-6 rounded-2xl shadow-glass-md border border-white/30">
          <h2 className="text-xl font-bold text-neutral-900 mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-info" />
            Contratos por Etapa
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={dealsByStage}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {dealsByStage.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  borderRadius: '12px',
                  backdropFilter: 'blur(10px)',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="glass-medium p-6 rounded-2xl shadow-glass-md border border-white/30">
        <h2 className="text-xl font-bold text-neutral-900 mb-4">Acciones Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 glass-light rounded-xl hover:shadow-glass-md hover:scale-105 transition-all duration-300 text-left group">
            <Building2 className="w-8 h-8 text-primary-500 mb-2 group-hover:scale-110 transition-transform" />
            <h3 className="font-semibold text-neutral-900">Nueva Propiedad</h3>
            <p className="text-sm text-neutral-600">Agregar propiedad al inventario</p>
          </button>
          <button className="p-4 glass-light rounded-xl hover:shadow-glass-md hover:scale-105 transition-all duration-300 text-left group">
            <Users className="w-8 h-8 text-secondary-500 mb-2 group-hover:scale-110 transition-transform" />
            <h3 className="font-semibold text-neutral-900">Nuevo Lead</h3>
            <p className="text-sm text-neutral-600">Capturar nuevo prospecto</p>
          </button>
          <button className="p-4 glass-light rounded-xl hover:shadow-glass-md hover:scale-105 transition-all duration-300 text-left group">
            <TrendingUp className="w-8 h-8 text-info mb-2 group-hover:scale-110 transition-transform" />
            <h3 className="font-semibold text-neutral-900">Nuevo Contrato</h3>
            <p className="text-sm text-neutral-600">Crear nuevo deal</p>
          </button>
        </div>
      </div>
    </div>
  )
}
