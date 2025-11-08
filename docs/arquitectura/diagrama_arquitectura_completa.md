# Arquitectura técnica integral del CRM SaaS de MoOn (white‑label, multi‑tenant) con React/Vite/TS/Tailwind/Shadcn, Supabase, Coolify y integraciones

## 1. Contexto y objetivos del CRM SaaS de MoOn

MoOn persigue habilitar un CRM SaaS white‑label, multi‑tenant y orientado a PropTech/coliving que integre el ciclo completo del residente y de la operación: captación y precalificación, verificación y screening, reservas y contratos, pagos recurrentes y depósitos, comunicaciones transaccionales y de marketing, y operación de campo (limpieza y mantenimiento). El diseño propuesto busca equilibrio entre velocidad de ejecución, seguridad por defecto y un costo total de propiedad controlado.

El mercado PropTech 2024–2025 privilegia eficiencia, disciplina financiera y escalabilidad. La inversión en IA/automatización y datos se consolidó como vector clave de productividad y diferenciación, en paralelo a la profesionalización de operadores de coliving y a un contexto de capital más exigente en etapas tempranas[^1]. Esta realidad se traduce en requerimientos técnicos concretos: modularidad, observabilidad, automatización y una plataforma de datos que permita analítica y aprendizaje continuo[^10].

Los principios rectores de MoOn son:
- Seguridad por defecto y aislamiento por tenant a nivel de datos, servicios y marca.
- API‑first para integraciones críticas (pagos, identidad, comunicaciones y utilities).
- Observabilidad por tenant y FinOps, con SLOs claros, trazas y métricas desagregadas.
- White‑label profundo: dominios y subdominios, theming de UI, roles y auditoría.
- Escalabilidad elástica con autoscaling y patrones multi‑tenant híbridos.
- Automatización end‑to‑end con webhooks, idempotencia, reintentos y DLQ.

Resultado esperado del MVP:
- Onboarding digital (Plaid Identity), cobros (Stripe/PayPal), mensajería transaccional (WhatsApp/Twilio), reservas y contratos básicos.
- Métricas núcleo: conversión del funnel, aceptación de pagos, tasa de verificación de identidad, latencia p95 de rutas críticas y engagement por canal.

Este informe organiza la narrativa desde los objetivos de negocio, pasa por el cómo técnico (arquitectura, datos, integraciones y despliegue) y llega al so what (escalabilidad, seguridad, roadmap por fases y SLOs).

---

## 2. Requisitos funcionales y no funcionales

Para sostener velocidad y seguridad, el CRM debe cubrir un conjunto funcional mínimo con soporte multi‑tenant y white‑label, y un conjunto de no funcionales que garanticen resiliencia y eficiencia.

Funcionalidades núcleo:
- Captación y lead management.
- Onboarding digital con verificación de identidad (Plaid Identity).
- Reservas, contratos y eSigning (orquestado).
- Pagos recurrentes y depósitos (Stripe/PayPal).
- Comunicación transaccional y marketing (WhatsApp/SMS/email).
- Operación de campo: limpieza y mantenimiento (TIDY).
- Experiencia del residente app (portales y notificaciones).

Capacidades white‑label:
- Dominios/subdominios personalizados; theming visual por tenant; traducción y multi‑idioma.
- RBAC granular por tenant; auditoría y reporting con marca del partner.

No funcionales:
- Rendimiento: latencia p95 objetivo por ruta; throughput dimensionado para picos.
- Seguridad y privacidad: cifrado en tránsito y reposo; SSO/MFA; RBAC; auditoría por tenant; compliance (PCI, AML/KYC, GDPR/CCPA).
- Disponibilidad y recuperación: objetivo RPO/RTO claros; failover probado.
- Observabilidad por tenant: métricas, logs y trazas con etiquetas de tenant_id; FinOps.
- Escalabilidad: autoscaling horizontal; patrones de base de datos y caché por carga.

Criterios de aceptación del MVP:
- Conversión de onboarding comparable o superior a baseline histórica.
- Aceptación de pagos por método principal por encima del objetivo por geografía.
- Latencia p95 de login, listado, creación de reserva y cobro dentro de umbrales acordados.
- Entrega y lectura de mensajes transaccionales con SLA por canal.

Para enmarcar la cobertura multi‑tenant de las capacidades de branding, la siguiente tabla sintetiza el mapa de capacidades white‑label que la plataforma debe exponer a tenants. Se inspira en mejores prácticas de plataformas SaaS con fuerte enfoque white‑label[^18].

Tabla 1. Capacidades white‑label por módulo

