# 🌙 Moon CRM - Guía de Configuración de Supabase

## 📋 Resumen de Archivos Creados

| Archivo | Descripción |
|---------|-------------|
| `COMPLETE_SETUP.sql` | Estructura completa de base de datos (tablas, índices, triggers, funciones) |
| `RLS_POLICIES.sql` | Todas las políticas de Row Level Security |
| `STORAGE_BUCKETS.sql` | Configuración de buckets de Storage con políticas |
| `SEED_DATA.sql` | Datos iniciales para desarrollo/demo |

## 🚀 Orden de Ejecución

Ejecuta estos scripts en el **SQL Editor de Supabase** en este orden:

```
1. COMPLETE_SETUP.sql      → Crea toda la estructura
2. RLS_POLICIES.sql        → Aplica las políticas de seguridad
3. STORAGE_BUCKETS.sql     → Configura el almacenamiento
4. SEED_DATA.sql           → Inserta datos de demo (opcional)
```

## 📦 Edge Functions Creadas

| Función | Descripción | Endpoint |
|---------|-------------|----------|
| `matching-score` | Calcula score de matching lead-propiedad | POST |
| `assign-lead` | Asigna leads a agentes automáticamente | POST |
| `create-admin-user` | Crea usuario admin para un tenant | POST |
| `stripe-webhook` | Maneja webhooks de Stripe | POST |
| `create-checkout` | Crea sesión de checkout de Stripe | POST |
| `customer-portal` | Acceso al portal de cliente de Stripe | POST |
| `lead-scoring` | Calcula score de leads | POST |
| `send-notification` | Envía notificaciones (email, SMS, push) | POST |
| `import-leads` | Importa leads desde CSV | POST |
| `aggregate-metrics` | Calcula métricas diarias (cron) | POST |

### Desplegar Edge Functions

```bash
# Desde el directorio del proyecto
cd supabase/functions

# Desplegar cada función
supabase functions deploy stripe-webhook --no-verify-jwt
supabase functions deploy create-checkout
supabase functions deploy customer-portal
supabase functions deploy lead-scoring
supabase functions deploy send-notification
supabase functions deploy import-leads
supabase functions deploy aggregate-metrics
supabase functions deploy matching-score
supabase functions deploy assign-lead
supabase functions deploy create-admin-user
```

## 🔐 Variables de Entorno Requeridas

Configura estas secrets en Supabase Dashboard → Edge Functions → Secrets:

```env
# Stripe (Pagos)
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# Email (Resend)
RESEND_API_KEY=re_xxx

# SMS (Twilio - opcional)
TWILIO_ACCOUNT_SID=xxx
TWILIO_AUTH_TOKEN=xxx
TWILIO_PHONE_NUMBER=+1xxx
```

## 🗄️ Storage Buckets

| Bucket | Público | Límite | Uso |
|--------|---------|--------|-----|
| `avatars` | ✅ | 5MB | Fotos de perfil |
| `properties` | ✅ | 10MB | Imágenes de propiedades |
| `documents` | ❌ | 20MB | Contratos, documentos privados |
| `tenant-branding` | ✅ | 2MB | Logos de tenants |
| `attachments` | ❌ | 15MB | Adjuntos de notas/comunicación |
| `videos` | ✅ | 100MB | Videos de propiedades |
| `imports` | ❌ | 50MB | Archivos CSV de importación |

## 📊 Estructura de Base de Datos

### Tablas Core
- `tenants` - Multi-tenancy
- `users` - Perfiles de usuario
- `roles` - Roles del sistema
- `user_roles` - Asignación de roles

### Tablas de Negocio
- `properties` - Propiedades inmobiliarias
- `rooms` - Habitaciones
- `leads` - Prospectos
- `deals` - Oportunidades de negocio
- `matches` - Matching IA

### Tablas de Actividad
- `activities` - Llamadas, emails, reuniones
- `notes` - Notas rápidas
- `events` - Calendario y tours

### Tablas de Pagos
- `plans` - Planes de suscripción
- `subscriptions` - Suscripciones activas
- `payments` - Historial de pagos

### Tablas de Sistema
- `notifications` - Notificaciones
- `integrations` - Integraciones externas
- `webhooks_incoming/outgoing` - Webhooks
- `audit_logs` - Auditoría
- `daily_metrics` - Métricas pre-calculadas

## ✅ Checklist de Configuración

- [ ] Ejecutar `COMPLETE_SETUP.sql`
- [ ] Ejecutar `RLS_POLICIES.sql`
- [ ] Ejecutar `STORAGE_BUCKETS.sql`
- [ ] Ejecutar `SEED_DATA.sql` (para demo)
- [ ] Desplegar Edge Functions
- [ ] Configurar secrets de Stripe
- [ ] Configurar webhook en Stripe Dashboard
- [ ] Configurar secrets de email (Resend)
- [ ] Probar autenticación
- [ ] Probar CRUD de propiedades
- [ ] Probar CRUD de leads
- [ ] Probar checkout de Stripe

## 🧪 Datos de Prueba

Después de ejecutar `SEED_DATA.sql`:

- **Tenant demo**: `demo` (slug)
- **Propiedades**: 5 propiedades en CDMX, GDL, MTY
- **Leads**: 7 leads en diferentes estados
- **Deals**: 4 deals en pipeline
- **Roles**: admin, manager, agent, viewer

Para crear un usuario admin de prueba, después de registrarte:

```sql
SELECT create_demo_user_profile(
  'TU_USER_ID_DE_AUTH',
  'tu@email.com',
  'Tu Nombre'
);
```

## 🔗 URLs Importantes

- Dashboard de Supabase: https://app.supabase.com/project/pilctekukrluxbtndnwf
- API URL: https://pilctekukrluxbtndnwf.supabase.co
- Docs: https://supabase.com/docs

---

**¿Necesitas ayuda?** Revisa la documentación en `/docs` o contacta al equipo de desarrollo.
