// Configuración de integraciones externas por categoría
// Cada integración tiene su propia configuración, endpoints y campos requeridos

export type IntegrationCategory = 
  | 'payments'
  | 'communication'
  | 'verification'
  | 'analytics'
  | 'utilities'
  | 'services'
  | 'insurance'

export type IntegrationStatus = 'active' | 'inactive' | 'pending' | 'error'

export interface IntegrationProvider {
  id: string
  name: string
  description: string
  category: IntegrationCategory
  icon: string
  website: string
  docsUrl: string
  features: string[]
  requiredFields: IntegrationField[]
  optionalFields?: IntegrationField[]
  webhookEvents?: WebhookEvent[]
  isPopular?: boolean
  isPrimary?: boolean // Proveedor principal de la categoría
}

export interface IntegrationField {
  name: string
  label: string
  type: 'text' | 'password' | 'select' | 'boolean' | 'url'
  placeholder?: string
  helpText?: string
  required?: boolean
  options?: { value: string; label: string }[]
}

export interface WebhookEvent {
  name: string
  description: string
  payloadExample?: string
}

export interface IntegrationConfig {
  provider_id: string
  tenant_id: string
  status: IntegrationStatus
  credentials: Record<string, string>
  settings: Record<string, unknown>
  webhook_url?: string
  webhook_secret?: string
  created_at: string
  updated_at: string
  last_sync?: string
  error_message?: string
}

// ============================================================
// PROVEEDORES DE PAGOS
// ============================================================

export const STRIPE_PROVIDER: IntegrationProvider = {
  id: 'stripe',
  name: 'Stripe',
  description: 'Procesador de pagos líder para pagos con tarjeta, suscripciones y facturación recurrente',
  category: 'payments',
  icon: 'credit-card',
  website: 'https://stripe.com',
  docsUrl: 'https://stripe.com/docs',
  isPrimary: true,
  isPopular: true,
  features: [
    'Pagos con tarjeta',
    'Suscripciones recurrentes',
    'Facturación automática',
    'Prevención de fraude (Radar)',
    'Portal de cliente',
    'Smart Retries',
    'Soporte multi-moneda',
  ],
  requiredFields: [
    {
      name: 'publishable_key',
      label: 'Publishable Key',
      type: 'text',
      placeholder: 'pk_live_...',
      helpText: 'Clave pública para el frontend',
      required: true,
    },
    {
      name: 'secret_key',
      label: 'Secret Key',
      type: 'password',
      placeholder: 'sk_live_...',
      helpText: 'Clave secreta para el backend (nunca exponerla)',
      required: true,
    },
  ],
  optionalFields: [
    {
      name: 'webhook_secret',
      label: 'Webhook Secret',
      type: 'password',
      placeholder: 'whsec_...',
      helpText: 'Para verificar webhooks entrantes',
    },
    {
      name: 'connect_account_id',
      label: 'Connect Account ID',
      type: 'text',
      placeholder: 'acct_...',
      helpText: 'Para Stripe Connect (marketplaces)',
    },
  ],
  webhookEvents: [
    { name: 'payment_intent.succeeded', description: 'Pago completado exitosamente' },
    { name: 'payment_intent.payment_failed', description: 'Pago fallido' },
    { name: 'invoice.paid', description: 'Factura pagada' },
    { name: 'invoice.payment_failed', description: 'Pago de factura fallido' },
    { name: 'customer.subscription.created', description: 'Nueva suscripción creada' },
    { name: 'customer.subscription.updated', description: 'Suscripción actualizada' },
    { name: 'customer.subscription.deleted', description: 'Suscripción cancelada' },
    { name: 'checkout.session.completed', description: 'Sesión de checkout completada' },
  ],
}

export const PAYPAL_PROVIDER: IntegrationProvider = {
  id: 'paypal',
  name: 'PayPal',
  description: 'Pagos alternativos y billetera digital con amplia cobertura global',
  category: 'payments',
  icon: 'wallet',
  website: 'https://paypal.com',
  docsUrl: 'https://developer.paypal.com/docs',
  features: [
    'Pagos con PayPal',
    'PayPal Credit',
    'Venmo (EE.UU.)',
    'Protección al comprador',
    'Suscripciones',
  ],
  requiredFields: [
    {
      name: 'client_id',
      label: 'Client ID',
      type: 'text',
      placeholder: 'Client ID de PayPal',
      required: true,
    },
    {
      name: 'client_secret',
      label: 'Client Secret',
      type: 'password',
      placeholder: 'Client Secret de PayPal',
      required: true,
    },
    {
      name: 'environment',
      label: 'Entorno',
      type: 'select',
      options: [
        { value: 'sandbox', label: 'Sandbox (Pruebas)' },
        { value: 'production', label: 'Producción' },
      ],
      required: true,
    },
  ],
  webhookEvents: [
    { name: 'PAYMENT.CAPTURE.COMPLETED', description: 'Pago capturado' },
    { name: 'BILLING.SUBSCRIPTION.ACTIVATED', description: 'Suscripción activada' },
    { name: 'BILLING.SUBSCRIPTION.CANCELLED', description: 'Suscripción cancelada' },
  ],
}

