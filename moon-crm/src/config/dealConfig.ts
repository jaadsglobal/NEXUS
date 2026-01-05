import { IndustryType } from '@/types/database'

// =====================================================
// CONFIGURACIÓN DINÁMICA DE DEALS POR INDUSTRIA
// =====================================================

export interface DealStage {
  value: string
  label: string
  color: string
  probability: number
}

export interface DealField {
  name: string
  label: string
  type: 'text' | 'number' | 'date' | 'select' | 'textarea'
  options?: { value: string; label: string }[]
  required?: boolean
  showInTable?: boolean
  showInForm?: boolean
}

export interface IndustryDealConfig {
  stages: DealStage[]
  fields: DealField[]
  tableColumns: string[]
  valueLabel: string
  hasProduct: boolean
  productLabel: string
}

const STAGE_COLORS = {
  gray: 'bg-gray-100 text-gray-700 border-gray-200',
  blue: 'bg-blue-100 text-blue-700 border-blue-200',
  purple: 'bg-purple-100 text-purple-700 border-purple-200',
  amber: 'bg-amber-100 text-amber-700 border-amber-200',
  green: 'bg-green-100 text-green-700 border-green-200',
  red: 'bg-red-100 text-red-700 border-red-200',
  teal: 'bg-teal-100 text-teal-700 border-teal-200',
  pink: 'bg-pink-100 text-pink-700 border-pink-200',
  indigo: 'bg-indigo-100 text-indigo-700 border-indigo-200',
}

