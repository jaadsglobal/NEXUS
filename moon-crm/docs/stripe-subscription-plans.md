# Configuración de Planes de Suscripción - MoOn CRM

## Planes Disponibles

### Plan Starter
- **Precio**: $29 USD/mes
- **Límites**:
  - Hasta 3 usuarios
  - Hasta 25 propiedades
  - Hasta 50 leads/mes
  - Soporte por email
- **Características**:
  - Dashboard básico
  - Gestión de propiedades
  - Gestión de leads
  - CRM básico

### Plan Professional
- **Precio**: $79 USD/mes
- **Límites**:
  - Hasta 10 usuarios
  - Hasta 100 propiedades
  - Hasta 200 leads/mes
  - Soporte prioritario
- **Características**:
  - Todo de Starter
  - Dashboard analítico completo
  - Matching de roommates con IA
  - Integraciones WhatsApp/SMS
  - Email automation
  - Reportes avanzados

### Plan Enterprise
- **Precio**: $199 USD/mes
- **Límites**:
  - Usuarios ilimitados
  - Propiedades ilimitadas
  - Leads ilimitados
  - Soporte 24/7 + Account Manager
- **Características**:
  - Todo de Professional
  - White-label (branding personalizado)
  - Subdominios personalizados
  - API access
  - Onboarding personalizado
  - SLA garantizado

## Implementación Técnica

### Stripe Price IDs (se generarán automáticamente)
- Starter: `price_starter_monthly`
- Professional: `price_professional_monthly`
- Enterprise: `price_enterprise_monthly`

### Tabla Plans Schema
```sql
CREATE TABLE stripe_plans (
  id SERIAL PRIMARY KEY,
  price_id VARCHAR(255) UNIQUE NOT NULL,
  plan_type VARCHAR(50) NOT NULL,
  price INTEGER NOT NULL,
  monthly_limit INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Flujo de Suscripción
1. Usuario selecciona plan en página de pricing
2. Sistema crea Checkout Session en Stripe
3. Usuario completa pago en Stripe Checkout
4. Webhook de Stripe notifica al sistema
5. Edge Function actualiza tabla subscriptions
6. Usuario obtiene acceso al plan contratado

## Configuración para init_stripe_subscribe

```json
{
  "starter": {
    "amount": 2900,
    "name": "Starter Plan",
    "currency": "usd",
    "interval": "month",
    "monthlyLimit": 50
  },
  "professional": {
    "amount": 7900,
    "name": "Professional Plan",
    "currency": "usd",
    "interval": "month",
    "monthlyLimit": 200
  },
  "enterprise": {
    "amount": 19900,
    "name": "Enterprise Plan",
    "currency": "usd",
    "interval": "month",
    "monthlyLimit": -1
  }
}
```

## Validación de Límites

El sistema debe validar en cada acción:
- **Crear propiedad**: Verificar `properties_limit`
- **Crear lead**: Verificar `leads_limit` del periodo actual
- **Crear usuario**: Verificar `seats_limit`

Si se excede el límite → Mostrar mensaje de upgrade
