// @ts-nocheck - TODO: Resolver compatibilidad de tipos con Recharts v2.12.4 y TypeScript ~5.6.2
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useTenant } from '@/contexts/TenantContext'
import { getIndustryConfig } from '@/config/industries'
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
  Star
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
  const { tenant, industry, terminology } = useTenant()
  const industryConfig = getIndustryConfig(industry)
  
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
      title: terminology.properties,
      value: stats.properties,
      icon: Building2,
      color: industryConfig.color,
      trend: '+12%',
      trendUp: true,
    },
    {
      title: terminology.leads,
      value: stats.leads,
      icon: Users,
      color: '#10b981',
      trend: '+8%',
      trendUp: true,
    },
    {
      title: `${terminology.deals} Abiertos`,
      value: stats.activeDeals,
      icon: TrendingUp,
      color: '#3b82f6',
      trend: '+15%',
      trendUp: true,
    },
    {
      title: 'Ingresos',
      value: `$${stats.revenue.toLocaleString()}`,
      icon: DollarSign,
      color: '#f59e0b',
      trend: '+24%',
      trendUp: true,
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

  const COLORS = [industryConfig.color, '#10B981', '#F59E0B', '#EF4444', '#3B82F6']

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: industryConfig.color }}></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              ¡Bienvenido! 👋
            </h1>
            <p className="text-gray-500 mt-1">
              Aquí está el resumen de tu {industryConfig.name.toLowerCase()} para hoy
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg">
              <Clock className="w-4 h-4" />
              <span>{lastUpdate.toLocaleTimeString()}</span>
            </div>
            <Link
              to={`/${terminology.leads.toLowerCase()}`}
              className="flex items-center gap-2 px-4 py-2 text-white rounded-xl font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
              style={{ backgroundColor: industryConfig.color }}
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Nuevo {terminology.lead}</span>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-4">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: stat.color }}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                  stat.trendUp ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                }`}>
                  {stat.trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {stat.trend}
                </div>
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">{stat.title}</h3>
              <p className="text-2xl md:text-3xl font-bold text-gray-900">{stat.value}</p>
            </motion.div>
          )
        })}
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-violet-500 to-purple-600 p-6 rounded-2xl text-white shadow-lg"
        >
          <div className="flex items-center gap-3 mb-4">
            <Target className="w-8 h-8" />
            <div>
              <p className="text-white/70 text-sm">Tasa de Conversión</p>
              <p className="text-3xl font-bold">{stats.conversion}%</p>
            </div>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-white rounded-full transition-all duration-1000"
              style={{ width: `${Math.min(stats.conversion, 100)}%` }}
            />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-500">Valor Promedio</p>
            <DollarSign className="w-5 h-5 text-gray-400" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            ${stats.avgDealValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </p>
          <p className="text-sm text-gray-500 mt-1">por {terminology.deal.toLowerCase()}</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-500">Este Mes</p>
            <Calendar className="w-5 h-5 text-gray-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-bold text-gray-900">{stats.leads}</p>
            <p className="text-sm text-green-600 font-medium">nuevos {terminology.leads.toLowerCase()}</p>
          </div>
        </motion.div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leads Over Time */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <UserPlus className="w-5 h-5" style={{ color: industryConfig.color }} />
              {terminology.leads} por Mes
            </h2>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <MoreHorizontal className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={leadsOverTime}>
              <defs>
                <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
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
                dataKey="leads"
                stroke={industryConfig.color}
                strokeWidth={3}
                fill="url(#colorLeads)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Properties by Type */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Home className="w-5 h-5" style={{ color: industryConfig.color }} />
              {terminology.properties} por Tipo
            </h2>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <MoreHorizontal className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={propertiesByType} barSize={40}>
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
              <Bar dataKey="propiedades" fill={industryConfig.color} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Revenue Over Time */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-500" />
              Ingresos por Mes
            </h2>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <MoreHorizontal className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={revenueOverTime}>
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
                formatter={(value: number) => [`$${value.toLocaleString()}`, 'Ingresos']}
              />
              <Line
                type="monotone"
                dataKey="ingresos"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ fill: '#10b981', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Deals by Stage */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-500" />
              {terminology.deals} por Etapa
            </h2>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <MoreHorizontal className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={dealsByStage}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {dealsByStage.map((entry, index) => (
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

      {/* Quick Actions */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1 }}
        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
      >
        <h2 className="text-lg font-bold text-gray-900 mb-4">Acciones Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link 
            to={`/${terminology.properties.toLowerCase()}`}
            className="p-4 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all text-left group flex items-start gap-4"
          >
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform"
              style={{ backgroundColor: industryConfig.color }}
            >
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Nuevo {terminology.property}</h3>
              <p className="text-sm text-gray-500">Agregar al catálogo</p>
            </div>
          </Link>
          <Link 
            to="/leads"
            className="p-4 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all text-left group flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Nuevo {terminology.lead}</h3>
              <p className="text-sm text-gray-500">Capturar prospecto</p>
            </div>
          </Link>
          <Link 
            to="/deals"
            className="p-4 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all text-left group flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Nuevo {terminology.deal}</h3>
              <p className="text-sm text-gray-500">Crear {terminology.deal.toLowerCase()}</p>
            </div>
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