// ============================================================
// PROVEEDORES DE COMUNICACIÓN
// ============================================================

export const TWILIO_PROVIDER: IntegrationProvider = {
  id: 'twilio',
  name: 'Twilio',
  description: 'Comunicación omnicanal: WhatsApp Business, SMS y llamadas de voz',
  category: 'communication',
  icon: 'message-square',
  website: 'https://twilio.com',
  docsUrl: 'https://www.twilio.com/docs',
  isPrimary: true,
  isPopular: true,
  features: [
    'WhatsApp Business API',
    'SMS masivos y transaccionales',
    'Llamadas de voz',
    'Verificación telefónica',
    'Programación de mensajes',
    'Plantillas aprobadas',
  ],
  requiredFields: [
    {
      name: 'account_sid',
      label: 'Account SID',
      type: 'text',
      placeholder: 'AC...',
      required: true,
    },
    {
      name: 'auth_token',
      label: 'Auth Token',
      type: 'password',
      placeholder: 'Auth Token de Twilio',
      required: true,
    },
    {
      name: 'phone_number',
      label: 'Número de teléfono',
      type: 'text',
      placeholder: '+1234567890',
      helpText: 'Número Twilio para enviar mensajes',
      required: true,
    },
  ],
  optionalFields: [
    {
      name: 'whatsapp_number',
      label: 'Número de WhatsApp',
      type: 'text',
      placeholder: 'whatsapp:+1234567890',
      helpText: 'Número para WhatsApp Business',
    },
    {
      name: 'messaging_service_sid',
      label: 'Messaging Service SID',
      type: 'text',
      placeholder: 'MG...',
      helpText: 'Para copilot y pool de números',
    },
  ],
  webhookEvents: [
    { name: 'message.delivered', description: 'Mensaje entregado' },
    { name: 'message.read', description: 'Mensaje leído' },
    { name: 'message.failed', description: 'Mensaje fallido' },
    { name: 'incoming_message', description: 'Mensaje entrante' },
  ],
}

export const SENDGRID_PROVIDER: IntegrationProvider = {
  id: 'sendgrid',
  name: 'SendGrid',
  description: 'Email transaccional y marketing con automatizaciones avanzadas',
  category: 'communication',
  icon: 'mail',
  website: 'https://sendgrid.com',
  docsUrl: 'https://docs.sendgrid.com',
  isPopular: true,
  features: [
    'Emails transaccionales',
    'Campañas de marketing',
    'Plantillas dinámicas',
    'Automatizaciones',
    'Analíticas de email',
    'A/B Testing',
  ],
  requiredFields: [
    {
      name: 'api_key',
      label: 'API Key',
      type: 'password',
      placeholder: 'SG...',
      required: true,
    },
    {
      name: 'from_email',
      label: 'Email de remitente',
      type: 'text',
      placeholder: 'noreply@tuempresa.com',
      required: true,
    },
    {
      name: 'from_name',
      label: 'Nombre de remitente',
      type: 'text',
      placeholder: 'Tu Empresa',
      required: true,
    },
  ],
  webhookEvents: [
    { name: 'delivered', description: 'Email entregado' },
    { name: 'opened', description: 'Email abierto' },
    { name: 'clicked', description: 'Link clickeado' },
    { name: 'bounced', description: 'Email rebotado' },
    { name: 'unsubscribed', description: 'Usuario desuscrito' },
  ],
}

