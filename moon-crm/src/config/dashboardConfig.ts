import { IndustryType } from '@/types/database'

// =====================================================
// CONFIGURACIÓN DINÁMICA DE DASHBOARD POR INDUSTRIA
// =====================================================

export interface DashboardWidget {
  id: string
  title: string
  type: 'stat' | 'chart' | 'list' | 'progress' | 'metric'
  icon: string
  color: string
  size: 'sm' | 'md' | 'lg' | 'xl'
  dataKey: string
  format?: 'number' | 'currency' | 'percentage' | 'time'
  chartType?: 'area' | 'bar' | 'line' | 'pie' | 'donut'
}

export interface DashboardKPI {
  id: string
  label: string
  icon: string
  color: string
  format: 'number' | 'currency' | 'percentage'
  target?: number
}

export interface QuickAction {
  label: string
  description: string
  icon: string
  color: string
  path: string
}

export interface IndustryDashboardConfig {
  welcomeMessage: string
  kpis: DashboardKPI[]
  widgets: DashboardWidget[]
  quickActions: QuickAction[]
  charts: {
    primary: { title: string; type: 'area' | 'bar' | 'line'; dataKey: string; label: string }
    secondary: { title: string; type: 'bar' | 'pie'; dataKey: string; label: string }
    tertiary: { title: string; type: 'line' | 'area'; dataKey: string; label: string }
    quaternary: { title: string; type: 'pie' | 'donut'; dataKey: string; label: string }
  }
}

// =====================================================
// CONFIGURACIÓN POR INDUSTRIA
// =====================================================

