import { IndustryType } from '@/types/database'

// =====================================================
// CONFIGURACIÓN DINÁMICA DE LEADS POR INDUSTRIA
// =====================================================

export interface LeadStage {
  value: string
  label: string
  color: string
}

export interface LeadField {
  name: string
  label: string
  type: 'text' | 'number' | 'date' | 'select' | 'textarea'
  options?: { value: string; label: string }[]
  required?: boolean
  placeholder?: string
  showInTable?: boolean
  showInForm?: boolean
}

export interface IndustryLeadConfig {
  stages: LeadStage[]
  fields: LeadField[]
  tableColumns: string[]
  sources: { value: string; label: string }[]
}

// Colores para estados
const STAGE_COLORS = {
  info: 'bg-info/10 text-info border-info/20',
  primary: 'bg-primary-100 text-primary-600 border-primary-200',
  secondary: 'bg-secondary-100 text-secondary-600 border-secondary-200',
  purple: 'bg-purple-100 text-purple-600 border-purple-200',
  warning: 'bg-warning/10 text-warning border-warning/20',
  success: 'bg-success/10 text-success border-success/20',
  neutral: 'bg-neutral-100 text-neutral-600 border-neutral-200',
  pink: 'bg-pink-100 text-pink-600 border-pink-200',
  teal: 'bg-teal-100 text-teal-600 border-teal-200',
  amber: 'bg-amber-100 text-amber-600 border-amber-200',
}

// =====================================================
// CONFIGURACIÓN POR INDUSTRIA
// =====================================================