// SMTP Propio - Servidor de correo personalizado
export const CUSTOM_SMTP_PROVIDER: IntegrationProvider = {
  id: 'custom_smtp',
  name: 'SMTP Propio',
  description: 'Configura tu propio servidor SMTP para envío de emails (Gmail, Outlook, servidor propio)',
  category: 'communication',
  icon: 'server',
  website: '',
  docsUrl: '',
  isPopular: true,
  features: [
    'Servidor SMTP personalizado',
    'Compatible con Gmail, Outlook, etc.',
    'Sin límites de terceros',
    'Control total del envío',
    'Dominio propio',
    'Sin costos adicionales',
  ],
  requiredFields: [
    {
      name: 'smtp_host',
      label: 'Servidor SMTP',
      type: 'text',
      placeholder: 'smtp.gmail.com, smtp.office365.com, mail.tudominio.com',
      helpText: 'Dirección del servidor SMTP',
      required: true,
    },
    {
      name: 'smtp_port',
      label: 'Puerto',
      type: 'select',
      options: [
        { value: '587', label: '587 (TLS - Recomendado)' },
        { value: '465', label: '465 (SSL)' },
        { value: '25', label: '25 (Sin cifrado)' },
      ],
      required: true,
    },
    {
      name: 'smtp_user',
      label: 'Usuario SMTP',
      type: 'text',
      placeholder: 'tu@email.com',
      helpText: 'Email o usuario para autenticación',
      required: true,
    },
    {
      name: 'smtp_password',
      label: 'Contraseña SMTP',
      type: 'password',
      placeholder: 'Contraseña o App Password',
      helpText: 'Para Gmail usa "Contraseña de aplicación"',
      required: true,
    },
    {
      name: 'from_email',
      label: 'Email remitente',
      type: 'text',
      placeholder: 'noreply@tudominio.com',
      required: true,
    },
    {
      name: 'from_name',
      label: 'Nombre remitente',
      type: 'text',
      placeholder: 'Mi Empresa CRM',
      required: true,
    },
  ],
  optionalFields: [
    {
      name: 'smtp_secure',
      label: 'Conexión segura',
      type: 'boolean',
      helpText: 'Usar TLS/SSL (recomendado)',
    },
    {
      name: 'reply_to',
      label: 'Reply-To',
      type: 'text',
      placeholder: 'soporte@tudominio.com',
      helpText: 'Email para respuestas',
    },
  ],
}

// ============================================================
// PROVEEDORES DE VERIFICACIÓN (KYC/Identidad)
// ============================================================

export const PLAID_PROVIDER: IntegrationProvider = {
  id: 'plaid',
  name: 'Plaid',
  description: 'Verificación de identidad, ingresos y conexión bancaria para tenant screening',
  category: 'verification',
  icon: 'shield-check',
  website: 'https://plaid.com',
  docsUrl: 'https://plaid.com/docs',
  isPrimary: true,
  isPopular: true,
  features: [
    'Verificación de identidad (KYC)',
    'Verificación de ingresos',
    'Conexión bancaria',
    'Verificación de documentos',
    'Detección de liveness',
    'Tenant screening',
  ],
  requiredFields: [
    {
      name: 'client_id',
      label: 'Client ID',
      type: 'text',
      placeholder: 'Client ID de Plaid',
      required: true,
    },
    {
      name: 'secret',
      label: 'Secret',
      type: 'password',
      placeholder: 'Secret de Plaid',
      required: true,
    },
    {
      name: 'environment',
      label: 'Entorno',
      type: 'select',
      options: [
        { value: 'sandbox', label: 'Sandbox (Pruebas)' },
        { value: 'development', label: 'Development' },
        { value: 'production', label: 'Producción' },
      ],
      required: true,
    },
  ],
  webhookEvents: [
    { name: 'IDENTITY_VERIFICATION', description: 'Verificación de identidad completada' },
    { name: 'INCOME_VERIFICATION', description: 'Verificación de ingresos completada' },
    { name: 'ITEM_LOGIN_REQUIRED', description: 'Re-autenticación requerida' },
    { name: 'TRANSACTIONS_SYNC', description: 'Transacciones sincronizadas' },
  ],
}

// ============================================================
// PROVEEDORES DE ANALYTICS
// ============================================================

export const MIXPANEL_PROVIDER: IntegrationProvider = {
  id: 'mixpanel',
  name: 'Mixpanel',
  description: 'Analítica de producto y comportamiento de usuarios',
  category: 'analytics',
  icon: 'bar-chart',
  website: 'https://mixpanel.com',
  docsUrl: 'https://developer.mixpanel.com/docs',
  isPrimary: true,
  features: [
    'Tracking de eventos',
    'Análisis de funnels',
    'Cohortes de usuarios',
    'Análisis de retención',
    'A/B Testing',
    'Reportes personalizados',
  ],
  requiredFields: [
    {
      name: 'project_token',
      label: 'Project Token',
      type: 'text',
      placeholder: 'Token del proyecto',
      required: true,
    },
  ],
  optionalFields: [
    {
      name: 'api_secret',
      label: 'API Secret',
      type: 'password',
      placeholder: 'Para exports y data pipelines',
    },
  ],
}

