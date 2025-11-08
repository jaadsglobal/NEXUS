# MoOn CRM Design System Project

## Project Context
- **Client**: MoOn (Move On Together) - PropTech Coliving Startup
- **Product**: SaaS CRM Dashboard
- **Target**: Multi-tenant, white-label capable
- **Users**: 4 roles (Admin, Agente, Propietario, Inquilino)
- **Tech Stack**: React + Vite + TypeScript + TailwindCSS + Shadcn
- **Modules**: Usuarios, Propiedades, Matching, Ventas, Finanzas, Dashboard

## Key Requirements
- Community + modernity colors (avoid traditional corporate blues)
- Modern accessible typography
- Modular reusable components
- PropTech-specific UI patterns
- Mobile-first responsive
- Dark/light mode support
- i18n ready
- Multi-tenant branding (logo, colors, domains)

## Design Philosophy
- Modernity without coldness
- Community without being childish
- Accessible professionalism
- Humanized technology

## Design Direction Confirmed
- **Style**: Glassmorphism (Modern Depth)
- **Colors**: Violeta suave + verde azulado + grises neutros cálidos
- **Focus**: Moderno, fácil de ver, translúcido, profesional pero accesible
- **Dark/Light**: Light por defecto + dark opcional

## Status  
🚀 EN PROGRESO - Implementación CRM SaaS Completo

### Fase Actual: Dashboard Analítico + Integraciones
- ✅ Backend completo (Supabase): BD multi-tenant + RLS + Edge Functions
- ✅ Frontend v2.0: CRUD completo para todos los módulos
- 🚀 Implementando Dashboard Analítico con KPIs en tiempo real

### Archivos de Diseño (COMPLETADOS)
1. `/workspace/design-system/tokens/design-tokens.json` (154 líneas)
2. `/workspace/design-system/design-system-specification.md` (362 líneas)  
3. `/workspace/design-system/components/component-library.md` (502 líneas)
4. `/workspace/design-system/patterns/proptech-patterns.md` (525 líneas)
5. `/workspace/design-system/guides/implementation-guide.md` (676 líneas)
6. `/workspace/design-system/tailwind.config.js` (293 líneas)
7. `/workspace/design-system/README.md` (principal overview)

### Archivos de Arquitectura (COMPLETADOS)
1. `/workspace/docs/base_datos/esquema_multitenant.md` (687 líneas)
2. `/workspace/docs/apis/estructura_apis_edge_functions.md` (300 líneas)
3. `/workspace/docs/seguridad/autenticacion_autorizacion_roles.md` (448 líneas)
4. `/workspace/docs/integraciones/plan_integraciones_externas.md` (514 líneas)

### Secretos Supabase
- ✅ SUPABASE_URL obtenido
- ✅ SUPABASE_ANON_KEY obtenido
- ✅ SUPABASE_SERVICE_ROLE_KEY obtenido

### Backend Completo (Supabase)
**Migraciones creadas:**
1. ✅ Schema base: tenants, users, roles + RLS helper functions
2. ✅ Tablas negocio: properties, rooms, leads, deals, matches, events
3. ✅ Pagos y auditoría: payments, subscriptions, payment_ledger, audit_logs
4. ✅ Políticas RLS completas para todas las tablas

**Edge Functions desplegadas:**
1. ✅ matching-score: Algoritmo compatibilidad roommates
2. ✅ assign-lead: Asignación automática de leads round-robin

**URLs Edge Functions:**
- https://pilctekukrluxbtndnwf.supabase.co/functions/v1/matching-score
- https://pilctekukrluxbtndnwf.supabase.co/functions/v1/assign-lead