| Módulo | Branding visual | Dominios/Subdominios | Theming/UI | Roles/RBAC | SSO/MFA | Auditoría | Reporting con marca |
|---|---|---|---|---|---|---|---|
| Portal del residente | Sí | Sí | Sí | Sí | Sí | Sí | Sí |
| Back‑office de operador | Sí | Sí | Sí | Sí | Sí | Sí | Sí |
| CRM/Leads | Sí | Sí | Sí | Sí | Sí | Sí | Sí |
| Pagos y billing | Parcial (UI embebida) | Sí | Parcial | Sí | Sí | Sí | Sí (extractos) |
| Comunicaciones | Sí | Sí | Sí | Sí | Sí | Sí | Sí (entregabilidad) |
| Integraciones | Parcial | Sí | Parcial | Sí | Sí | Sí | Parcial |

Interpretación: la personalización de marca debe permear toda la experiencia, con especial foco en dominios, theming y reporting. Las capacidades de UI embebida en terceros (p. ej., checkout) se limitan a áreas donde el partner necesite identidad visual propia, preservando controles de seguridad del PSP.

---

## 3. Arquitectura de referencia: visión por capas y multi‑tenant

La arquitectura se organiza en capas para reducir acoplamiento, facilitar la evolución y aislar por tenant:

- Capa de presentación: front web (React + Vite + TypeScript + TailwindCSS + Shadcn) y apps móviles. Renderizado mixto (SSR/SSG opcional) con foco en rendimiento y accesibilidad.
- BFF/API Gateway: capa de orquestación que expone APIs internas y mediación con terceros. Gestiona autenticación, autorización, rate limiting y versionado.
- Dominios de negocio: servicios de leads, onboarding/identidad, reservas/contratos, pagos/billing, comunicaciones y operaciones de campo. Diseñados como módulos con contratos claros.
- Integraciones: adaptadores para PSPs (Stripe/PayPal/VoPay/Adyen), identidad (Plaid), WhatsApp (Twilio), utilities (UtilityAPI/Green Button) y servicios de campo (TIDY).
- Datos y storage: Postgres gestionado (Supabase) con RLS; Storage para documentos y media; cachés y colas para resiliencia y rendimiento.
- Identidad y seguridad: Supabase Auth, SSO empresarial opcional, MFA, RBAC y auditoría.

Estrategia multi‑tenant híbrida:
- Shared DB/shared schema para la mayoría de tenants pequeños y medianos con bajo riesgo de personalización.
- Shared DB/separate schema para tenants con requisitos diferenciados (p. ej., modelos de datos propios o mayores garantías de aislamiento lógico).
- Separate DB para tenants de alto riesgo o con acuerdos especiales (compliance, SLAs extendidos).
- Movimiento entre niveles (lift & shift) conforme crezcan en tamaño, criticidad o regulación.

Esta aproximación está alineada con patrones recomendados para SaaS multi‑tenant, combinando eficiencia y aislamiento gradual[^13][^15].

Para facilitar la decisión de tenancy por tenant, el siguiente cuadro resume los trade‑offs.

Tabla 2. Patrones de tenancy y uso recomendado

| Patrón | Aislamiento | Seguridad | Escalabilidad | Personalización | Coste | Complejidad | Cuándo usar |
|---|---|---|---|---|---|---|---|
| Shared DB / Shared Schema | Bajo (lógico) | Baja (app‑level) | Alta | Baja | Bajo | Baja | Muchos tenants homogéneos; foco en velocidad y coste[^17] |
| Shared DB / Separate Schema | Medio | Media | Media | Media | Medio | Media | Diversidad moderada; necesidades de aislamiento superior[^17] |
| Separate DB | Alto | Alta | Baja | Alta | Alto | Alta | Pocos tenants con requisitos estrictos[^13] |
| Híbrido (escalera) | Medio‑Alto | Medio‑Alto | Media | Medio‑Alto | Medio‑Alto | Medio‑Alto | Equilibrio coste/aislamiento a escala[^15] |

Flujos de datos y eventos:
- Los eventos de negocio (p. ej., verificación completa, pago confirmado, booking aceptado) se publican en un bus interno que alimenta el BFF y las integraciones. Webhooks entrantes actualizan estados y disparan notificaciones idempotentes.
- La autorización por API sigue principios de “least privilege” y “deny by default”, con políticas explícitas por recurso, acción y contexto (tenant, usuario, rol)[^16].
- Se establecen rutas de fallback (p. ej., SMS ante fallo de WhatsApp), reintentos exponenciales y DLQ para procesamiento diferido y auditoría de errores[^23].

### 3.1 Patrón multi‑tenant y criterios de selección