export const NEWRELIC_PROVIDER: IntegrationProvider = {
  id: 'newrelic',
  name: 'New Relic',
  description: 'Observabilidad full-stack: métricas, trazas, logs y alertas',
  category: 'analytics',
  icon: 'activity',
  website: 'https://newrelic.com',
  docsUrl: 'https://docs.newrelic.com',
  features: [
    'APM (Application Performance)',
    'Distributed Tracing',
    'Log Management',
    'Alertas inteligentes',
    'Dashboards',
    'Error tracking',
  ],
  requiredFields: [
    {
      name: 'license_key',
      label: 'License Key',
      type: 'password',
      placeholder: 'License key de New Relic',
      required: true,
    },
    {
      name: 'account_id',
      label: 'Account ID',
      type: 'text',
      placeholder: 'ID de cuenta',
      required: true,
    },
  ],
}

// ============================================================
// PROVEEDORES DE UTILITIES
// ============================================================

export const UTILITYAPI_PROVIDER: IntegrationProvider = {
  id: 'utilityapi',
  name: 'UtilityAPI',
  description: 'Acceso estandarizado a datos de consumo de servicios básicos (Green Button)',
  category: 'utilities',
  icon: 'zap',
  website: 'https://utilityapi.com',
  docsUrl: 'https://utilityapi.com/docs',
  isPrimary: true,
  features: [
    'Datos de electricidad',
    'Datos de gas',
    'Green Button (ESPI)',
    'Autorización automatizada',
    'Histórico de consumo',
    'Billing data',
  ],
  requiredFields: [
    {
      name: 'api_token',
      label: 'API Token',
      type: 'password',
      placeholder: 'Token de API',
      required: true,
    },
  ],
  webhookEvents: [
    { name: 'authorization.created', description: 'Nueva autorización creada' },
    { name: 'meter.activated', description: 'Medidor activado' },
    { name: 'bills.added', description: 'Nuevas facturas disponibles' },
    { name: 'intervals.added', description: 'Datos de intervalos disponibles' },
  ],
}

// ============================================================
// PROVEEDORES DE SERVICIOS DE CAMPO
// ============================================================

export const TIDY_PROVIDER: IntegrationProvider = {
  id: 'tidy',
  name: 'TIDY',
  description: 'Orquestación de servicios de limpieza y mantenimiento con webhooks',
  category: 'services',
  icon: 'sparkles',
  website: 'https://tidy.com',
  docsUrl: 'https://tidy.com/api-docs',
  isPrimary: true,
  features: [
    'Servicios de limpieza',
    'Mantenimiento preventivo',
    'Programación automática',
    'Red de proveedores',
    'Seguimiento en tiempo real',
    'Integración PMS',
  ],
  requiredFields: [
    {
      name: 'api_key',
      label: 'API Key',
      type: 'password',
      placeholder: 'API Key de TIDY',
      required: true,
    },
  ],
  webhookEvents: [
    { name: 'job.scheduled', description: 'Trabajo programado' },
    { name: 'job.started', description: 'Trabajo iniciado' },
    { name: 'job.completed', description: 'Trabajo completado' },
    { name: 'job.cancelled', description: 'Trabajo cancelado' },
  ],
}

// ============================================================
// PROVEEDORES DE SEGUROS
// ============================================================

export const LEMONADE_PROVIDER: IntegrationProvider = {
  id: 'lemonade',
  name: 'Lemonade',
  description: 'Seguros embebidos para inquilinos y propietarios con API moderna',
  category: 'insurance',
  icon: 'shield',
  website: 'https://lemonade.com',
  docsUrl: 'https://developer.lemonade.com',
  isPrimary: true,
  features: [
    'Renters insurance',
    'Homeowners insurance',
    'Cotización instantánea',
    'Emisión in-app',
    'Claims automatizados',
    'Widget embebido',
  ],
  requiredFields: [
    {
      name: 'api_key',
      label: 'API Key',
      type: 'password',
      placeholder: 'API Key de Lemonade',
      required: true,
    },
    {
      name: 'partner_id',
      label: 'Partner ID',
      type: 'text',
      placeholder: 'ID de partner',
      required: true,
    },
  ],
  webhookEvents: [
    { name: 'policy.created', description: 'Póliza creada' },
    { name: 'policy.renewed', description: 'Póliza renovada' },
    { name: 'policy.cancelled', description: 'Póliza cancelada' },
    { name: 'claim.filed', description: 'Reclamo presentado' },
  ],
}

// ============================================================
// CATEGORÍAS DE INTEGRACIÓN
// ============================================================