export const LEAD_CONFIG: Record<IndustryType, IndustryLeadConfig> = {
  real_estate: {
    stages: [
      { value: 'new', label: 'Nuevo', color: STAGE_COLORS.info },
      { value: 'contacted', label: 'Contactado', color: STAGE_COLORS.primary },
      { value: 'qualified', label: 'Calificado', color: STAGE_COLORS.secondary },
      { value: 'touring', label: 'En Tour', color: STAGE_COLORS.purple },
      { value: 'negotiating', label: 'Negociando', color: STAGE_COLORS.warning },
      { value: 'won', label: 'Ganado', color: STAGE_COLORS.success },
      { value: 'lost', label: 'Perdido', color: STAGE_COLORS.neutral },
    ],
    fields: [
      { name: 'budget_min', label: 'Presupuesto mínimo', type: 'number', showInForm: true, showInTable: true },
      { name: 'budget_max', label: 'Presupuesto máximo', type: 'number', showInForm: true, showInTable: true },
      { name: 'move_in_date', label: 'Fecha de mudanza', type: 'date', showInForm: true },
      { name: 'preferred_rooms', label: 'Habitaciones deseadas', type: 'number', showInForm: true },
      { name: 'preferred_zone', label: 'Zona preferida', type: 'text', showInForm: true },
    ],
    tableColumns: ['lead', 'contact', 'status', 'score', 'budget'],
    sources: [
      { value: 'website', label: 'Sitio Web' },
      { value: 'referral', label: 'Referido' },
      { value: 'portal', label: 'Portal Inmobiliario' },
      { value: 'social_media', label: 'Redes Sociales' },
      { value: 'walk_in', label: 'Llegada Directa' },
      { value: 'other', label: 'Otro' },
    ],
  },

  education: {
    stages: [
      { value: 'inquiry', label: 'Consulta', color: STAGE_COLORS.info },
      { value: 'interested', label: 'Interesado', color: STAGE_COLORS.primary },
      { value: 'trial', label: 'Clase Prueba', color: STAGE_COLORS.purple },
      { value: 'enrolled', label: 'Inscrito', color: STAGE_COLORS.success },
      { value: 'active', label: 'Activo', color: STAGE_COLORS.teal },
      { value: 'completed', label: 'Completado', color: STAGE_COLORS.secondary },
      { value: 'lost', label: 'Perdido', color: STAGE_COLORS.neutral },
    ],
    fields: [
      { name: 'interested_courses', label: 'Cursos de interés', type: 'text', showInForm: true, showInTable: true },
      { name: 'education_level', label: 'Nivel educativo', type: 'select', showInForm: true, options: [
        { value: 'beginner', label: 'Principiante' },
        { value: 'intermediate', label: 'Intermedio' },
        { value: 'advanced', label: 'Avanzado' },
      ]},
      { name: 'learning_goals', label: 'Objetivos de aprendizaje', type: 'textarea', showInForm: true },
      { name: 'availability', label: 'Disponibilidad horaria', type: 'text', showInForm: true },
    ],
    tableColumns: ['lead', 'contact', 'status', 'score', 'courses'],
    sources: [
      { value: 'website', label: 'Sitio Web' },
      { value: 'referral', label: 'Referido' },
      { value: 'social_media', label: 'Redes Sociales' },
      { value: 'webinar', label: 'Webinar' },
      { value: 'ads', label: 'Publicidad' },
      { value: 'other', label: 'Otro' },
    ],
  },

  ecommerce: {
    stages: [
      { value: 'visitor', label: 'Visitante', color: STAGE_COLORS.info },
      { value: 'cart_abandoned', label: 'Carrito Abandonado', color: STAGE_COLORS.warning },
      { value: 'first_purchase', label: 'Primera Compra', color: STAGE_COLORS.primary },
      { value: 'repeat', label: 'Comprador Recurrente', color: STAGE_COLORS.success },
      { value: 'vip', label: 'VIP', color: STAGE_COLORS.purple },
      { value: 'churned', label: 'Inactivo', color: STAGE_COLORS.neutral },
    ],
    fields: [
      { name: 'cart_value', label: 'Valor del carrito', type: 'number', showInForm: true, showInTable: true },
      { name: 'last_visit', label: 'Última visita', type: 'date', showInForm: true },
      { name: 'total_purchases', label: 'Total compras', type: 'number', showInForm: true, showInTable: true },
      { name: 'favorite_category', label: 'Categoría favorita', type: 'text', showInForm: true },
      { name: 'customer_segment', label: 'Segmento', type: 'select', showInForm: true, options: [
        { value: 'new', label: 'Nuevo' },
        { value: 'returning', label: 'Recurrente' },
        { value: 'premium', label: 'Premium' },
      ]},
    ],
    tableColumns: ['lead', 'contact', 'status', 'score', 'cart_value'],
    sources: [
      { value: 'direct', label: 'Directo' },
      { value: 'google', label: 'Google' },
      { value: 'social_media', label: 'Redes Sociales' },
      { value: 'email', label: 'Email Marketing' },
      { value: 'affiliate', label: 'Afiliado' },
      { value: 'ads', label: 'Publicidad' },
    ],
  },

  healthcare: {
    stages: [
      { value: 'inquiry', label: 'Consulta', color: STAGE_COLORS.info },
      { value: 'scheduled', label: 'Cita Agendada', color: STAGE_COLORS.primary },
      { value: 'evaluation', label: 'En Evaluación', color: STAGE_COLORS.purple },
      { value: 'in_treatment', label: 'En Tratamiento', color: STAGE_COLORS.warning },
      { value: 'follow_up', label: 'Seguimiento', color: STAGE_COLORS.teal },
      { value: 'completed', label: 'Alta', color: STAGE_COLORS.success },
      { value: 'lost', label: 'Perdido', color: STAGE_COLORS.neutral },
    ],
    fields: [
      { name: 'symptoms', label: 'Síntomas/Motivo consulta', type: 'textarea', showInForm: true },
      { name: 'insurance', label: 'Seguro médico', type: 'text', showInForm: true, showInTable: true },
      { name: 'urgency_level', label: 'Nivel de urgencia', type: 'select', showInForm: true, showInTable: true, options: [
        { value: 'low', label: 'Baja' },
        { value: 'medium', label: 'Media' },
        { value: 'high', label: 'Alta' },
        { value: 'emergency', label: 'Emergencia' },
      ]},
      { name: 'preferred_doctor', label: 'Doctor preferido', type: 'text', showInForm: true },
      { name: 'allergies', label: 'Alergias conocidas', type: 'text', showInForm: true },
    ],
    tableColumns: ['lead', 'contact', 'status', 'urgency', 'insurance'],
    sources: [
      { value: 'website', label: 'Sitio Web' },
      { value: 'referral', label: 'Referido' },
      { value: 'doctor_referral', label: 'Referido por Doctor' },
      { value: 'insurance', label: 'Aseguradora' },
      { value: 'walk_in', label: 'Llegada Directa' },
      { value: 'emergency', label: 'Emergencia' },
    ],
  },

  legal: {
    stages: [
      { value: 'consultation', label: 'Consulta Inicial', color: STAGE_COLORS.info },
      { value: 'evaluation', label: 'Evaluación', color: STAGE_COLORS.primary },
      { value: 'proposal', label: 'Propuesta Enviada', color: STAGE_COLORS.purple },
      { value: 'retained', label: 'Contratado', color: STAGE_COLORS.success },
      { value: 'active_case', label: 'Caso Activo', color: STAGE_COLORS.warning },
      { value: 'closed', label: 'Cerrado', color: STAGE_COLORS.secondary },
      { value: 'lost', label: 'Perdido', color: STAGE_COLORS.neutral },
    ],
    fields: [
      { name: 'case_type', label: 'Tipo de caso', type: 'select', showInForm: true, showInTable: true, options: [
        { value: 'civil', label: 'Civil' },
        { value: 'criminal', label: 'Penal' },
        { value: 'family', label: 'Familiar' },
        { value: 'corporate', label: 'Corporativo' },
        { value: 'labor', label: 'Laboral' },
        { value: 'tax', label: 'Fiscal' },
      ]},
      { name: 'urgency', label: 'Urgencia', type: 'select', showInForm: true, options: [
        { value: 'low', label: 'Baja' },
        { value: 'medium', label: 'Media' },
        { value: 'high', label: 'Alta' },
      ]},
      { name: 'estimated_value', label: 'Valor estimado del caso', type: 'number', showInForm: true, showInTable: true },
      { name: 'conflict_check', label: 'Revisión de conflictos', type: 'select', showInForm: true, options: [
        { value: 'pending', label: 'Pendiente' },
        { value: 'cleared', label: 'Sin conflictos' },
        { value: 'conflict', label: 'Conflicto detectado' },
      ]},
    ],
    tableColumns: ['lead', 'contact', 'status', 'case_type', 'value'],
    sources: [
      { value: 'referral', label: 'Referido' },
      { value: 'website', label: 'Sitio Web' },
      { value: 'bar_association', label: 'Colegio de Abogados' },
      { value: 'other_lawyer', label: 'Otro Abogado' },
      { value: 'advertising', label: 'Publicidad' },
      { value: 'walk_in', label: 'Llegada Directa' },
    ],
  },

  services: {
    stages: [
      { value: 'prospect', label: 'Prospecto', color: STAGE_COLORS.info },
      { value: 'discovery', label: 'Descubrimiento', color: STAGE_COLORS.primary },
      { value: 'proposal_sent', label: 'Propuesta Enviada', color: STAGE_COLORS.purple },
      { value: 'negotiating', label: 'Negociando', color: STAGE_COLORS.warning },
      { value: 'contracted', label: 'Contratado', color: STAGE_COLORS.success },
      { value: 'completed', label: 'Completado', color: STAGE_COLORS.secondary },
      { value: 'lost', label: 'Perdido', color: STAGE_COLORS.neutral },
    ],
    fields: [
      { name: 'project_scope', label: 'Alcance del proyecto', type: 'textarea', showInForm: true },
      { name: 'budget_range', label: 'Rango de presupuesto', type: 'text', showInForm: true, showInTable: true },
      { name: 'timeline', label: 'Timeline esperado', type: 'text', showInForm: true },
      { name: 'company_size', label: 'Tamaño de empresa', type: 'select', showInForm: true, options: [
        { value: 'startup', label: 'Startup' },
        { value: 'small', label: 'Pequeña (1-50)' },
        { value: 'medium', label: 'Mediana (51-200)' },
        { value: 'enterprise', label: 'Enterprise (200+)' },
      ]},
      { name: 'decision_maker', label: '¿Es tomador de decisiones?', type: 'select', showInForm: true, options: [
        { value: 'yes', label: 'Sí' },
        { value: 'no', label: 'No' },
        { value: 'influencer', label: 'Influenciador' },
      ]},
    ],
    tableColumns: ['lead', 'contact', 'status', 'score', 'budget'],
    sources: [
      { value: 'referral', label: 'Referido' },
      { value: 'website', label: 'Sitio Web' },
      { value: 'linkedin', label: 'LinkedIn' },
      { value: 'networking', label: 'Networking' },
      { value: 'cold_outreach', label: 'Prospección' },
      { value: 'inbound', label: 'Inbound' },
    ],
  },

  fitness: {
    stages: [
      { value: 'inquiry', label: 'Consulta', color: STAGE_COLORS.info },
      { value: 'tour', label: 'Tour Agendado', color: STAGE_COLORS.primary },
      { value: 'trial', label: 'Clase de Prueba', color: STAGE_COLORS.purple },
      { value: 'member', label: 'Miembro', color: STAGE_COLORS.success },
      { value: 'at_risk', label: 'En Riesgo', color: STAGE_COLORS.warning },
      { value: 'churned', label: 'Baja', color: STAGE_COLORS.neutral },
    ],
    fields: [
      { name: 'fitness_goals', label: 'Objetivos fitness', type: 'select', showInForm: true, showInTable: true, options: [
        { value: 'weight_loss', label: 'Pérdida de peso' },
        { value: 'muscle_gain', label: 'Ganar músculo' },
        { value: 'general_fitness', label: 'Fitness general' },
        { value: 'sports', label: 'Deporte específico' },
        { value: 'rehabilitation', label: 'Rehabilitación' },
      ]},
      { name: 'availability', label: 'Disponibilidad', type: 'select', showInForm: true, options: [
        { value: 'morning', label: 'Mañanas' },
        { value: 'afternoon', label: 'Tardes' },
        { value: 'evening', label: 'Noches' },
        { value: 'weekends', label: 'Fines de semana' },
        { value: 'flexible', label: 'Flexible' },
      ]},
      { name: 'experience_level', label: 'Nivel de experiencia', type: 'select', showInForm: true, options: [
        { value: 'beginner', label: 'Principiante' },
        { value: 'intermediate', label: 'Intermedio' },
        { value: 'advanced', label: 'Avanzado' },
      ]},
      { name: 'medical_conditions', label: 'Condiciones médicas', type: 'textarea', showInForm: true },
      { name: 'preferred_trainer', label: 'Entrenador preferido', type: 'text', showInForm: true },
    ],
    tableColumns: ['lead', 'contact', 'status', 'goals', 'score'],
    sources: [
      { value: 'walk_in', label: 'Llegada Directa' },
      { value: 'referral', label: 'Referido' },
      { value: 'social_media', label: 'Redes Sociales' },
      { value: 'website', label: 'Sitio Web' },
      { value: 'google_maps', label: 'Google Maps' },
      { value: 'promotion', label: 'Promoción' },
    ],
  },

  hospitality: {
    stages: [
      { value: 'inquiry', label: 'Consulta', color: STAGE_COLORS.info },
      { value: 'quote_sent', label: 'Cotización Enviada', color: STAGE_COLORS.primary },
      { value: 'booked', label: 'Reservado', color: STAGE_COLORS.success },
      { value: 'checked_in', label: 'Check-in', color: STAGE_COLORS.purple },
      { value: 'checked_out', label: 'Check-out', color: STAGE_COLORS.secondary },
      { value: 'vip', label: 'VIP', color: STAGE_COLORS.amber },
      { value: 'cancelled', label: 'Cancelado', color: STAGE_COLORS.neutral },
    ],
    fields: [
      { name: 'party_size', label: 'Número de personas', type: 'number', showInForm: true, showInTable: true },
      { name: 'event_date', label: 'Fecha del evento', type: 'date', showInForm: true, showInTable: true },
      { name: 'special_occasion', label: 'Ocasión especial', type: 'select', showInForm: true, options: [
        { value: 'none', label: 'Ninguna' },
        { value: 'birthday', label: 'Cumpleaños' },
        { value: 'anniversary', label: 'Aniversario' },
        { value: 'business', label: 'Negocios' },
        { value: 'wedding', label: 'Boda' },
        { value: 'other', label: 'Otro' },
      ]},
      { name: 'dietary_restrictions', label: 'Restricciones alimentarias', type: 'text', showInForm: true },
      { name: 'preferred_table', label: 'Mesa/Habitación preferida', type: 'text', showInForm: true },
      { name: 'loyalty_points', label: 'Puntos de fidelidad', type: 'number', showInForm: true },
    ],
    tableColumns: ['lead', 'contact', 'status', 'party_size', 'event_date'],
    sources: [
      { value: 'website', label: 'Sitio Web' },
      { value: 'phone', label: 'Teléfono' },
      { value: 'walk_in', label: 'Llegada Directa' },
      { value: 'booking_platform', label: 'Plataforma de Reservas' },
      { value: 'google', label: 'Google' },
      { value: 'referral', label: 'Referido' },
    ],
  },
}

// Helper para obtener config de leads
export const getLeadConfig = (industry: IndustryType): IndustryLeadConfig => {
  return LEAD_CONFIG[industry] || LEAD_CONFIG.real_estate
}

// Helper para obtener color de estado
export const getLeadStageColor = (industry: IndustryType, status: string): string => {
  const config = getLeadConfig(industry)
  const stage = config.stages.find(s => s.value === status)
  return stage?.color || STAGE_COLORS.neutral
}