export const DASHBOARD_CONFIG: Record<IndustryType, IndustryDashboardConfig> = {
  // ===== INMOBILIARIA =====
  real_estate: {
    welcomeMessage: 'Gestiona tus propiedades y prospectos',
    kpis: [
      { id: 'properties', label: 'Propiedades', icon: 'Building2', color: '#8b5cf6', format: 'number' },
      { id: 'leads', label: 'Prospectos', icon: 'Users', color: '#10b981', format: 'number' },
      { id: 'active_deals', label: 'Contratos Activos', icon: 'FileText', color: '#3b82f6', format: 'number' },
      { id: 'revenue', label: 'Ingresos Mensuales', icon: 'DollarSign', color: '#f59e0b', format: 'currency' },
    ],
    widgets: [
      { id: 'occupancy', title: 'Tasa de Ocupación', type: 'progress', icon: 'Home', color: '#8b5cf6', size: 'md', dataKey: 'occupancy', format: 'percentage' },
      { id: 'avg_rent', title: 'Renta Promedio', type: 'metric', icon: 'DollarSign', color: '#10b981', size: 'md', dataKey: 'avg_rent', format: 'currency' },
    ],
    quickActions: [
      { label: 'Nueva Propiedad', description: 'Agregar al catálogo', icon: 'Building2', color: '#8b5cf6', path: '/properties' },
      { label: 'Nuevo Prospecto', description: 'Capturar interesado', icon: 'UserPlus', color: '#10b981', path: '/leads' },
      { label: 'Nuevo Contrato', description: 'Crear contrato', icon: 'FileText', color: '#3b82f6', path: '/deals' },
    ],
    charts: {
      primary: { title: 'Prospectos por Mes', type: 'area', dataKey: 'leads', label: 'Prospectos' },
      secondary: { title: 'Propiedades por Tipo', type: 'bar', dataKey: 'property_type', label: 'Propiedades' },
      tertiary: { title: 'Ingresos Mensuales', type: 'line', dataKey: 'revenue', label: 'Ingresos' },
      quaternary: { title: 'Contratos por Etapa', type: 'donut', dataKey: 'deal_stage', label: 'Contratos' },
    },
  },

  // ===== EDUCACIÓN =====
  education: {
    welcomeMessage: 'Panel de control académico',
    kpis: [
      { id: 'courses', label: 'Cursos Activos', icon: 'BookOpen', color: '#3b82f6', format: 'number' },
      { id: 'students', label: 'Estudiantes', icon: 'GraduationCap', color: '#10b981', format: 'number' },
      { id: 'enrollments', label: 'Matrículas del Mes', icon: 'ClipboardList', color: '#8b5cf6', format: 'number' },
      { id: 'revenue', label: 'Ingresos', icon: 'DollarSign', color: '#f59e0b', format: 'currency' },
    ],
    widgets: [
      { id: 'completion_rate', title: 'Tasa de Completado', type: 'progress', icon: 'Award', color: '#10b981', size: 'md', dataKey: 'completion', format: 'percentage' },
      { id: 'nps', title: 'NPS Estudiantes', type: 'metric', icon: 'Star', color: '#f59e0b', size: 'md', dataKey: 'nps', format: 'number' },
    ],
    quickActions: [
      { label: 'Nuevo Curso', description: 'Crear contenido', icon: 'BookOpen', color: '#3b82f6', path: '/properties' },
      { label: 'Nuevo Estudiante', description: 'Registrar alumno', icon: 'UserPlus', color: '#10b981', path: '/leads' },
      { label: 'Nueva Matrícula', description: 'Procesar inscripción', icon: 'ClipboardList', color: '#8b5cf6', path: '/deals' },
    ],
    charts: {
      primary: { title: 'Matrículas por Mes', type: 'area', dataKey: 'enrollments', label: 'Matrículas' },
      secondary: { title: 'Estudiantes por Curso', type: 'bar', dataKey: 'course_students', label: 'Estudiantes' },
      tertiary: { title: 'Ingresos por Curso', type: 'line', dataKey: 'revenue', label: 'Ingresos' },
      quaternary: { title: 'Progreso General', type: 'donut', dataKey: 'progress', label: 'Estado' },
    },
  },

  // ===== E-COMMERCE =====
  ecommerce: {
    welcomeMessage: 'Resumen de tu tienda online',
    kpis: [
      { id: 'products', label: 'Productos', icon: 'Package', color: '#10b981', format: 'number' },
      { id: 'orders_today', label: 'Pedidos Hoy', icon: 'ShoppingCart', color: '#3b82f6', format: 'number' },
      { id: 'revenue', label: 'Ventas del Día', icon: 'DollarSign', color: '#f59e0b', format: 'currency' },
      { id: 'conversion', label: 'Conversión', icon: 'TrendingUp', color: '#8b5cf6', format: 'percentage' },
    ],
    widgets: [
      { id: 'avg_order', title: 'Ticket Promedio', type: 'metric', icon: 'Receipt', color: '#f59e0b', size: 'md', dataKey: 'avg_order', format: 'currency' },
      { id: 'cart_abandonment', title: 'Carritos Abandonados', type: 'metric', icon: 'ShoppingBag', color: '#ef4444', size: 'md', dataKey: 'abandoned', format: 'number' },
    ],
    quickActions: [
      { label: 'Nuevo Producto', description: 'Agregar al catálogo', icon: 'Package', color: '#10b981', path: '/properties' },
      { label: 'Ver Pedidos', description: 'Gestionar ventas', icon: 'ShoppingCart', color: '#3b82f6', path: '/deals' },
      { label: 'Clientes', description: 'Base de clientes', icon: 'Users', color: '#8b5cf6', path: '/leads' },
    ],
    charts: {
      primary: { title: 'Ventas por Día', type: 'area', dataKey: 'sales', label: 'Ventas' },
      secondary: { title: 'Top Productos', type: 'bar', dataKey: 'products', label: 'Unidades' },
      tertiary: { title: 'Ingresos Semanales', type: 'line', dataKey: 'revenue', label: 'Ingresos' },
      quaternary: { title: 'Pedidos por Estado', type: 'donut', dataKey: 'order_status', label: 'Pedidos' },
    },
  },

  // ===== SALUD/CLÍNICAS =====
  healthcare: {
    welcomeMessage: 'Panel de gestión clínica',
    kpis: [
      { id: 'appointments_today', label: 'Citas Hoy', icon: 'CalendarCheck', color: '#ef4444', format: 'number' },
      { id: 'patients', label: 'Pacientes Activos', icon: 'Heart', color: '#ec4899', format: 'number' },
      { id: 'treatments', label: 'Tratamientos en Curso', icon: 'Stethoscope', color: '#3b82f6', format: 'number' },
      { id: 'revenue', label: 'Facturación del Mes', icon: 'DollarSign', color: '#10b981', format: 'currency' },
    ],
    widgets: [
      { id: 'satisfaction', title: 'Satisfacción', type: 'progress', icon: 'Star', color: '#f59e0b', size: 'md', dataKey: 'satisfaction', format: 'percentage' },
      { id: 'avg_wait', title: 'Espera Promedio', type: 'metric', icon: 'Clock', color: '#6366f1', size: 'md', dataKey: 'wait_time', format: 'time' },
    ],
    quickActions: [
      { label: 'Nueva Cita', description: 'Agendar consulta', icon: 'CalendarPlus', color: '#ef4444', path: '/deals' },
      { label: 'Nuevo Paciente', description: 'Registrar paciente', icon: 'UserPlus', color: '#ec4899', path: '/leads' },
      { label: 'Expedientes', description: 'Ver historiales', icon: 'FileHeart', color: '#3b82f6', path: '/properties' },
    ],
    charts: {
      primary: { title: 'Citas por Semana', type: 'area', dataKey: 'appointments', label: 'Citas' },
      secondary: { title: 'Pacientes por Tratamiento', type: 'bar', dataKey: 'treatments', label: 'Pacientes' },
      tertiary: { title: 'Facturación Mensual', type: 'line', dataKey: 'billing', label: 'Facturación' },
      quaternary: { title: 'Tipos de Consulta', type: 'pie', dataKey: 'consultation_type', label: 'Consultas' },
    },
  },

  // ===== LEGAL/ABOGADOS =====
  legal: {
    welcomeMessage: 'Panel de gestión jurídica',
    kpis: [
      { id: 'active_cases', label: 'Casos Activos', icon: 'Briefcase', color: '#6366f1', format: 'number' },
      { id: 'clients', label: 'Clientes', icon: 'Users', color: '#10b981', format: 'number' },
      { id: 'billable_hours', label: 'Horas Facturables', icon: 'Clock', color: '#f59e0b', format: 'number' },
      { id: 'revenue', label: 'Honorarios del Mes', icon: 'DollarSign', color: '#8b5cf6', format: 'currency' },
    ],
    widgets: [
      { id: 'win_rate', title: 'Tasa de Éxito', type: 'progress', icon: 'Scale', color: '#10b981', size: 'md', dataKey: 'win_rate', format: 'percentage' },
      { id: 'pending_deadlines', title: 'Plazos Pendientes', type: 'metric', icon: 'AlertCircle', color: '#ef4444', size: 'md', dataKey: 'deadlines', format: 'number' },
    ],
    quickActions: [
      { label: 'Nuevo Caso', description: 'Abrir expediente', icon: 'Briefcase', color: '#6366f1', path: '/deals' },
      { label: 'Nuevo Cliente', description: 'Registrar cliente', icon: 'UserPlus', color: '#10b981', path: '/leads' },
      { label: 'Documentos', description: 'Gestión documental', icon: 'FileText', color: '#3b82f6', path: '/properties' },
    ],
    charts: {
      primary: { title: 'Casos por Mes', type: 'area', dataKey: 'cases', label: 'Casos' },
      secondary: { title: 'Casos por Tipo', type: 'bar', dataKey: 'case_type', label: 'Cantidad' },
      tertiary: { title: 'Honorarios Mensuales', type: 'line', dataKey: 'fees', label: 'Honorarios' },
      quaternary: { title: 'Estado de Casos', type: 'donut', dataKey: 'case_status', label: 'Casos' },
    },
  },

  // ===== SERVICIOS PROFESIONALES =====
  services: {
    welcomeMessage: 'Panel de proyectos y clientes',
    kpis: [
      { id: 'active_projects', label: 'Proyectos Activos', icon: 'FolderKanban', color: '#f59e0b', format: 'number' },
      { id: 'clients', label: 'Clientes', icon: 'Users', color: '#10b981', format: 'number' },
      { id: 'proposals', label: 'Propuestas Enviadas', icon: 'FileText', color: '#3b82f6', format: 'number' },
      { id: 'revenue', label: 'Facturación', icon: 'DollarSign', color: '#8b5cf6', format: 'currency' },
    ],
    widgets: [
      { id: 'conversion_rate', title: 'Conversión Propuestas', type: 'progress', icon: 'TrendingUp', color: '#10b981', size: 'md', dataKey: 'conversion', format: 'percentage' },
      { id: 'pending_tasks', title: 'Tareas Pendientes', type: 'metric', icon: 'CheckSquare', color: '#f59e0b', size: 'md', dataKey: 'tasks', format: 'number' },
    ],
    quickActions: [
      { label: 'Nuevo Proyecto', description: 'Iniciar proyecto', icon: 'FolderKanban', color: '#f59e0b', path: '/deals' },
      { label: 'Nueva Propuesta', description: 'Crear propuesta', icon: 'FileText', color: '#3b82f6', path: '/properties' },
      { label: 'Nuevo Cliente', description: 'Registrar cliente', icon: 'UserPlus', color: '#10b981', path: '/leads' },
    ],
    charts: {
      primary: { title: 'Proyectos por Mes', type: 'area', dataKey: 'projects', label: 'Proyectos' },
      secondary: { title: 'Ingresos por Cliente', type: 'bar', dataKey: 'client_revenue', label: 'Ingresos' },
      tertiary: { title: 'Facturación Mensual', type: 'line', dataKey: 'billing', label: 'Facturación' },
      quaternary: { title: 'Proyectos por Estado', type: 'donut', dataKey: 'project_status', label: 'Proyectos' },
    },
  },

  // ===== FITNESS/GIMNASIOS =====
  fitness: {
    welcomeMessage: 'Panel de control del gimnasio',
    kpis: [
      { id: 'active_members', label: 'Miembros Activos', icon: 'Users', color: '#ec4899', format: 'number' },
      { id: 'checkins_today', label: 'Check-ins Hoy', icon: 'CheckCircle', color: '#10b981', format: 'number' },
      { id: 'classes_today', label: 'Clases Hoy', icon: 'Dumbbell', color: '#f59e0b', format: 'number' },
      { id: 'mrr', label: 'Ingresos Recurrentes', icon: 'DollarSign', color: '#8b5cf6', format: 'currency' },
    ],
    widgets: [
      { id: 'retention', title: 'Retención', type: 'progress', icon: 'Heart', color: '#ec4899', size: 'md', dataKey: 'retention', format: 'percentage' },
      { id: 'avg_visits', title: 'Visitas/Semana Promedio', type: 'metric', icon: 'Activity', color: '#10b981', size: 'md', dataKey: 'avg_visits', format: 'number' },
    ],
    quickActions: [
      { label: 'Nuevo Miembro', description: 'Registrar membresía', icon: 'UserPlus', color: '#ec4899', path: '/leads' },
      { label: 'Nueva Clase', description: 'Programar sesión', icon: 'Dumbbell', color: '#f59e0b', path: '/properties' },
      { label: 'Check-in', description: 'Registrar entrada', icon: 'CheckCircle', color: '#10b981', path: '/deals' },
    ],
    charts: {
      primary: { title: 'Check-ins por Día', type: 'area', dataKey: 'checkins', label: 'Check-ins' },
      secondary: { title: 'Clases más Populares', type: 'bar', dataKey: 'classes', label: 'Asistencia' },
      tertiary: { title: 'Ingresos Mensuales', type: 'line', dataKey: 'revenue', label: 'Ingresos' },
      quaternary: { title: 'Membresías por Tipo', type: 'donut', dataKey: 'membership_type', label: 'Miembros' },
    },
  },

  // ===== HOSPITALIDAD =====
  hospitality: {
    welcomeMessage: 'Panel de reservaciones',
    kpis: [
      { id: 'reservations_today', label: 'Reservaciones Hoy', icon: 'CalendarCheck', color: '#14b8a6', format: 'number' },
      { id: 'guests', label: 'Huéspedes Activos', icon: 'Users', color: '#10b981', format: 'number' },
      { id: 'occupancy', label: 'Ocupación', icon: 'LayoutGrid', color: '#f59e0b', format: 'percentage' },
      { id: 'revenue', label: 'Ingresos del Día', icon: 'DollarSign', color: '#8b5cf6', format: 'currency' },
    ],
    widgets: [
      { id: 'avg_rating', title: 'Rating Promedio', type: 'metric', icon: 'Star', color: '#f59e0b', size: 'md', dataKey: 'rating', format: 'number' },
      { id: 'pending_checkins', title: 'Check-ins Pendientes', type: 'metric', icon: 'Clock', color: '#3b82f6', size: 'md', dataKey: 'pending', format: 'number' },
    ],
    quickActions: [
      { label: 'Nueva Reservación', description: 'Crear reserva', icon: 'CalendarPlus', color: '#14b8a6', path: '/deals' },
      { label: 'Nuevo Huésped', description: 'Registrar cliente', icon: 'UserPlus', color: '#10b981', path: '/leads' },
      { label: 'Ver Mesas', description: 'Gestión de mesas', icon: 'LayoutGrid', color: '#f59e0b', path: '/properties' },
    ],
    charts: {
      primary: { title: 'Reservaciones por Día', type: 'area', dataKey: 'reservations', label: 'Reservas' },
      secondary: { title: 'Ingresos por Zona', type: 'bar', dataKey: 'zone_revenue', label: 'Ingresos' },
      tertiary: { title: 'Ocupación Semanal', type: 'line', dataKey: 'occupancy', label: 'Ocupación' },
      quaternary: { title: 'Tipo de Reservación', type: 'pie', dataKey: 'reservation_type', label: 'Reservas' },
    },
  },

  // ===== AGENCIA DE MARKETING =====
  marketing_agency: {
    welcomeMessage: 'Panel de rendimiento de la agencia',
    kpis: [
      { id: 'mrr', label: 'MRR (Retainers)', icon: 'DollarSign', color: '#f97316', format: 'currency', target: 50000 },
      { id: 'active_clients', label: 'Clientes Activos', icon: 'Building2', color: '#10b981', format: 'number' },
      { id: 'active_campaigns', label: 'Campañas Activas', icon: 'Megaphone', color: '#3b82f6', format: 'number' },
      { id: 'avg_roi', label: 'ROI Promedio', icon: 'TrendingUp', color: '#8b5cf6', format: 'percentage' },
    ],
    widgets: [
      { id: 'client_health', title: 'Salud de Clientes', type: 'progress', icon: 'Heart', color: '#10b981', size: 'md', dataKey: 'health', format: 'percentage' },
      { id: 'churn_risk', title: 'En Riesgo de Churn', type: 'metric', icon: 'AlertTriangle', color: '#ef4444', size: 'md', dataKey: 'churn_risk', format: 'number' },
      { id: 'nps', title: 'NPS Score', type: 'metric', icon: 'Star', color: '#f59e0b', size: 'md', dataKey: 'nps', format: 'number' },
      { id: 'ltv', title: 'LTV Promedio', type: 'metric', icon: 'Wallet', color: '#8b5cf6', size: 'md', dataKey: 'ltv', format: 'currency' },
    ],
    quickActions: [
      { label: 'Nuevo Prospecto', description: 'Capturar lead B2B', icon: 'UserPlus', color: '#f97316', path: '/leads' },
      { label: 'Nueva Campaña', description: 'Lanzar campaña', icon: 'Megaphone', color: '#3b82f6', path: '/deals' },
      { label: 'Nuevo Servicio', description: 'Definir oferta', icon: 'Layers', color: '#10b981', path: '/properties' },
      { label: 'Reporte ROI', description: 'Generar informe', icon: 'BarChart3', color: '#8b5cf6', path: '/reports' },
    ],
    charts: {
      primary: { title: 'MRR por Mes', type: 'area', dataKey: 'mrr', label: 'MRR' },
      secondary: { title: 'Clientes por Servicio', type: 'bar', dataKey: 'service_clients', label: 'Clientes' },
      tertiary: { title: 'ROI por Campaña', type: 'line', dataKey: 'campaign_roi', label: 'ROI %' },
      quaternary: { title: 'Pipeline de Ventas', type: 'donut', dataKey: 'pipeline', label: 'Oportunidades' },
    },
  },
}

// Helper para obtener configuración
export const getDashboardConfig = (industry: IndustryType): IndustryDashboardConfig => {
  return DASHBOARD_CONFIG[industry] || DASHBOARD_CONFIG.real_estate
}

// Obtener iconos dinámicamente (se importarán en el componente)
export const getIconByName = (iconName: string) => {
  // Esto se manejará en el componente Dashboard
  return iconName
}