export interface IntegrationCategoryInfo {
  id: IntegrationCategory
  name: string
  description: string
  icon: string
  color: string
}

export const INTEGRATION_CATEGORIES: IntegrationCategoryInfo[] = [
  {
    id: 'payments',
    name: 'Pagos',
    description: 'Procesamiento de pagos, suscripciones y facturación',
    icon: 'credit-card',
    color: 'bg-green-100 text-green-700 border-green-200',
  },
  {
    id: 'communication',
    name: 'Comunicación',
    description: 'Email, SMS, WhatsApp y notificaciones',
    icon: 'message-square',
    color: 'bg-blue-100 text-blue-700 border-blue-200',
  },
  {
    id: 'verification',
    name: 'Verificación',
    description: 'KYC, identidad, ingresos y tenant screening',
    icon: 'shield-check',
    color: 'bg-purple-100 text-purple-700 border-purple-200',
  },
  {
    id: 'analytics',
    name: 'Analytics',
    description: 'Analítica de producto y observabilidad',
    icon: 'bar-chart',
    color: 'bg-orange-100 text-orange-700 border-orange-200',
  },
  {
    id: 'utilities',
    name: 'Utilities',
    description: 'Datos de consumo de servicios básicos',
    icon: 'zap',
    color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  },
  {
    id: 'services',
    name: 'Servicios',
    description: 'Limpieza, mantenimiento y servicios de campo',
    icon: 'sparkles',
    color: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  },
  {
    id: 'insurance',
    name: 'Seguros',
    description: 'Seguros embebidos para inquilinos y propietarios',
    icon: 'shield',
    color: 'bg-red-100 text-red-700 border-red-200',
  },
]

// ============================================================
// TODOS LOS PROVEEDORES
// ============================================================

export const INTEGRATION_PROVIDERS: IntegrationProvider[] = [
  // Pagos
  STRIPE_PROVIDER,
  PAYPAL_PROVIDER,
  // Comunicación
  CUSTOM_SMTP_PROVIDER,
  TWILIO_PROVIDER,
  SENDGRID_PROVIDER,
  // Verificación
  PLAID_PROVIDER,
  // Analytics
  MIXPANEL_PROVIDER,
  NEWRELIC_PROVIDER,
  // Utilities
  UTILITYAPI_PROVIDER,
  // Servicios
  TIDY_PROVIDER,
  // Seguros
  LEMONADE_PROVIDER,
]

// ============================================================
// HELPERS
// ============================================================

export function getProviderById(id: string): IntegrationProvider | undefined {
  return INTEGRATION_PROVIDERS.find(p => p.id === id)
}

export function getProvidersByCategory(category: IntegrationCategory): IntegrationProvider[] {
  return INTEGRATION_PROVIDERS.filter(p => p.category === category)
}

export function getPrimaryProvider(category: IntegrationCategory): IntegrationProvider | undefined {
  return INTEGRATION_PROVIDERS.find(p => p.category === category && p.isPrimary)
}

export function getCategoryInfo(category: IntegrationCategory): IntegrationCategoryInfo | undefined {
  return INTEGRATION_CATEGORIES.find(c => c.id === category)
}

export function getPopularProviders(): IntegrationProvider[] {
  return INTEGRATION_PROVIDERS.filter(p => p.isPopular)
}

// ============================================================
// TIPOS PARA LA BASE DE DATOS
// ============================================================

export interface TenantIntegration {
  id: string
  tenant_id: string
  provider_id: string
  is_enabled: boolean
  credentials_encrypted: string // JSON encriptado con credenciales
  settings: Record<string, unknown>
  webhook_url: string | null
  webhook_secret: string | null
  last_sync_at: string | null
  last_error: string | null
  created_at: string
  updated_at: string
}

export interface IntegrationWebhookLog {
  id: string
  tenant_id: string
  provider_id: string
  event_type: string
  payload: Record<string, unknown>
  status: 'received' | 'processed' | 'failed'
  error_message: string | null
  processed_at: string | null
  created_at: string
}

// Status badges para UI
export const INTEGRATION_STATUS_CONFIG: Record<IntegrationStatus, { label: string; color: string }> = {
  active: { label: 'Activa', color: 'bg-success/10 text-success border-success/20' },
  inactive: { label: 'Inactiva', color: 'bg-neutral-100 text-neutral-600 border-neutral-200' },
  pending: { label: 'Pendiente', color: 'bg-warning/10 text-warning border-warning/20' },
  error: { label: 'Error', color: 'bg-destructive/10 text-destructive border-destructive/20' },
}