Criterios de selección por tenant:
- Tamaño y carga: número de usuarios, transacciones y datos por tenant.
- Requisitos de compliance: residencia de datos, auditorías y SLAs acordados.
- Personalización de datos/esquema: necesidades de extensibilidad y modificaciones.
- Coste y SLOs: sensibilidad al rendimiento, disponibilidad y latencia.

Estrategias de particionamiento:
- Horizontal por tenant_id para distribución lineal y movilidad entre shards lógicos.
- Vertical (split de columnas/tablas) para aislar datos “calientes” y optimizar I/O.
- Híbrida cuando existan variancias significativas y la mezcla de tenants exija balance dinámico.

La autorización en APIs multi‑tenant debe mantener el aislamiento explícito y controles que eviten escalamiento de privilegios, con auditoría por tenant y política de mínimo privilegio[^16][^17].

### 3.2 Componentes de integración y orquestación

Mapa de adaptadores:
- Pagos: Stripe (principal), PayPal, VoPay (A2A/reconciliación), Adyen (alternativa por geografía/método).
- Identidad: Plaid Identity (documentos + liveness).
- Comunicaciones: WhatsApp vía Twilio (plantillas, MPS, ventana de 24h).
- Utilities: UtilityAPI (agregación), Green Button (estándar ESPI).
- Campo: TIDY (bookings y webhooks de estado).

Gestión de webhooks:
- Registro y validación de firmas; idempotencia en el tratamiento de eventos; reintentos con backoff; DLQ para eventos problemáticos.
- Versionado de APIs de integraciones con ventanas de deprecación y retrocompatibilidad.

La mensajería de WhatsApp a través de Twilio introduce restricciones que deben incorporarse al diseño de plantillas, consentimientos y ventanas de servicio[^20][^21][^22][^23].

---

## 4. Frontend: React + Vite + TypeScript + TailwindCSS + Shadcn

Arquitectura y rendimiento:
- Vite con HMR rápido y build optimizado; TypeScript para seguridad de tipos y escalabilidad del equipo.
- TailwindCSS para diseño utility‑first con tokens de diseño por tenant; Shadcn para componentes accesibles y consistentes.
- SSR/SSG opcional para rutas públicas; code splitting y lazy loading de módulos; priorización de recursos.

White‑label en frontend:
- Temas por tenant (colores, tipografías, logos), dominios/subdominios, micro‑copy y multi‑idioma. El theming se parametriza desde el backend (flags/config) y se aplica en compile/runtime.
- Internationalization (i18n) con soporte de formatos locales y validaciones por región.

Accesibilidad y SEO:
- WCAG 2.1 AA como baseline; atributos ARIA; contraste y foco visible. SEO técnico con meta por tenant, sitemaps por dominio y OpenGraph.

### 4.1 Estructura de carpetas y módulos

- apps/web: aplicación principal; domains (leads, onboarding, reservas, pagos, comunicaciones, operaciones).
- packages/ui: componentes Shadcn; design tokens; utilidades de accesibilidad.
- packages/state: store (si aplica) y contratos de datos con tipos compartidos.
- packages/feature-flags: toggles por tenant para graduales releases y pruebas A/B.

El frontend consume un BFF que expone contratos estables por dominio y versionado, permitiendo a cada tenant evolución sin romper compatibilidad.

---

## 5. Backend en Supabase: Auth, Database, Storage, Edge Functions y RLS

Supabase constituye la columna vertebral de datos, identidad y servicios gestionados:

- Auth: Supabase Auth como proveedor base; soporte SSO/MFA para tenants enterprise. Tokens con claims de tenant_id y roles; sesiones por tenant.
- Database: Postgres con Row Level Security (RLS). Esquemas por tenant (shared/separate) y políticas RLS por tenant_id, rol y contexto.
- Storage: documentos (contratos, comprobantes), media (imagenes) con buckets por tenant y reglas de acceso.
- Edge Functions: webhooks de PSPs e integraciones (Plaid, Twilio, UtilityAPI, TIDY), enriquecimiento de eventos y validaciones.
- Realtime: notificaciones y cambios de estado (p. ej., estatus de reserva, pago y verificación).

La siguiente matriz resume el mapeo de capacidades de Supabase por dominio y su vínculo con RLS y auditoría.

Tabla 3. Mapa de servicios de Supabase por dominio

