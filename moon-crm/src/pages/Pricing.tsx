import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Check, Zap, Crown, Rocket } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface Plan {
  id: number
  plan_type: string
  name: string
  amount: number
  currency: string
  interval: string
  seats_limit: number
  properties_limit: number
  leads_monthly_limit: number
  features: Record<string, any>
  is_active: boolean
}

interface Subscription {
  id: string
  plan: string
  status: string
  current_period_end: string
}

export function Pricing() {
  const navigate = useNavigate()
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [subscribing, setSubscribing] = useState<string | null>(null)
  const [currentSubscription, setCurrentSubscription] = useState<Subscription | null>(null)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    loadPlans()
    loadCurrentUser()
  }, [])

  const loadCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
    
    if (user) {
      loadCurrentSubscription(user.id)
    }
  }

  const loadPlans = async () => {
    try {
      const { data, error } = await supabase
        .from('plans')
        .select('*')
        .eq('is_active', true)
        .order('amount', { ascending: true })
      
      if (error) throw error
      setPlans(data || [])
    } catch (error) {
      console.error('Error loading plans:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadCurrentSubscription = async (userId: string) => {
    try {
      const { data } = await supabase
        .from('subscriptions')
        .select('id, plan, status, current_period_end')
        .eq('tenant_id', userId)
        .eq('status', 'active')
        .maybeSingle()
      
      setCurrentSubscription(data)
    } catch (error) {
      console.error('Error loading subscription:', error)
    }
  }

  const handleSubscribe = async (planType: string) => {
    if (!user) {
      alert('Por favor inicia sesión para suscribirte')
      navigate('/login')
      return
    }

    setSubscribing(planType)

    try {
      // Llamar al Edge Function para crear la sesión de checkout
      const { data, error } = await supabase.functions.invoke('create-subscription', {
        body: {
          planType,
          customerEmail: user.email,
        }
      })

      if (error) throw error

      if (data?.checkoutUrl) {
        // Redirigir a Stripe Checkout
        window.location.href = data.checkoutUrl
      } else {
        throw new Error('No se recibió URL de checkout')
      }
    } catch (error: any) {
      console.error('Error al crear suscripción:', error)
      alert('Error al procesar suscripción: ' + (error.message || 'Error desconocido'))
    } finally {
      setSubscribing(null)
    }
  }

  const getPlanIcon = (planType: string) => {
    switch (planType) {
      case 'starter':
        return Rocket
      case 'professional':
        return Zap
      case 'enterprise':
        return Crown
      default:
        return Check
    }
  }

  const getPlanColor = (planType: string) => {
    switch (planType) {
      case 'starter':
        return 'from-primary-500 to-primary-600'
      case 'professional':
        return 'from-secondary-500 to-secondary-600'
      case 'enterprise':
        return 'from-success to-success/80'
      default:
        return 'from-neutral-500 to-neutral-600'
    }
  }

  const formatPrice = (amount: number, currency: string) => {
    const price = amount / 100
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(price)
  }

  const formatLimit = (limit: number) => {
    return limit === -1 ? 'Ilimitado' : limit.toString()
  }

  const getPlanFeatures = (plan: Plan) => {
    const baseFeatures = [
      `Hasta ${formatLimit(plan.seats_limit)} usuarios`,
      `Hasta ${formatLimit(plan.properties_limit)} propiedades`,
      `Hasta ${formatLimit(plan.leads_monthly_limit)} leads/mes`,
    ]

    const advancedFeatures: string[] = []
    
    if (plan.features.dashboard === 'completo') {
      advancedFeatures.push('Dashboard analítico completo')
    } else {
      advancedFeatures.push('Dashboard básico')
    }

    if (plan.features.matching) {
      advancedFeatures.push('Matching de roommates con IA')
    }

    if (plan.features.integrations) {
      advancedFeatures.push('Integraciones WhatsApp/SMS')
      advancedFeatures.push('Email automation')
    }

    if (plan.features.reports === 'avanzados') {
      advancedFeatures.push('Reportes avanzados')
    }

    if (plan.features.whitelabel) {
      advancedFeatures.push('White-label branding')
    }

    if (plan.features.api) {
      advancedFeatures.push('Acceso completo a API')
    }

    advancedFeatures.push(`Soporte ${plan.features.support}`)

    return [...baseFeatures, ...advancedFeatures]
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center glass-medium p-8 rounded-2xl shadow-glass-md border border-white/30">
        <h1 className="text-4xl font-bold text-neutral-900 mb-4">
          Planes y Precios
        </h1>
        <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
          Elige el plan perfecto para tu negocio de coliving. Todos los planes incluyen actualizaciones gratuitas y soporte técnico.
        </p>
      </div>

      {/* Current Subscription Alert */}
      {currentSubscription && (
        <div className="glass-light p-6 rounded-2xl border-2 border-success/30">
          <div className="flex items-center gap-3">
            <Check className="w-6 h-6 text-success" />
            <div>
              <p className="font-semibold text-neutral-900">
                Plan Activo: {currentSubscription.plan}
              </p>
              <p className="text-sm text-neutral-600">
                Válido hasta: {new Date(currentSubscription.current_period_end).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {plans.map((plan) => {
          const Icon = getPlanIcon(plan.plan_type)
          const isCurrentPlan = currentSubscription?.plan === plan.plan_type
          const isProfessional = plan.plan_type === 'professional'
          
          return (
            <div
              key={plan.id}
              className={`relative glass-medium p-8 rounded-2xl shadow-glass-md border transition-all duration-300 hover:scale-105 hover:shadow-glass-lg ${
                isProfessional ? 'border-secondary-500/50 ring-2 ring-secondary-500/20' : 'border-white/30'
              }`}
            >
              {/* Popular Badge */}
              {isProfessional && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gradient-to-r from-secondary-500 to-secondary-600 text-white px-4 py-1 rounded-full text-xs font-bold shadow-lg">
                    MÁS POPULAR
                  </div>
                </div>
              )}

              {/* Plan Header */}
              <div className="text-center mb-6">
                <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${getPlanColor(plan.plan_type)} flex items-center justify-center shadow-lg`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-neutral-900 mb-2">
                  {plan.name}
                </h3>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold text-neutral-900">
                    {formatPrice(plan.amount, plan.currency)}
                  </span>
                  <span className="text-neutral-600">/{plan.interval === 'month' ? 'mes' : 'año'}</span>
                </div>
              </div>

              {/* Features List */}
              <ul className="space-y-3 mb-8">
                {getPlanFeatures(plan).map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-neutral-700">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <button
                onClick={() => handleSubscribe(plan.plan_type)}
                disabled={subscribing === plan.plan_type || isCurrentPlan}
                className={`w-full py-3 px-6 rounded-xl font-semibold transition-all duration-300 ${
                  isCurrentPlan
                    ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                    : isProfessional
                    ? 'bg-gradient-to-r from-secondary-500 to-secondary-600 text-white hover:shadow-lg hover:scale-105'
                    : 'bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:shadow-lg hover:scale-105'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {subscribing === plan.plan_type ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Procesando...
                  </span>
                ) : isCurrentPlan ? (
                  'Plan Actual'
                ) : (
                  'Comenzar Ahora'
                )}
              </button>
            </div>
          )
        })}
      </div>

      {/* FAQ or Additional Info */}
      <div className="glass-medium p-8 rounded-2xl shadow-glass-md border border-white/30">
        <h2 className="text-2xl font-bold text-neutral-900 mb-4">
          ¿Tienes preguntas?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-neutral-700">
          <div>
            <h3 className="font-semibold text-neutral-900 mb-2">¿Puedo cambiar de plan?</h3>
            <p>Sí, puedes actualizar o reducir tu plan en cualquier momento desde tu cuenta.</p>
          </div>
          <div>
            <h3 className="font-semibold text-neutral-900 mb-2">¿Hay periodo de prueba?</h3>
            <p>Ofrecemos 14 días de prueba gratuita en todos los planes, sin necesidad de tarjeta.</p>
          </div>
          <div>
            <h3 className="font-semibold text-neutral-900 mb-2">¿Puedo cancelar en cualquier momento?</h3>
            <p>Sí, puedes cancelar tu suscripción en cualquier momento sin penalizaciones.</p>
          </div>
          <div>
            <h3 className="font-semibold text-neutral-900 mb-2">¿Qué métodos de pago aceptan?</h3>
            <p>Aceptamos tarjetas de crédito/débito, transferencias y pagos recurrentes via Stripe.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
