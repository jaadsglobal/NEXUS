// Configuración dinámica de entidades/productos por industria
// Cada industria tiene su propio tipo de "entidad" que gestiona

import { IndustryType } from '@/types/database'

export interface EntityField {
  name: string
  label: string
  type: 'text' | 'number' | 'date' | 'select' | 'textarea' | 'multiselect'
  options?: { value: string; label: string }[]
  required?: boolean
  showInCard?: boolean
  showInForm?: boolean
  placeholder?: string
}

export interface EntityStatus {
  value: string
  label: string
  color: string
}

export interface EntityType {
  value: string
  label: string
  icon: string
}

export interface EntityConfig {
  // Terminología
  entityName: string
  entityNamePlural: string
  icon: 'building' | 'book' | 'shopping-bag' | 'heart' | 'briefcase' | 'wrench' | 'dumbbell' | 'hotel' | 'rocket'
  
  // Tipos de entidad
  types: EntityType[]
  
  // Estados
  statuses: EntityStatus[]
  
  // Campos del formulario
  fields: EntityField[]
  
  // Campos de precio
  priceLabel: string
  hasPriceRange: boolean
  
  // Campos de capacidad/inventario
  capacityLabel?: string
  availabilityLabel?: string
  hasCapacity: boolean
}

export const ENTITY_CONFIG: Record<IndustryType, EntityConfig> = {
  real_estate: {
    entityName: 'Propiedad',
    entityNamePlural: 'Propiedades',
    icon: 'building',
    types: [
      { value: 'apartment', label: 'Apartamento', icon: 'building' },
      { value: 'house', label: 'Casa', icon: 'home' },
      { value: 'room', label: 'Habitación', icon: 'bed' },
      { value: 'studio', label: 'Estudio', icon: 'building' },
      { value: 'commercial', label: 'Comercial', icon: 'store' },
      { value: 'land', label: 'Terreno', icon: 'map' },
    ],
    statuses: [
      { value: 'available', label: 'Disponible', color: 'bg-success/10 text-success border-success/20' },
      { value: 'occupied', label: 'Ocupada', color: 'bg-info/10 text-info border-info/20' },
      { value: 'reserved', label: 'Reservada', color: 'bg-warning/10 text-warning border-warning/20' },
      { value: 'maintenance', label: 'Mantenimiento', color: 'bg-orange-100 text-orange-600 border-orange-200' },
      { value: 'unavailable', label: 'No disponible', color: 'bg-neutral-100 text-neutral-600 border-neutral-200' },
    ],
    fields: [
      { name: 'address_line1', label: 'Dirección', type: 'text', required: true, showInCard: true, showInForm: true },
      { name: 'city', label: 'Ciudad', type: 'text', required: true, showInCard: true, showInForm: true },
      { name: 'state', label: 'Estado', type: 'text', required: true, showInCard: false, showInForm: true },
      { name: 'postal_code', label: 'Código Postal', type: 'text', showInForm: true },
      { name: 'total_rooms', label: 'Habitaciones Totales', type: 'number', required: true, showInCard: true, showInForm: true },
      { name: 'available_rooms', label: 'Habitaciones Disponibles', type: 'number', showInCard: true, showInForm: true },
      { name: 'area_m2', label: 'Área (m²)', type: 'number', showInCard: true, showInForm: true },
      { name: 'amenities', label: 'Amenidades', type: 'textarea', showInForm: true },
    ],
    priceLabel: 'Renta/Precio',
    hasPriceRange: true,
    capacityLabel: 'Habitaciones',
    availabilityLabel: 'Disponibles',
    hasCapacity: true,
  },

  education: {
    entityName: 'Curso',
    entityNamePlural: 'Cursos',
    icon: 'book',
    types: [
      { value: 'online', label: 'En Línea', icon: 'video' },
      { value: 'presencial', label: 'Presencial', icon: 'users' },
      { value: 'hybrid', label: 'Híbrido', icon: 'refresh' },
      { value: 'workshop', label: 'Taller', icon: 'tool' },
      { value: 'certification', label: 'Certificación', icon: 'award' },
      { value: 'diploma', label: 'Diplomado', icon: 'file-text' },
    ],
    statuses: [
      { value: 'available', label: 'Inscripciones Abiertas', color: 'bg-success/10 text-success border-success/20' },
      { value: 'in_progress', label: 'En Curso', color: 'bg-info/10 text-info border-info/20' },
      { value: 'full', label: 'Cupo Lleno', color: 'bg-warning/10 text-warning border-warning/20' },
      { value: 'finished', label: 'Finalizado', color: 'bg-neutral-100 text-neutral-600 border-neutral-200' },
      { value: 'cancelled', label: 'Cancelado', color: 'bg-error/10 text-error border-error/20' },
    ],
    fields: [
      { name: 'instructor', label: 'Instructor', type: 'text', required: true, showInCard: true, showInForm: true },
      { name: 'duration_hours', label: 'Duración (horas)', type: 'number', required: true, showInCard: true, showInForm: true },
      { name: 'start_date', label: 'Fecha de Inicio', type: 'date', required: true, showInCard: true, showInForm: true },
      { name: 'end_date', label: 'Fecha de Fin', type: 'date', showInForm: true },
      { name: 'schedule', label: 'Horario', type: 'text', showInCard: true, showInForm: true },
      { name: 'level', label: 'Nivel', type: 'select', showInCard: true, showInForm: true, options: [
        { value: 'beginner', label: 'Principiante' },
        { value: 'intermediate', label: 'Intermedio' },
        { value: 'advanced', label: 'Avanzado' },
      ]},
      { name: 'category', label: 'Categoría', type: 'text', showInForm: true },
      { name: 'syllabus', label: 'Temario', type: 'textarea', showInForm: true },
    ],
    priceLabel: 'Inversión',
    hasPriceRange: false,
    capacityLabel: 'Cupo Máximo',
    availabilityLabel: 'Lugares Disponibles',
    hasCapacity: true,
  },

  ecommerce: {
    entityName: 'Producto',
    entityNamePlural: 'Productos',
    icon: 'shopping-bag',
    types: [
      { value: 'physical', label: 'Físico', icon: 'package' },
      { value: 'digital', label: 'Digital', icon: 'download' },
      { value: 'subscription', label: 'Suscripción', icon: 'refresh' },
      { value: 'service', label: 'Servicio', icon: 'tool' },
      { value: 'bundle', label: 'Paquete', icon: 'gift' },
    ],
    statuses: [
      { value: 'available', label: 'En Stock', color: 'bg-success/10 text-success border-success/20' },
      { value: 'low_stock', label: 'Stock Bajo', color: 'bg-warning/10 text-warning border-warning/20' },
      { value: 'out_of_stock', label: 'Agotado', color: 'bg-error/10 text-error border-error/20' },
      { value: 'discontinued', label: 'Descontinuado', color: 'bg-neutral-100 text-neutral-600 border-neutral-200' },
      { value: 'pre_order', label: 'Pre-orden', color: 'bg-info/10 text-info border-info/20' },
    ],
    fields: [
      { name: 'sku', label: 'SKU', type: 'text', required: true, showInCard: true, showInForm: true },
      { name: 'category', label: 'Categoría', type: 'text', required: true, showInCard: true, showInForm: true },
      { name: 'brand', label: 'Marca', type: 'text', showInCard: true, showInForm: true },
      { name: 'weight', label: 'Peso (kg)', type: 'number', showInForm: true },
      { name: 'dimensions', label: 'Dimensiones', type: 'text', showInForm: true },
      { name: 'supplier', label: 'Proveedor', type: 'text', showInForm: true },
      { name: 'cost_price', label: 'Precio de Costo', type: 'number', showInForm: true },
      { name: 'tags', label: 'Etiquetas', type: 'textarea', showInForm: true },
    ],
    priceLabel: 'Precio',
    hasPriceRange: false,
    capacityLabel: 'Stock Total',
    availabilityLabel: 'Disponibles',
    hasCapacity: true,
  },

  healthcare: {
    entityName: 'Servicio Médico',
    entityNamePlural: 'Servicios Médicos',
    icon: 'heart',
    types: [
      { value: 'consultation', label: 'Consulta', icon: 'stethoscope' },
      { value: 'procedure', label: 'Procedimiento', icon: 'activity' },
      { value: 'therapy', label: 'Terapia', icon: 'heart' },
      { value: 'diagnostic', label: 'Diagnóstico', icon: 'search' },
      { value: 'surgery', label: 'Cirugía', icon: 'scissors' },
      { value: 'package', label: 'Paquete', icon: 'package' },
    ],
    statuses: [
      { value: 'available', label: 'Disponible', color: 'bg-success/10 text-success border-success/20' },
      { value: 'limited', label: 'Disponibilidad Limitada', color: 'bg-warning/10 text-warning border-warning/20' },
      { value: 'unavailable', label: 'No Disponible', color: 'bg-neutral-100 text-neutral-600 border-neutral-200' },
      { value: 'by_appointment', label: 'Solo Cita', color: 'bg-info/10 text-info border-info/20' },
    ],
    fields: [
      { name: 'specialty', label: 'Especialidad', type: 'text', required: true, showInCard: true, showInForm: true },
      { name: 'doctor', label: 'Médico Responsable', type: 'text', showInCard: true, showInForm: true },
      { name: 'duration_minutes', label: 'Duración (minutos)', type: 'number', required: true, showInCard: true, showInForm: true },
      { name: 'requires_fasting', label: 'Requiere Ayuno', type: 'select', showInForm: true, options: [
        { value: 'no', label: 'No' },
        { value: 'yes', label: 'Sí' },
      ]},
      { name: 'preparation', label: 'Preparación', type: 'textarea', showInForm: true },
      { name: 'insurance_coverage', label: 'Cobertura de Seguro', type: 'select', showInCard: true, showInForm: true, options: [
        { value: 'full', label: 'Cobertura Total' },
        { value: 'partial', label: 'Cobertura Parcial' },
        { value: 'none', label: 'Sin Cobertura' },
      ]},
    ],
    priceLabel: 'Costo',
    hasPriceRange: true,
    hasCapacity: false,
  },

  legal: {
    entityName: 'Servicio Legal',
    entityNamePlural: 'Servicios Legales',
    icon: 'briefcase',
    types: [
      { value: 'consultation', label: 'Consulta', icon: 'message' },
      { value: 'representation', label: 'Representación', icon: 'shield' },
      { value: 'document', label: 'Documentación', icon: 'file-text' },
      { value: 'litigation', label: 'Litigio', icon: 'gavel' },
      { value: 'advisory', label: 'Asesoría', icon: 'book' },
      { value: 'mediation', label: 'Mediación', icon: 'users' },
    ],
    statuses: [
      { value: 'available', label: 'Disponible', color: 'bg-success/10 text-success border-success/20' },
      { value: 'limited', label: 'Limitado', color: 'bg-warning/10 text-warning border-warning/20' },
      { value: 'unavailable', label: 'No Disponible', color: 'bg-neutral-100 text-neutral-600 border-neutral-200' },
      { value: 'by_case', label: 'Por Caso', color: 'bg-info/10 text-info border-info/20' },
    ],
    fields: [
      { name: 'area', label: 'Área Legal', type: 'select', required: true, showInCard: true, showInForm: true, options: [
        { value: 'civil', label: 'Civil' },
        { value: 'penal', label: 'Penal' },
        { value: 'familiar', label: 'Familiar' },
        { value: 'mercantil', label: 'Mercantil' },
        { value: 'laboral', label: 'Laboral' },
        { value: 'fiscal', label: 'Fiscal' },
        { value: 'administrativo', label: 'Administrativo' },
      ]},
      { name: 'attorney', label: 'Abogado Responsable', type: 'text', showInCard: true, showInForm: true },
      { name: 'estimated_duration', label: 'Duración Estimada', type: 'text', showInCard: true, showInForm: true },
      { name: 'billing_type', label: 'Tipo de Cobro', type: 'select', showInForm: true, options: [
        { value: 'hourly', label: 'Por Hora' },
        { value: 'fixed', label: 'Tarifa Fija' },
        { value: 'contingency', label: 'Contingencia' },
        { value: 'retainer', label: 'Iguala' },
      ]},
      { name: 'requirements', label: 'Requisitos', type: 'textarea', showInForm: true },
      { name: 'scope', label: 'Alcance del Servicio', type: 'textarea', showInForm: true },
    ],
    priceLabel: 'Honorarios',
    hasPriceRange: true,
    hasCapacity: false,
  },

  services: {
    entityName: 'Servicio',
    entityNamePlural: 'Servicios',
    icon: 'wrench',
    types: [
      { value: 'basic', label: 'Básico', icon: 'check' },
      { value: 'standard', label: 'Estándar', icon: 'star' },
      { value: 'premium', label: 'Premium', icon: 'award' },
      { value: 'enterprise', label: 'Empresarial', icon: 'building' },
      { value: 'custom', label: 'Personalizado', icon: 'settings' },
    ],
    statuses: [
      { value: 'available', label: 'Disponible', color: 'bg-success/10 text-success border-success/20' },
      { value: 'high_demand', label: 'Alta Demanda', color: 'bg-warning/10 text-warning border-warning/20' },
      { value: 'unavailable', label: 'No Disponible', color: 'bg-neutral-100 text-neutral-600 border-neutral-200' },
      { value: 'coming_soon', label: 'Próximamente', color: 'bg-info/10 text-info border-info/20' },
    ],
    fields: [
      { name: 'category', label: 'Categoría', type: 'text', required: true, showInCard: true, showInForm: true },
      { name: 'duration', label: 'Duración Estimada', type: 'text', showInCard: true, showInForm: true },
      { name: 'delivery_method', label: 'Método de Entrega', type: 'select', showInForm: true, options: [
        { value: 'onsite', label: 'En Sitio' },
        { value: 'remote', label: 'Remoto' },
        { value: 'hybrid', label: 'Híbrido' },
      ]},
      { name: 'sla', label: 'SLA/Garantía', type: 'text', showInForm: true },
      { name: 'includes', label: '¿Qué Incluye?', type: 'textarea', showInForm: true },
      { name: 'requirements', label: 'Requisitos del Cliente', type: 'textarea', showInForm: true },
    ],
    priceLabel: 'Tarifa',
    hasPriceRange: true,
    hasCapacity: false,
  },

  fitness: {
    entityName: 'Clase',
    entityNamePlural: 'Clases',
    icon: 'dumbbell',
    types: [
      { value: 'group', label: 'Grupal', icon: 'users' },
      { value: 'personal', label: 'Personal', icon: 'user' },
      { value: 'virtual', label: 'Virtual', icon: 'video' },
      { value: 'outdoor', label: 'Outdoor', icon: 'sun' },
      { value: 'kids', label: 'Infantil', icon: 'smile' },
      { value: 'senior', label: 'Adultos Mayores', icon: 'heart' },
    ],
    statuses: [
      { value: 'available', label: 'Lugares Disponibles', color: 'bg-success/10 text-success border-success/20' },
      { value: 'almost_full', label: 'Casi Lleno', color: 'bg-warning/10 text-warning border-warning/20' },
      { value: 'full', label: 'Cupo Lleno', color: 'bg-error/10 text-error border-error/20' },
      { value: 'cancelled', label: 'Cancelada', color: 'bg-neutral-100 text-neutral-600 border-neutral-200' },
    ],
    fields: [
      { name: 'instructor', label: 'Instructor', type: 'text', required: true, showInCard: true, showInForm: true },
      { name: 'duration_minutes', label: 'Duración (minutos)', type: 'number', required: true, showInCard: true, showInForm: true },
      { name: 'schedule', label: 'Horario', type: 'text', required: true, showInCard: true, showInForm: true },
      { name: 'days', label: 'Días', type: 'text', showInCard: true, showInForm: true },
      { name: 'intensity', label: 'Intensidad', type: 'select', showInCard: true, showInForm: true, options: [
        { value: 'low', label: 'Baja' },
        { value: 'medium', label: 'Media' },
        { value: 'high', label: 'Alta' },
        { value: 'extreme', label: 'Extrema' },
      ]},
      { name: 'equipment', label: 'Equipo Necesario', type: 'textarea', showInForm: true },
      { name: 'location', label: 'Ubicación/Sala', type: 'text', showInCard: true, showInForm: true },
    ],
    priceLabel: 'Mensualidad/Costo',
    hasPriceRange: true,
    capacityLabel: 'Cupo Máximo',
    availabilityLabel: 'Lugares Disponibles',
    hasCapacity: true,
  },

  hospitality: {
    entityName: 'Habitación',
    entityNamePlural: 'Habitaciones',
    icon: 'hotel',
    types: [
      { value: 'single', label: 'Sencilla', icon: 'bed' },
      { value: 'double', label: 'Doble', icon: 'bed' },
      { value: 'suite', label: 'Suite', icon: 'star' },
      { value: 'presidential', label: 'Presidencial', icon: 'crown' },
      { value: 'villa', label: 'Villa', icon: 'home' },
      { value: 'cabin', label: 'Cabaña', icon: 'home' },
    ],
    statuses: [
      { value: 'available', label: 'Disponible', color: 'bg-success/10 text-success border-success/20' },
      { value: 'occupied', label: 'Ocupada', color: 'bg-info/10 text-info border-info/20' },
      { value: 'reserved', label: 'Reservada', color: 'bg-warning/10 text-warning border-warning/20' },
      { value: 'cleaning', label: 'Limpieza', color: 'bg-orange-100 text-orange-600 border-orange-200' },
      { value: 'maintenance', label: 'Mantenimiento', color: 'bg-error/10 text-error border-error/20' },
      { value: 'unavailable', label: 'No Disponible', color: 'bg-neutral-100 text-neutral-600 border-neutral-200' },
    ],
    fields: [
      { name: 'room_number', label: 'Número de Habitación', type: 'text', required: true, showInCard: true, showInForm: true },
      { name: 'floor', label: 'Piso', type: 'number', showInCard: true, showInForm: true },
      { name: 'capacity', label: 'Capacidad (personas)', type: 'number', required: true, showInCard: true, showInForm: true },
      { name: 'beds', label: 'Camas', type: 'text', showInCard: true, showInForm: true },
      { name: 'view', label: 'Vista', type: 'select', showInForm: true, options: [
        { value: 'city', label: 'Ciudad' },
        { value: 'ocean', label: 'Mar' },
        { value: 'mountain', label: 'Montaña' },
        { value: 'garden', label: 'Jardín' },
        { value: 'pool', label: 'Piscina' },
        { value: 'interior', label: 'Interior' },
      ]},
      { name: 'amenities', label: 'Amenidades', type: 'textarea', showInForm: true },
      { name: 'size_m2', label: 'Tamaño (m²)', type: 'number', showInCard: true, showInForm: true },
    ],
    priceLabel: 'Tarifa por Noche',
    hasPriceRange: true,
    capacityLabel: 'Capacidad',
    availabilityLabel: 'Disponibles',
    hasCapacity: true,
  },

  // =====================================================
  // AGENCIA DE MARKETING - Servicios y Paquetes
  // =====================================================
  marketing_agency: {
    entityName: 'Servicio',
    entityNamePlural: 'Servicios',
    icon: 'rocket',
    types: [
      { value: 'seo', label: 'SEO', icon: 'search' },
      { value: 'ppc', label: 'PPC / Paid Ads', icon: 'target' },
      { value: 'social', label: 'Social Media', icon: 'share' },
      { value: 'content', label: 'Content Marketing', icon: 'file-text' },
      { value: 'email', label: 'Email Marketing', icon: 'mail' },
      { value: 'branding', label: 'Branding', icon: 'palette' },
      { value: 'web_dev', label: 'Desarrollo Web', icon: 'code' },
      { value: 'automation', label: 'Marketing Automation', icon: 'zap' },
      { value: 'analytics', label: 'Analytics & BI', icon: 'bar-chart' },
      { value: 'strategy', label: 'Consultoría / Estrategia', icon: 'compass' },
    ],
    statuses: [
      { value: 'available', label: 'Disponible', color: 'bg-success/10 text-success border-success/20' },
      { value: 'limited', label: 'Capacidad Limitada', color: 'bg-warning/10 text-warning border-warning/20' },
      { value: 'full', label: 'Sin Capacidad', color: 'bg-error/10 text-error border-error/20' },
      { value: 'coming_soon', label: 'Próximamente', color: 'bg-info/10 text-info border-info/20' },
      { value: 'deprecated', label: 'Descontinuado', color: 'bg-neutral-100 text-neutral-600 border-neutral-200' },
    ],
    fields: [
      { name: 'service_category', label: 'Categoría', type: 'select', required: true, showInCard: true, showInForm: true, options: [
        { value: 'acquisition', label: 'Adquisición (Paid)' },
        { value: 'organic', label: 'Orgánico (SEO/Content)' },
        { value: 'retention', label: 'Retención (Email/CRM)' },
        { value: 'branding', label: 'Branding & Creatividad' },
        { value: 'technical', label: 'Técnico (Web/Analytics)' },
        { value: 'strategy', label: 'Estrategia' },
      ]},
      { name: 'deliverables', label: 'Entregables Incluidos', type: 'textarea', required: true, showInForm: true },
      { name: 'time_estimate', label: 'Tiempo de Implementación', type: 'select', showInCard: true, showInForm: true, options: [
        { value: '1_week', label: '1 semana' },
        { value: '2_weeks', label: '2 semanas' },
        { value: '1_month', label: '1 mes' },
        { value: '2_3_months', label: '2-3 meses' },
        { value: 'ongoing', label: 'Ongoing' },
      ]},
      { name: 'team_required', label: 'Equipo Necesario', type: 'text', showInCard: true, showInForm: true, placeholder: 'Ej: 1 Strategist, 1 Designer, 1 Developer' },
      { name: 'tools_used', label: 'Herramientas Utilizadas', type: 'textarea', showInForm: true, placeholder: 'Google Ads, Meta Ads, Semrush, HubSpot...' },
      { name: 'kpis_tracked', label: 'KPIs que Medimos', type: 'textarea', showInCard: true, showInForm: true, placeholder: 'ROAS, CPA, Rankings, Traffic...' },
      { name: 'ideal_client', label: 'Cliente Ideal', type: 'textarea', showInForm: true, placeholder: '¿Para qué tipo de empresa es ideal este servicio?' },
      { name: 'min_budget', label: 'Budget Mínimo Recomendado', type: 'number', showInCard: true, showInForm: true },
      { name: 'margin_percentage', label: 'Margen (%)', type: 'number', showInForm: true },
      { name: 'case_studies', label: 'Casos de Éxito', type: 'number', showInCard: true, showInForm: true, placeholder: 'Número de casos documentados' },
      { name: 'avg_results', label: 'Resultados Promedio', type: 'text', showInCard: true, showInForm: true, placeholder: 'Ej: +150% ROAS, +80% Traffic' },
      { name: 'automation_level', label: 'Nivel de Automatización', type: 'select', showInForm: true, options: [
        { value: 'manual', label: 'Manual' },
        { value: 'semi_automated', label: 'Semi-automatizado' },
        { value: 'highly_automated', label: 'Altamente automatizado' },
        { value: 'ai_powered', label: 'Potenciado por IA' },
      ]},
      { name: 'upsells', label: 'Servicios Complementarios', type: 'textarea', showInForm: true, placeholder: 'Servicios que se pueden ofrecer como upsell' },
    ],
    priceLabel: 'Tarifa Mensual',
    hasPriceRange: true,
    capacityLabel: 'Clientes Máx',
    availabilityLabel: 'Espacios Disponibles',
    hasCapacity: true,
  },
}

export function getEntityConfig(industry: IndustryType): EntityConfig {
  return ENTITY_CONFIG[industry] || ENTITY_CONFIG.real_estate
}

export function getEntityStatusColor(industry: IndustryType, status: string): string {
  const config = getEntityConfig(industry)
  const statusConfig = config.statuses.find(s => s.value === status)
  return statusConfig?.color || 'bg-neutral-100 text-neutral-600 border-neutral-200'
}