| Dominio | Auth | Database (RLS) | Storage | Edge Functions | Realtime |
|---|---|---|---|---|---|
| Leads/CRM | Sí (roles) | Sí (tenant_id, RLS) | Parcial (adjuntos) | Parcial (enriquecimiento) | Sí (cambios de estado) |
| Onboarding/Identidad | Sí | Sí (datos de verificación) | Sí (ID docs cifrados) | Sí (webhooks Plaid) | Sí (estado verificación) |
| Reservas/Contratos | Sí | Sí | Sí (contratos, evidencias) | Sí (eSigning/validaciones) | Sí |
| Pagos/Billing | Sí | Sí (ledger, invoices) | Parcial (comprobantes) | Sí (webhooks PSPs) | Sí (estado de cobro) |
| Comunicaciones | Sí | Sí (preferences, logs) | No | Sí (webhooks Twilio) | Sí (entrega/lectura) |
| Operaciones de campo | Sí | Sí | Parcial (fotos) | Sí (webhooks TIDY) | Sí (estado de orden) |

### 5.1 Modelo de datos multi‑tenant

Esquemas:
- tenants, users, roles, permissions; contracts, invoices, messages, bookings.
- Identificadores: tenant_id en todas las tablas; índices por tenant_id + clave de acceso frecuente.
- Soft delete y auditoría: created_by, updated_by, deleted_at, version.

Migraciones:
- Versionado de migraciones; compatibilidad retroactiva; estrategias de “expand and contract” para cambios de esquema sin downtime.

### 5.2 Edge Functions y flujos de eventos

- Webhooks PSP: Stripe/PayPal/VoPay/Adyen para estados de pagos, refunds y disputas.
- Webhooks identidad: Plaid (verificación, ingresos).
- WhatsApp: Twilio para entrega/lectura y respuestas entrantes.
- UtilityAPI/Green Button: ingestión de facturas y datos de consumo.
- TIDY: bookings y cambios de estado (programado, aceptado, completado).

Idempotencia y reintentos:
- Claves de idempotencia por evento externo; reintentos exponenciales; DLQ para eventos fallidos o con payload inválido; alertas operativas y dashboards por tenant.

Patrones de resiliencia y autorización multi‑tenant en el borde de la plataforma se aplican siguiendo guías prescriptivas[^16][^23].

---

## 6. Integraciones críticas

Pagos:
- Stripe como PSP principal (métodos locales, prevención de fraude, Connect para monetización y reparto); PayPal como alternativa de checkout; VoPay para A2A, verificación y reconciliación orientada a property management; Adyen como alternativa global por métodos locales y omnicanal[^13][^14][^15][^16][^17][^18][^19].

Identidad:
- Plaid Identity (documentos + liveness), Income/Balance para verificación de ingresos y capacidad de pago; reducción de procesos manuales y mejora de conversión en screening[^10][^11][^12].

Comunicaciones:
- WhatsApp vía Twilio: plantillas aprobadas, ventana de 24 horas y límites de MPS; gobernanza de opt‑in y auditoría[^20][^21][^22][^23].

Utilities:
- UtilityAPI como agregador; Green Button (ESPI/XML) como estándar de intercambio de datos de consumo (electricidad, gas y agua)[^1][^2][^3][^4][^5][^6].

Operaciones de campo:
- TIDY para reservas de limpieza/mantenimiento, webhooks de estado y modelo “pay‑as‑you‑go” con profesionales de su red[^26][^27][^28].

Para comparar PSPs de forma práctica, la siguiente tabla sintetiza capacidades, alcance y casos de uso.

Tabla 4. Comparativa de PSPs

| Proveedor | Capacidades | Métodos/Alcance | Modelos de precios (referencia) | Casos PropTech | Compliance |
|---|---|---|---|---|---|
| Stripe | Payments, Checkout/Elements, Connect, Billing, Radar | >135 monedas; métodos locales | Comercial (ver docs) | Cobros alquiler/depósitos; marketplace; payouts | PCI DSS, SCA/PSD2 |
| PayPal | REST (Orders, Payouts, Subscriptions), Webhooks | Global; tarjetas y wallet | Comercial | Alternativa de checkout; payouts; suscripciones | Seguridad OAuth2 |
| VoPay | Verify (micro‑transacción), eLinx, reconciliación | A2A; Norteamérica | Comercial | Cobros A2A, onboarding bancario, conciliación | Segregación de fondos |
| Adyen | API Explorer, métodos globales, pay‑by‑link | Múltiples métodos/regiones | Comercial | Métodos locales; links de pago | Compliance integral |

Tabla 5. WhatsApp vía Twilio: parámetros operativos

