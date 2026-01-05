// =====================================================
// CONFIGURACIÓN DE PROVEEDORES DE IA
// Conectores reales para OpenRouter, OpenAI, Gemini, Groq, Claude
// =====================================================

export interface AIProvider {
  id: string
  name: string
  description: string
  icon: string
  baseUrl: string
  models: AIModel[]
  authType: 'api_key' | 'oauth'
  docs: string
  pricing: string
  features: string[]
}

export interface AIModel {
  id: string
  name: string
  contextWindow: number
  inputPrice: number // por 1M tokens
  outputPrice: number // por 1M tokens
  capabilities: ('chat' | 'code' | 'vision' | 'function_calling')[]
}

export interface AIProviderCredentials {
  provider_id: string
  api_key: string
  organization_id?: string
  custom_base_url?: string
  default_model?: string
  enabled: boolean
}

export const AI_PROVIDERS: AIProvider[] = [
  {
    id: 'openrouter',
    name: 'OpenRouter',
    description: 'Acceso unificado a múltiples modelos de IA (OpenAI, Anthropic, Google, Meta, etc.)',
    icon: '🔀',
    baseUrl: 'https://openrouter.ai/api/v1',
    authType: 'api_key',
    docs: 'https://openrouter.ai/docs',
    pricing: 'Pay per use - varía por modelo',
    features: ['Múltiples modelos', 'Fallback automático', 'Sin rate limits', 'Facturación unificada'],
    models: [
      { id: 'openai/gpt-4o', name: 'GPT-4o', contextWindow: 128000, inputPrice: 2.5, outputPrice: 10, capabilities: ['chat', 'code', 'vision', 'function_calling'] },
      { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', contextWindow: 200000, inputPrice: 3, outputPrice: 15, capabilities: ['chat', 'code', 'vision', 'function_calling'] },
      { id: 'google/gemini-2.0-flash', name: 'Gemini 2.0 Flash', contextWindow: 1000000, inputPrice: 0.075, outputPrice: 0.3, capabilities: ['chat', 'code', 'vision', 'function_calling'] },
      { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B', contextWindow: 131072, inputPrice: 0.4, outputPrice: 0.4, capabilities: ['chat', 'code', 'function_calling'] },
      { id: 'deepseek/deepseek-chat', name: 'DeepSeek V3', contextWindow: 64000, inputPrice: 0.14, outputPrice: 0.28, capabilities: ['chat', 'code', 'function_calling'] },
    ],
  },
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'GPT-4o, GPT-4 Turbo y modelos de OpenAI directamente',
    icon: '🤖',
    baseUrl: 'https://api.openai.com/v1',
    authType: 'api_key',
    docs: 'https://platform.openai.com/docs',
    pricing: 'Pay per use',
    features: ['Modelos más populares', 'Function calling avanzado', 'Fine-tuning', 'Embeddings'],
    models: [
      { id: 'gpt-4o', name: 'GPT-4o', contextWindow: 128000, inputPrice: 2.5, outputPrice: 10, capabilities: ['chat', 'code', 'vision', 'function_calling'] },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', contextWindow: 128000, inputPrice: 0.15, outputPrice: 0.6, capabilities: ['chat', 'code', 'vision', 'function_calling'] },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', contextWindow: 128000, inputPrice: 10, outputPrice: 30, capabilities: ['chat', 'code', 'vision', 'function_calling'] },
      { id: 'o1-preview', name: 'O1 Preview', contextWindow: 128000, inputPrice: 15, outputPrice: 60, capabilities: ['chat', 'code'] },
    ],
  },
  {
    id: 'anthropic',
    name: 'Anthropic (Claude)',
    description: 'Claude 3.5 Sonnet, Claude 3 Opus y modelos de Anthropic',
    icon: '🧠',
    baseUrl: 'https://api.anthropic.com/v1',
    authType: 'api_key',
    docs: 'https://docs.anthropic.com',
    pricing: 'Pay per use',
    features: ['Contexto largo (200K)', 'Análisis de documentos', 'Code generation', 'Constitutional AI'],
    models: [
      { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', contextWindow: 200000, inputPrice: 3, outputPrice: 15, capabilities: ['chat', 'code', 'vision', 'function_calling'] },
      { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', contextWindow: 200000, inputPrice: 15, outputPrice: 75, capabilities: ['chat', 'code', 'vision', 'function_calling'] },
      { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku', contextWindow: 200000, inputPrice: 0.25, outputPrice: 1.25, capabilities: ['chat', 'code', 'vision', 'function_calling'] },
    ],
  },
  {
    id: 'google',
    name: 'Google (Gemini)',
    description: 'Gemini Pro, Gemini Flash y modelos de Google AI',
    icon: '✨',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    authType: 'api_key',
    docs: 'https://ai.google.dev/docs',
    pricing: 'Free tier + Pay per use',
    features: ['Contexto 1M+ tokens', 'Multimodal nativo', 'Grounding con Search', 'Código y datos'],
    models: [
      { id: 'gemini-2.0-flash-exp', name: 'Gemini 2.0 Flash', contextWindow: 1048576, inputPrice: 0.075, outputPrice: 0.3, capabilities: ['chat', 'code', 'vision', 'function_calling'] },
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', contextWindow: 2097152, inputPrice: 1.25, outputPrice: 5, capabilities: ['chat', 'code', 'vision', 'function_calling'] },
      { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', contextWindow: 1048576, inputPrice: 0.075, outputPrice: 0.3, capabilities: ['chat', 'code', 'vision', 'function_calling'] },
    ],
  },
  {
    id: 'groq',
    name: 'Groq',
    description: 'Inferencia ultrarrápida con modelos open source',
    icon: '⚡',
    baseUrl: 'https://api.groq.com/openai/v1',
    authType: 'api_key',
    docs: 'https://console.groq.com/docs',
    pricing: 'Free tier generoso + Pay per use',
    features: ['Velocidad récord', 'Modelos open source', 'API compatible OpenAI', 'Low latency'],
    models: [
      { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B', contextWindow: 131072, inputPrice: 0.59, outputPrice: 0.79, capabilities: ['chat', 'code', 'function_calling'] },
      { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B', contextWindow: 131072, inputPrice: 0.05, outputPrice: 0.08, capabilities: ['chat', 'code', 'function_calling'] },
      { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B', contextWindow: 32768, inputPrice: 0.24, outputPrice: 0.24, capabilities: ['chat', 'code', 'function_calling'] },
      { id: 'gemma2-9b-it', name: 'Gemma 2 9B', contextWindow: 8192, inputPrice: 0.2, outputPrice: 0.2, capabilities: ['chat', 'code'] },
    ],
  },
]

// Funciones helper para trabajar con los proveedores
export const getAIProvider = (id: string): AIProvider | undefined => {
  return AI_PROVIDERS.find(p => p.id === id)
}

export const getAIModel = (providerId: string, modelId: string): AIModel | undefined => {
  const provider = getAIProvider(providerId)
  return provider?.models.find(m => m.id === modelId)
}

// Configuración de prompts del sistema por industria
export const SYSTEM_PROMPTS: Record<string, string> = {
  real_estate: `Eres un asistente especializado en el sector inmobiliario español. 
Ayudas con: análisis de propiedades, redacción de anuncios, valoraciones, 
gestión de leads y matching inquilino-propiedad. Conoces la LAU y normativa española.`,

  education: `Eres un asistente para plataformas educativas online. 
Ayudas con: creación de contenido didáctico, diseño de cursos, 
evaluaciones, gamificación y engagement de estudiantes.`,

  ecommerce: `Eres un asistente de e-commerce. 
Ayudas con: descripciones de productos, estrategias de pricing, 
análisis de ventas, copywriting para conversión y atención al cliente.`,

  healthcare: `Eres un asistente para clínicas y consultas médicas en España. 
Ayudas con: comunicación con pacientes, recordatorios, 
gestión de citas y documentación (respetando RGPD y confidencialidad médica).`,

  legal: `Eres un asistente para despachos de abogados en España. 
Ayudas con: redacción de documentos, gestión de casos, 
plazos procesales y comunicación con clientes (respetando secreto profesional).`,

  services: `Eres un asistente para empresas de servicios profesionales. 
Ayudas con: propuestas comerciales, gestión de proyectos, 
seguimiento de clientes y optimización de procesos.`,

  fitness: `Eres un asistente para gimnasios y centros fitness. 
Ayudas con: planes de entrenamiento, comunicación con miembros, 
retención, clases y programas de fidelización.`,

  hospitality: `Eres un asistente para restaurantes y hoteles en España. 
Ayudas con: gestión de reservas, respuesta a reseñas, 
menús, experiencia del huésped y operaciones.`,

  marketing_agency: `Eres un asistente para agencias de marketing digital. 
Ayudas con: estrategia de campañas, copywriting, análisis de métricas, 
propuestas comerciales, contenido para redes y reporting de ROI.`,
}

// Casos de uso de IA por industria
export const AI_USE_CASES: Record<string, Array<{id: string, name: string, description: string, prompt: string}>> = {
  marketing_agency: [
    { 
      id: 'campaign_ideas', 
      name: 'Ideas de Campaña', 
      description: 'Genera ideas creativas para campañas',
      prompt: 'Genera 5 ideas creativas de campaña para [CLIENTE] en el sector [SECTOR]. Incluye concepto, canales y KPIs sugeridos.'
    },
    { 
      id: 'copy_social', 
      name: 'Copy para Redes', 
      description: 'Crea posts para redes sociales',
      prompt: 'Crea 3 variantes de post para [RED_SOCIAL] sobre [TEMA]. Tono: [TONO]. Incluye hashtags y CTA.'
    },
    { 
      id: 'email_sequence', 
      name: 'Secuencia de Emails', 
      description: 'Diseña secuencias de email marketing',
      prompt: 'Diseña una secuencia de [N] emails para [OBJETIVO]. Incluye asunto, preview y cuerpo de cada email.'
    },
    { 
      id: 'proposal_draft', 
      name: 'Borrador de Propuesta', 
      description: 'Genera propuestas comerciales',
      prompt: 'Crea una propuesta comercial para [CLIENTE] que necesita [SERVICIOS]. Presupuesto aproximado: [BUDGET].'
    },
    { 
      id: 'report_summary', 
      name: 'Resumen de Informe', 
      description: 'Resume métricas y resultados',
      prompt: 'Resume estos resultados de campaña para el cliente de forma clara: [DATOS]. Destaca logros y recomendaciones.'
    },
  ],
  real_estate: [
    { 
      id: 'property_description', 
      name: 'Descripción de Propiedad', 
      description: 'Genera anuncios atractivos',
      prompt: 'Crea una descripción atractiva para esta propiedad: [DATOS]. Destaca puntos fuertes y ubicación.'
    },
    { 
      id: 'lead_response', 
      name: 'Respuesta a Lead', 
      description: 'Responde consultas de interesados',
      prompt: 'Redacta una respuesta profesional a este lead interesado en [PROPIEDAD]: [CONSULTA].'
    },
    { 
      id: 'matching_analysis', 
      name: 'Análisis de Matching', 
      description: 'Analiza compatibilidad inquilino-propiedad',
      prompt: 'Analiza la compatibilidad entre este inquilino [PERFIL] y esta propiedad [PROPIEDAD]. Puntuación y justificación.'
    },
  ],
  // Más casos de uso para otras industrias...
}