export const DEAL_CONFIG: Record<IndustryType, IndustryDealConfig> = {
  real_estate: {
    stages: [
      { value: 'open', label: 'Abierto', color: STAGE_COLORS.gray, probability: 10 },
      { value: 'negotiation', label: 'Negociación', color: STAGE_COLORS.blue, probability: 30 },
      { value: 'contract', label: 'En Contrato', color: STAGE_COLORS.purple, probability: 60 },
      { value: 'deposit', label: 'Depósito Recibido', color: STAGE_COLORS.amber, probability: 80 },
      { value: 'closed_won', label: 'Cerrado Ganado', color: STAGE_COLORS.green, probability: 100 },
      { value: 'closed_lost', label: 'Cerrado Perdido', color: STAGE_COLORS.red, probability: 0 },
    ],
    fields: [
      { name: 'lease_start', label: 'Inicio de contrato', type: 'date', showInForm: true, showInTable: true },
      { name: 'lease_end', label: 'Fin de contrato', type: 'date', showInForm: true },
      { name: 'deposit_amount', label: 'Monto de depósito', type: 'number', showInForm: true },
      { name: 'monthly_rent', label: 'Renta mensual', type: 'number', showInForm: true, showInTable: true },
    ],
    tableColumns: ['deal', 'property', 'stage', 'value', 'lease_start'],
    valueLabel: 'Valor del Contrato',
    hasProduct: true,
    productLabel: 'Propiedad',
  },

  education: {
    stages: [
      { value: 'enrolled', label: 'Inscrito', color: STAGE_COLORS.blue, probability: 20 },
      { value: 'in_progress', label: 'En Curso', color: STAGE_COLORS.purple, probability: 50 },
      { value: 'completing', label: 'Finalizando', color: STAGE_COLORS.amber, probability: 80 },
      { value: 'certified', label: 'Certificado', color: STAGE_COLORS.green, probability: 100 },
      { value: 'dropped', label: 'Abandonó', color: STAGE_COLORS.red, probability: 0 },
    ],
    fields: [
      { name: 'start_date', label: 'Fecha de inicio', type: 'date', showInForm: true, showInTable: true },
      { name: 'expected_end', label: 'Fecha esperada fin', type: 'date', showInForm: true },
      { name: 'progress', label: 'Progreso (%)', type: 'number', showInForm: true, showInTable: true },
      { name: 'payment_plan', label: 'Plan de pago', type: 'select', showInForm: true, options: [
        { value: 'full', label: 'Pago único' },
        { value: 'monthly', label: 'Mensual' },
        { value: 'quarterly', label: 'Trimestral' },
      ]},
    ],
    tableColumns: ['deal', 'course', 'stage', 'value', 'progress'],
    valueLabel: 'Valor de Matrícula',
    hasProduct: true,
    productLabel: 'Curso',
  },

  ecommerce: {
    stages: [
      { value: 'pending', label: 'Pendiente', color: STAGE_COLORS.gray, probability: 20 },
      { value: 'paid', label: 'Pagado', color: STAGE_COLORS.blue, probability: 40 },
      { value: 'processing', label: 'Procesando', color: STAGE_COLORS.purple, probability: 60 },
      { value: 'shipped', label: 'Enviado', color: STAGE_COLORS.amber, probability: 80 },
      { value: 'delivered', label: 'Entregado', color: STAGE_COLORS.green, probability: 100 },
      { value: 'cancelled', label: 'Cancelado', color: STAGE_COLORS.red, probability: 0 },
      { value: 'refunded', label: 'Reembolsado', color: STAGE_COLORS.red, probability: 0 },
    ],
    fields: [
      { name: 'order_date', label: 'Fecha de pedido', type: 'date', showInForm: true, showInTable: true },
      { name: 'shipping_address', label: 'Dirección de envío', type: 'textarea', showInForm: true },
      { name: 'tracking_number', label: 'Número de seguimiento', type: 'text', showInForm: true, showInTable: true },
      { name: 'shipping_method', label: 'Método de envío', type: 'select', showInForm: true, options: [
        { value: 'standard', label: 'Estándar' },
        { value: 'express', label: 'Express' },
        { value: 'pickup', label: 'Recoger en tienda' },
      ]},
    ],
    tableColumns: ['deal', 'stage', 'value', 'order_date', 'tracking'],
    valueLabel: 'Total del Pedido',
    hasProduct: false,
    productLabel: 'Productos',
  },

  healthcare: {
    stages: [
      { value: 'diagnosis', label: 'Diagnóstico', color: STAGE_COLORS.blue, probability: 20 },
      { value: 'treatment_plan', label: 'Plan de Tratamiento', color: STAGE_COLORS.purple, probability: 40 },
      { value: 'in_treatment', label: 'En Tratamiento', color: STAGE_COLORS.amber, probability: 60 },
      { value: 'follow_up', label: 'Seguimiento', color: STAGE_COLORS.teal, probability: 80 },
      { value: 'discharged', label: 'Alta Médica', color: STAGE_COLORS.green, probability: 100 },
      { value: 'cancelled', label: 'Cancelado', color: STAGE_COLORS.red, probability: 0 },
    ],
    fields: [
      { name: 'diagnosis', label: 'Diagnóstico', type: 'textarea', showInForm: true },
      { name: 'doctor', label: 'Doctor asignado', type: 'text', showInForm: true, showInTable: true },
      { name: 'treatment_start', label: 'Inicio tratamiento', type: 'date', showInForm: true, showInTable: true },
      { name: 'next_appointment', label: 'Próxima cita', type: 'date', showInForm: true },
      { name: 'prescriptions', label: 'Recetas', type: 'textarea', showInForm: true },
    ],
    tableColumns: ['deal', 'stage', 'value', 'doctor', 'treatment_start'],
    valueLabel: 'Costo del Tratamiento',
    hasProduct: true,
    productLabel: 'Servicio',
  },

  legal: {
    stages: [
      { value: 'consultation', label: 'Consulta', color: STAGE_COLORS.gray, probability: 10 },
      { value: 'investigation', label: 'Investigación', color: STAGE_COLORS.blue, probability: 30 },
      { value: 'filing', label: 'Presentación', color: STAGE_COLORS.purple, probability: 50 },
      { value: 'litigation', label: 'Litigio', color: STAGE_COLORS.amber, probability: 70 },
      { value: 'settlement', label: 'Negociación', color: STAGE_COLORS.teal, probability: 85 },
      { value: 'won', label: 'Ganado', color: STAGE_COLORS.green, probability: 100 },
      { value: 'lost', label: 'Perdido', color: STAGE_COLORS.red, probability: 0 },
    ],
    fields: [
      { name: 'case_number', label: 'Número de caso', type: 'text', showInForm: true, showInTable: true },
      { name: 'court', label: 'Tribunal', type: 'text', showInForm: true },
      { name: 'opposing_party', label: 'Parte contraria', type: 'text', showInForm: true },
      { name: 'court_date', label: 'Fecha de audiencia', type: 'date', showInForm: true, showInTable: true },
      { name: 'hours_billed', label: 'Horas facturadas', type: 'number', showInForm: true, showInTable: true },
    ],
    tableColumns: ['deal', 'stage', 'value', 'case_number', 'court_date'],
    valueLabel: 'Valor del Caso',
    hasProduct: true,
    productLabel: 'Tipo de Servicio',
  },

  services: {
    stages: [
      { value: 'proposal', label: 'Propuesta', color: STAGE_COLORS.gray, probability: 20 },
      { value: 'kickoff', label: 'Kickoff', color: STAGE_COLORS.blue, probability: 40 },
      { value: 'in_progress', label: 'En Ejecución', color: STAGE_COLORS.purple, probability: 60 },
      { value: 'review', label: 'En Revisión', color: STAGE_COLORS.amber, probability: 80 },
      { value: 'delivered', label: 'Entregado', color: STAGE_COLORS.green, probability: 100 },
      { value: 'cancelled', label: 'Cancelado', color: STAGE_COLORS.red, probability: 0 },
    ],
    fields: [
      { name: 'project_start', label: 'Inicio del proyecto', type: 'date', showInForm: true, showInTable: true },
      { name: 'deadline', label: 'Fecha límite', type: 'date', showInForm: true, showInTable: true },
      { name: 'milestones', label: 'Hitos del proyecto', type: 'textarea', showInForm: true },
      { name: 'hours_logged', label: 'Horas registradas', type: 'number', showInForm: true, showInTable: true },
      { name: 'deliverables', label: 'Entregables', type: 'textarea', showInForm: true },
    ],
    tableColumns: ['deal', 'stage', 'value', 'project_start', 'deadline'],
    valueLabel: 'Valor del Proyecto',
    hasProduct: true,
    productLabel: 'Servicio',
  },

  fitness: {
    stages: [
      { value: 'trial', label: 'Período de Prueba', color: STAGE_COLORS.gray, probability: 20 },
      { value: 'active', label: 'Activa', color: STAGE_COLORS.green, probability: 100 },
      { value: 'renewal_pending', label: 'Renovación Pendiente', color: STAGE_COLORS.amber, probability: 70 },
      { value: 'frozen', label: 'Congelada', color: STAGE_COLORS.blue, probability: 50 },
      { value: 'cancelled', label: 'Cancelada', color: STAGE_COLORS.red, probability: 0 },
    ],
    fields: [
      { name: 'membership_type', label: 'Tipo de membresía', type: 'select', showInForm: true, showInTable: true, options: [
        { value: 'basic', label: 'Básica' },
        { value: 'premium', label: 'Premium' },
        { value: 'vip', label: 'VIP' },
        { value: 'family', label: 'Familiar' },
      ]},
      { name: 'start_date', label: 'Fecha de inicio', type: 'date', showInForm: true, showInTable: true },
      { name: 'renewal_date', label: 'Fecha de renovación', type: 'date', showInForm: true },
      { name: 'trainer_assigned', label: 'Entrenador asignado', type: 'text', showInForm: true },
      { name: 'sessions_remaining', label: 'Sesiones restantes', type: 'number', showInForm: true },
    ],
    tableColumns: ['deal', 'stage', 'value', 'membership_type', 'start_date'],
    valueLabel: 'Valor de Membresía',
    hasProduct: false,
    productLabel: 'Plan',
  },

  hospitality: {
    stages: [
      { value: 'requested', label: 'Solicitada', color: STAGE_COLORS.gray, probability: 20 },
      { value: 'confirmed', label: 'Confirmada', color: STAGE_COLORS.blue, probability: 60 },
      { value: 'checked_in', label: 'Check-in', color: STAGE_COLORS.purple, probability: 80 },
      { value: 'in_house', label: 'En Casa', color: STAGE_COLORS.teal, probability: 90 },
      { value: 'checked_out', label: 'Check-out', color: STAGE_COLORS.green, probability: 100 },
      { value: 'no_show', label: 'No Show', color: STAGE_COLORS.red, probability: 0 },
      { value: 'cancelled', label: 'Cancelada', color: STAGE_COLORS.red, probability: 0 },
    ],
    fields: [
      { name: 'reservation_date', label: 'Fecha de reservación', type: 'date', showInForm: true, showInTable: true },
      { name: 'check_in_time', label: 'Hora de llegada', type: 'text', showInForm: true },
      { name: 'guests_count', label: 'Número de huéspedes', type: 'number', showInForm: true, showInTable: true },
      { name: 'room_type', label: 'Tipo de habitación/mesa', type: 'text', showInForm: true, showInTable: true },
      { name: 'special_requests', label: 'Solicitudes especiales', type: 'textarea', showInForm: true },
    ],
    tableColumns: ['deal', 'stage', 'value', 'reservation_date', 'guests_count'],
    valueLabel: 'Valor de Reservación',
    hasProduct: true,
    productLabel: 'Mesa/Habitación',
  },
}

export const getDealConfig = (industry: IndustryType): IndustryDealConfig => {
  return DEAL_CONFIG[industry] || DEAL_CONFIG.real_estate
}

export const getDealStageColor = (industry: IndustryType, stage: string): string => {
  const config = getDealConfig(industry)
  const stageConfig = config.stages.find(s => s.value === stage)
  return stageConfig?.color || STAGE_COLORS.gray
}