| Parámetro | Valor/Condición |
|---|---|
| Tipos de mensajes | Plantillas aprobadas (autenticación, utilidad, marketing) y mensajes dentro de ventana de 24h |
| Ventana de servicio | 24 horas tras último mensaje entrante del cliente |
| Límites de rendimiento | 80 MPS salientes por defecto; ampliable bajo aprobación |
| Precios | Por conversación; Twilio por mensaje + tarifa Meta por plantilla (varía por país/categoría) |
| Integración | Webhooks para envío/recepción; registro de perfil y aprobación de plantillas |

Tabla 6. Utilidades y normalización de datos

| Elemento | UtilityAPI | Green Button |
|---|---|---|
| Naturaleza | Plataforma/API con agregación | Estándar de datos (ESPI/XML) y modos DMD/CMD |
| Descarga/Normalización | Automatizada desde múltiples utilities | Depende de implementación por utility/tercero |
| Datos soportados | Facturas, uso, interval data, contabilidad | Consumo de electricidad, gas y agua (ESPI) |
| Casos de uso | Gestión energética, reembolsos, evaluación | Transparencia y análisis por terceros |

Tabla 7. TIDY: capacidades y endpoints clave

| Aspecto | Detalle |
|---|---|
| Autenticación | Bearer token |
| Endpoints | POST /api/v1/bookings (reservas) |
| Webhooks | Programado, aceptado, completado |
| Modelo de precios | API gratis; red TIDY “pay‑as‑you‑go” |
| Integraciones | >100 PMS |

### 6.1 Pagos y monetización (Stripe/PayPal/VoPay/Adyen)

Estrategia multi‑PSP:
- PSP principal (Stripe) para consistencia de datos, prevención de fraude y facturación.
- Alternativas por preferencia de usuario (PayPal), región/método (VoPay/Adyen) o requisitos específicos (ACH/A2A).

Marketplace y reparto:
- Stripe Connect para escenarios de plataforma que monetiza pagos y repartir ingresos entre cuentas; KYC/AML y conciliación integrados[^3][^13][^14].

Tarificación y compliance:
- Modelos de fees/settlement negociados por geografía; prevención de fraude y chargebacks; reportes por tenant para transparencia y FinOps[^13][^14][^17][^18][^19].

---

## 7. Arquitectura multi‑tenant white‑label

Personalización de marca:
- Dominios/subdominios personalizados; theming; traducción; reporting con marca del partner. Capacidad de exponer un “producto” bajo la marca del partner, no sólo una capa de color[^18].

Billing por tenant:
- Modelos de suscripción, uso y transacción; rating, charging y conciliación en tiempo real; ledger por tenant; dunning y retry; reporting financiero por tenant con claves de coste[^21][^22].

Tabla 8. Matriz de billing por tenant

| Componente | Funciones | Consideraciones |
|---|---|---|
| Rating engine | Cálculo por uso/tiers/descuentos | Versionado de tarifas; reglas por tenant |
| Charging | Cargos, impuestos, monedas | Prorrateos; créditos; promociones |
| Ledger/Conciliación | Registro por tenant | Trazabilidad; auditoría; disputas |
| Invoicing | Generación y envío | Multi‑idioma/moneda; compliance fiscal |
| Dunning & Retry | Fallos de cobro | Políticas por tier; comunicación automatizada |
| Reporting & FinOps | KPIs y coste unitario | Observabilidad por tenant; optimización |

### 7.1 Dominios, theming y experiencia de marca

- DNS/CDN: subdominios por tenant; certificados gestionados; caching controlado por tenant.
- Temas: paleta de colores, tipografías, componentes; archivos estáticos por tenant (logos).
- Reporting con marca: dashboards, extractos y facturas con identidad visual del partner.

Estas capacidades están alineadas con requisitos de plataformas white‑label maduras[^18].

---

## 8. Flujos de datos end‑to‑end

Los flujos de datos orquestan verificación, cobros y operación con eventos y webhooks. La idempotencia y el tratamiento de fallos son fundamentales para integridad y experiencia.

Tabla 9. Mapa de flujos y estados

| Inicio | Evento | Proveedor/API | Acción | Estado |
|---|---|---|---|---|
| Solicitud | Inicio verificación | Plaid Identity | Verificar documentos + liveness | Identidad verificada / en revisión |
| Aprobación inicial | Evaluar capacidad | Plaid Income/Balance | Analizar ingresos/flujo de caja | Aprobado / rechazado / manual |
| Aprobación final | Cobrar depósito | Stripe/PayPal/VoPay | Crear orden/pago y confirmar | Depósito pagado / fallido |
| Mudanza | Reservar limpieza | TIDY | POST booking + webhooks | Programado / aceptado / completado |
| Post‑mudanza | Comunicar estado | WhatsApp/Twilio | Enviar plantilla/respuesta | Entregado / leído / fallback SMS |
| Operación | Sincronizar utilities | UtilityAPI/Green Button | Descargar factura/uso | Datos disponibles / error parseo |