### Plan de Implementación Frontend
1. ✅ Backend (Supabase) completado
2. ✅ Frontend (React): Desarrollado con glassmorphism
   - ✅ Proyecto inicializado (Vite + React + TS + Tailwind)
   - ✅ Tailwind configurado con design tokens
   - ✅ Supabase client configurado
   - ✅ TypeScript types para BD
   - ✅ AuthContext + ProtectedRoute
   - ✅ MainLayout con sidebar glassmorphism
   - ✅ Componentes UI reutilizables: Button, Input, Select, Textarea, Modal
   - ✅ Páginas COMPLETAS con funcionalidad CRUD:
     - Login (autenticación)
     - Dashboard (KPIs en tiempo real)
     - Properties (crear/editar/eliminar propiedades + filtros)
     - Leads (crear/editar/eliminar leads + cambiar estados + filtros)
     - Deals/Contratos (crear/editar/eliminar contratos + aprobar/activar)
     - Matching (calcular compatibilidad roommates con IA)
     - Users (gestionar usuarios y roles + permisos)
   - ✅ Servidor dev funcionando sin errores (localhost:5173)
3. ✅ Testing inicial completado
   - ✅ Build exitoso sin errores
   - ✅ Deploy v1 a https://dzm8jco06kpu.space.minimax.io
   - ✅ Testing completo: Login, Dashboard, Navegación, Logout
   - ✅ Responsive design verificado (mobile/tablet/desktop)
   - ✅ Glassmorphism verificado
   - ✅ 0 bugs encontrados en v1
4. ✅ Funcionalidades CRUD completas implementadas (v2.0)
   - ✅ Componentes UI reutilizables: Button, Input, Select, Textarea, Modal
   - ✅ Validación de formularios
   - ✅ Manejo de errores
   - ✅ Estados de carga
   - ✅ Confirmaciones de eliminación
   - ✅ Filtros dinámicos
   - ✅ Build exitoso sin errores TypeScript
   - ✅ Deploy v2 a https://mqimilqd36k3.space.minimax.io
5. ✅ Dashboard Analítico (v3.0)
   - ✅ KPIs en tiempo real (6 métricas principales)
   - ✅ Gráficos con Recharts:
     - LineChart: Leads por mes
     - BarChart: Propiedades por tipo
     - AreaChart: Ingresos por mes
     - PieChart: Contratos por etapa
   - ✅ Widgets interactivos con glassmorphism
   - ✅ Auto-refresh cada 30 segundos
   - ✅ Build exitoso y desplegado
6. ✅ Sistema de Pricing/Suscripciones (v4.0 - Parcial)
   - ✅ Tabla `plans` creada con 3 planes (Starter $29, Professional $79, Enterprise $199)
   - ✅ Página `/pricing` con diseño glassmorphism
   - ✅ Integración con Supabase para cargar planes
   - ✅ Detección de suscripción activa del usuario
   - ✅ UI responsive con badges "Más Popular"
   - ✅ Navegación integrada (icono CreditCard en sidebar)
   - ⏳ PENDIENTE: API keys de Stripe para completar integración
   - ⏳ PENDIENTE: Edge Functions (create-subscription, stripe-webhook)
   - ⏳ PENDIENTE: Configurar productos y webhooks en Stripe
7. ⏳ Integraciones pendientes:
   - ⏳ Stripe Edge Functions (requiere keys)
   - ⏳ Twilio (WhatsApp + SMS)
   - ⏳ SendGrid (emails automatizados)
   - ⏳ Multi-tenant branding

### Credenciales de Prueba
- Email: uxvfrphe@minimax.com
- Password: WeIexKinVz
- Rol: Admin

### URLs
- **Aplicación v1:** https://dzm8jco06kpu.space.minimax.io
- **Aplicación v2 (CRUD completo):** https://mqimilqd36k3.space.minimax.io
- **Aplicación v3 (Dashboard Analítico):** https://ilv5k5j8zsrh.space.minimax.io
- **Aplicación v4 (Sistema Pricing):** https://42yfieqb8qlr.space.minimax.io
- **Edge Functions:**
  - matching-score: https://pilctekukrluxbtndnwf.supabase.co/functions/v1/matching-score
  - assign-lead: https://pilctekukrluxbtndnwf.supabase.co/functions/v1/assign-lead