Estos flujos incorporan controles de idempotencia en PSPs y rutas de reintento y fallback (SMS/email) ante indisponibilidad, conforme mejores prácticas de escalabilidad y resiliencia[^23].

---

## 9. Seguridad y cumplimiento (PCI, AML/KYC, GDPR/CCPA)

La seguridad y el cumplimiento se integran en todas las capas:

- Pagos: tokenización, cifrado, prevención de fraude, cumplimiento PCI DSS y SCA/PSD2; herramientas fiscales y reportes por tenant[^13].
- Identidad/AML/KYC: verificación de documentos y liveness; retención mínima; auditorías y métricas de conversión[^10][^12].
- Privacidad: GDPR/CCPA; residencia y transferencia de datos; borrado y minimización.
- Comunicación: opt‑in explícito para WhatsApp; ventanas de servicio; auditoría de plantillas y consentimientos[^21].
- Antecedentes: fairness, explicabilidad y proceso de disputa; riesgos de sesgo y necesidad de transparencia[^24][^25].

Tabla 10. Matriz de cumplimiento

| Categoría | Norma/Regulación | Controles |
|---|---|---|
| Pagos | PCI DSS, PSD2/SCA, fiscalidad | Tokenización, cifrado, fraude, reportes |
| Identidad | AML/KYC, privacidad | Liveness, validación de documentos, minimización |
| Comunicación | Opt‑in WhatsApp, privacidad | Consentimiento, plantillas aprobadas, auditoría |
| Screening | Fair housing, transparencia | Políticas de fairness, dispute/corrección, explicabilidad |

---

## 10. Deployment en Coolify: CI/CD, autoscaling y observabilidad

Arquitectura de despliegue:
- Containerización (Docker) y orquestación con autoscaling horizontal/vertical; patrones de blue/green y canary por tenant/servicio.
- Entornos: dev, staging, producción por tenant; políticas de seguridad y secretos por entorno.

CI/CD:
- Pipelines con pruebas unitarias, integración y seguridad (SAST/DAST); artifact management; despliegues progresivos con validaciones; rollback automático ante SLO breach.

Observabilidad por tenant:
- Métricas, logs y trazas etiquetadas por tenant_id; alarmas por SLO; trazabilidad de eventos críticos. La disciplina de observabilidad y resiliencia está alineada con referencias técnicas de plataformas escalables[^23].

SRE y error budgets:
- SLOs por dominio (autenticación, verificación, reservas, cobros, mensajería); presupuestos de error por tenant y servicio; post‑mortems sin culpa con acciones correctivas.

Para medir salud operativa y escalabilidad, el catálogo siguiente resume KPIs y umbrales.

Tabla 11. KPIs de escalabilidad y fiabilidad

| KPI | Descripción | Umbral objetivo |
|---|---|---|
| Latencia p95 | Rutas críticas (login, listado, reserva, cobro) | Definido por dominio (SLOs) |
| Error rate | % errores por ruta/tenant | Bajo umbral acordado |
| Throughput | Requests/segundo por servicio | Dimensionado a picos |
| Queue depth | Profundidad de colas | Controlado para evitar backlog |
| MTTR | Tiempo medio de recuperación | Dentro del presupuesto de error |

---

## 11. Estrategia de escalabilidad y resiliencia

Capa de aplicación:
- Microservicios por dominio; cachés (p. ej., sesión/feature flags); CDN para assets; backpressure y colas para suavizar picos.

Base de datos:
- Sharding por tenant_id; partición; replicación; failover probado; pooling de conexiones.

Integraciones:
- Idempotencia en PSPs; reintentos con backoff; DLQ; fallback multi‑canal (SMS/email).

Patrones multi‑tenant:
- Escalera de aislamiento y movilidad de tenants entre shared y dedicated según crecimiento, compliance o criticidad.

Estas prácticas están alineadas con retos y soluciones de escalado en SaaS multi‑tenant[^23][^15].

Tabla 12. Matriz de retos vs soluciones

| Reto | Impacto | Solución | Métricas |
|---|---|---|---|
| Cuellos de botella | Latencia/abandono | Microservicios, cachés, CDN, autoscaling | Latencia p95/p99; throughput |
| Picos de carga | Degradación | Autoscaling, colas, backpressure | Utilización; queue depth |
| Crecimiento BD | Downtime | Sharding, partición, replicación, failover | TPS; lag; MTTR |
| Seguridad/compliance | Brechas | Cifrado, SSO/MFA, RBAC, auditoría | Incidentes; auditorías |
| Integración | Inconsistencias | API gateway, idempotencia, retries, DLQ | Tasa de fallos; latencia |
| Observabilidad | Opacidad | Tracing/metrics/logs por tenant; FinOps | Coste/tenant; SLOs |

---

## 12. Observabilidad por tenant, auditoría y FinOps

Instrumentación y trazabilidad:
- Trazas distribuidas con span por tenant_id; logs estructurados y métricas etiquetadas por tenant.
- Correlación de eventos de negocio (verificación, cobro, booking) con eventos técnicos (latencia, errores).

KPIs por tenant:
- Ocupación (si aplica), ARR, churn, engagement (mensajería, uso de módulos), coste unitario por patrón multi‑tenant (shared vs dedicated).
- Tableros de adopción y salud operativa por tenant.

FinOps:
- Atribución de costes por tenant; alertas de gasto; optimización coste‑rendimiento; decisiones de movilidad entre niveles de tenancy.

Tabla 13. Métricas por tenant (definiciones y fuentes)

| Métrica | Definición | Fuente de datos |
|---|---|---|
| ARR | Ingresos recurrentes anuales por tenant | Billing/ledger |
| Churn | % clientes perdidos en periodo | CRM/billing |
| Coste unitario | Coste infra/cliente por patrón | Observabilidad/FinOps |
| Engagement | Uso de módulos y mensajes | Logs/analytics |
| SLOs | Objetivos de servicio por dominio | Observabilidad |

Tabla 14. Atributos de trazabilidad por tenant

| Atributo | Descripción |
|---|---|
| tenant_id | Identificador de tenant |
| user_id | Identificador de usuario |
| request_id | Identificador de solicitud |
| trace_id | Identificador de traza |
| span_id | Identificador de span |
| feature_flag | Flag activo por tenant |
| cost_bucket | Bucket de coste asociado |

---

## 13. Roadmap por fases (80/20) y entregables

Fase 0 (Estrategia y diseño):
- Selección de segmentos target; definición de propuestas de valor y programa de partners.

Fase 1 (Fundaciones técnicas):
- Patrón multi‑tenant (híbrido inicial); identidad por tenant; dominios/CDN; cimientos de observabilidad.

Fase 2 (Branding & Billing):
- Theming, SSO/MFA, auditoría; rating/charging y ledger por tenant; reporting financiero.

Fase 3 (Go‑to‑Market):
- Listados en marketplaces relevantes; revenue share y reglas de atribución; co‑venta con partners.

Fase 4 (Monetización avanzada):
- Usage‑based; Stripe Connect para plataformas; promociones y bundles.

Fase 5 (Escalado operativo):
- Observabilidad por tenant; FinOps; SRE con SLOs y post‑mortems.

Recomendación 80/20:
- Priorizar stack mínimo viable de branding, billing y SDKs de integraciones de alto impacto (Plaid Identity, Stripe/PayPal, Twilio WhatsApp). Listar en un marketplace clave (cuando corresponda) con reglas de atribución claras.

Plan por fases:

Tabla 15. Plan de ejecución por fases

| Fase | Entregables | Métricas clave | Riesgos | Mitigaciones |
|---|---|---|---|---|
| 0 | Segmentos, propuesta, partners | TAM/SAM/SOM | Falta de fit | Pilotos rápidos |
| 1 | Tenancy híbrido, identidad, DNS/CDN, observabilidad | Latencia p95, MTTR | Aislamiento insuficiente | Revisiones de seguridad y pruebas de estrés |
| 2 | Theming, SSO/MFA, auditoría; rating/charging | NPS partner, adopción billing | Fricción de onboarding | Guías y soporte |
| 3 | Marketplace listing; revenue share; co‑venta | Conversión listing→instalación→pago | Atribución errónea | Formularios y SLAs claros |
| 4 | Usage‑based; Connect; promociones | ARPU, margen, churn | Volatilidad | Pricing híbrido y bundling |
| 5 | Observabilidad por tenant; FinOps; SRE | SLOs por tenant; coste unitario | Degradación en picos | Autoscaling y pruebas de carga |

Este enfoque se alinea con guías y mejores prácticas de multi‑tenant SaaS y monetización en ecosistemas[^15][^22].

---

## 14. Apéndices técnicos

Glosario:
- DMD/CMD (Green Button): modos de descarga/conexión autorizada de datos de consumo.
- ESPI (NAESB): esquema de recursos energéticos estandarizados.
- MPS: mensajes por segundo en WhatsApp.
- SCA: autenticación reforzada (PSD2).
- CRA: agencias de reporte de consumidores.

Plantillas de alta e integración:
- Stripe: alta de cuenta y productos (Payments, Connect, Billing); pruebas en sandbox[^14].
- PayPal: registro de app y tokens; sandbox para Orders/Payouts/Subscriptions[^15].
- VoPay: claves API y sandbox[^17][^18].
- Twilio WhatsApp: registro de perfil, plantillas y webhook[^22][^23].
- TIDY: Bearer token y endpoints de bookings; webhooks de eventos[^26][^27].

Checklist de compliance:

Tabla 16. Checklist de compliance

| Área | Ítem | Estado |
|---|---|---|
| Pagos | PCI DSS, tokenización, fraude, SCA |  |
| Identidad | KYC/AML, liveness, minimización |  |
| Privacidad | GDPR/CCPA, retención, borrado |  |
| Comunicación | Opt‑in WhatsApp, auditoría |  |
| Screening | Fair housing, dispute/corrección, explicabilidad |  |

---

## Information gaps y siguientes pasos

Para cerrar brechas y optimizar ejecución, se recomienda:
- Confirmar cobertura y pricing por utility/Estado; pilotos regionales con mapeos ESPI.
- Obtener pricing y SLAs de seguros embebidos; definir take‑rate objetivo.
- Solicitar métricas de precisión de identidad y auditorías; evaluar sesgos y fallback manual.
- Consolidar rate cards de WhatsApp por país/categoría; modelar costes por volumen y ventana.
- Negociar fees/settlement con PSPs; definir estrategia multi‑PSP por geografía/método.
- Explorar APIs para servicios de jardinería/paisajismo; priorizar según presencia regional.
- Mapear regulación local de screening y fairness; diseñar políticas y scorecards.

La ejecución de pilotos controlados y diligence contractual cerrará estas brechas y afinará el business case por categoría.

---

## Referencias

[^1]: CRETI. 2024 Proptech Venture Capital Report — CRETI. https://creti.org/2024-proptech-venture-capital-report  
[^3]: UtilityAPI Docs — Green Button. https://utilityapi.com/docs/greenbutton  
[^4]: UtilityAPI — Company. https://utilityapi.com/company  
[^5]: UtilityAPI — Integrated Energy Data Resource (IEDR). https://utilityapi.com/docs/utilities/iedr  
[^6]: Green Button Initiative — The standardized way to get your energy usage data. https://www.greenbuttondata.org/  
[^10]: Ascendix Tech. Top 12 Proptech Trends to Follow in 2025. https://ascendixtech.com/proptech-trends/  
[^12]: Plaid Identity Verification — Product. https://plaid.com/products/identity-verification/  
[^13]: Stripe — Global payment APIs explained. https://stripe.com/resources/more/global-payment-apis-explained-how-they-work-and-how-to-use-them  
[^14]: Stripe Documentation. https://docs.stripe.com  
[^15]: PayPal REST API — Developer. https://developer.paypal.com/api/rest/  
[^16]: VoPay Docs — Getting started. https://docs.vopay.com/docs/getting-started  
[^17]: VoPay — API Sandbox. https://vopay.com/api-sandbox/  
[^18]: Adyen API Explorer. https://docs.adyen.com/api-explorer/  
[^19]: VoPay Blog — Property management solutions: moving rental payments into the future. https://blog.vopay.com/property-management-solutions-moving-rental-payments-into-the-future/  
[^20]: Twilio — WhatsApp Business API channel. https://www.twilio.com/en-us/messaging/channels/whatsapp  
[^21]: Twilio — WhatsApp API overview. https://www.twilio.com/docs/whatsapp/api  
[^22]: Twilio WhatsApp Pricing. https://www.twilio.com/en-us/whatsapp/pricing  
[^23]: WhatsApp Rate Cards — Meta. https://developers.facebook.com/docs/whatsapp/pricing#rate-cards  
[^24]: CFPB — Tenant Background Checks Market (2022). https://files.consumerfinance.gov/f/documents/cfpb_tenant-background-checks-market_report_2022-11.pdf  
[^25]: Bloomberg — AI-Powered Tenant Screening and Fair Housing concerns. https://www.bloomberg.com/news/features/2024-09-11/ai-powered-tenant-screening-tech-worries-fair-housing-advocates  
[^26]: TIDY — Free Cleaning & Home Service API. https://go.tidy.com/developers  
[^27]: TIDY — API Introduction. https://help.tidy.com/api-introduction  
[^28]: ASD Team — API integration for Property Management Systems. https://asd.team/blog/api-integration-property-management-system/