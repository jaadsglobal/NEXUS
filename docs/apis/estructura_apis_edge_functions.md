# Blueprint integral de APIs y Edge Functions para Supabase (PropTech + Matching IA)

## 1. Visión general y alcance

Este blueprint define una arquitectura API-first para una plataforma PropTech con coliving, desplegada sobre Supabase y organizada en capas claras de exposición, orquestación y datos. El objetivo es alinear las necesidades funcionales de un operador inmobiliario —attract y selección de prospectos, onboarding, contratos, cobros, comunicaciones y operación de campo— con capacidades técnicas que permitan escalar con seguridad, cumplimiento y observabilidad. La propuesta integra APIs de terceros para pagos, comunicaciones, identidad, utilities, seguros embebidos y servicios de campo, y las encapsula tras edge functions que actúan como fachada segura, con control de autenticación y autorización, límites de uso y trazabilidad end-to-end.

El alcance cubre:
- Edge functions para orquestación de matching, pagos, notificaciones y analítica.
- REST API estándar para CRUD sobre recursos críticos, con versiones y encabezados de compatibilidad.
- GraphQL para dashboards ejecutivos y operativos con datos agregados y tiempos reales.
- Webhooks internos y externos para procesar eventos de PSP, mensajería, verificación de identidad, servicios de campo y utilidades.
- Autenticación y autorización con Supabase Auth, políticas de Row Level Security (RLS) y control de roles.
- Límites de uso, seguridad, manejo de errores y versionado de APIs con políticas de deprecación.

La plataforma debe operar con KPIs claros y un marco de cumplimiento transversal (PCI DSS para pagos, GDPR/CCPA para privacidad, AML/KYC en identidad, opt-in/consentimiento en mensajería). El enfoque API-first está alineado con la naturaleza de las capacidades de pago modernas y su integración en journeys inmobiliarios, asegurando interoperabilidad, escalabilidad y control operativo[^13]. Supabase proporciona autenticación nativa, RLS y edge functions, permitiendo una separación limpia entre la identidad del cliente (generalmente anon) y la identidad de servicio en la base de datos (service_role), con políticas que deben permitir ambos roles para evitar errores de seguridad a nivel de fila[^24].

Información crítica aún pendiente (gaps) se reconoce explícitamente:
- Esquema detallado de la base de datos (tablas, índices y RLS por recurso).
- Mapa definitivo de proveedores y regiones para utilities, con tarifas y cobertura.
- Precio detallado y SLAs de seguros embebidos, y métricas de precisión de verificación biométrica.
- Tarjetas de tarifa por país/categoría de WhatsApp y comparativas de fees/settlement por PSP.
- Disponibilidad de APIs para jardinería/paisajismo y condiciones contractuales en background checks por jurisdicción.

Estas lagunas se abordarán mediante pilotos, diligence de proveedores y políticas de versionado que permitan evoluciones sin romper compatibilidades.

## 2. Principios de diseño y requisitos no funcionales

La arquitectura se rige por cuatro principios rectores: seguridad-by-design, performance y escalabilidad, resiliencia operacional y observabilidad end-to-end. Sobre estos cimientos, el diseño equilibra mantenibilidad y time-to-market mediante edge functions para integrar terceros y encapsular lógica compleja, mientras que el CRUD simple se expone vía REST estandarizado. La estrategia de datos se apoya en RLS y segregación de roles para asegurar que cada operación respete el contexto del solicitante.

Seguridad-by-design implica tokenización de datos sensibles (especialmente en pagos), cifrado en tránsito y en reposo, minimización de datos personales (PII) y retención limitada. En mensajería, el opt-in explícito y la gobernanza de plantillas son esenciales. La autenticación reforzada (Strong Customer Authentication, SCA/PSD2) se incorpora como control de cumplimiento cuando aplique[^13][^21].

Para clarificar la cobertura de riesgos, la Tabla 1 sintetiza requisitos no funcionales por categoría. Esta matriz orienta decisiones de diseño, operativas y de terceros.

Tabla 1. Requisitos no funcionales por categoría y controles de mitigación

| Categoría          | Riesgo principal                        | Control técnico/organizativo                          | Observaciones clave |
|--------------------|------------------------------------------|--------------------------------------------------------|---------------------|
| Pagos              | Fraude, PCI DSS, contracargos           | Tokenización, 3DS/SCA, prevención de fraude, reportes | PSP con webhooks de conciliación[^13][^14] |
| Identidad          | KYC/AML, sesgos en verificación         | Liveness, validación de documentos, revisión manual   | Minimizar PII y retención[^10] |
| Comunicación       | Falta de opt-in, ventanas de servicio   | Consentimiento, plantillas aprobadas, auditoría       | WhatsApp con ventana 24h y MPS[^21][^20] |
| Utilities          | Fragmentación y calidad de datos        | Normalización, mapeos regionales, validación ESPI     | Green Button/UtilityAPI[^1][^3][^4] |
| Mantenimiento      | SLA, coordinación con PMS               | Webhooks, estados, conciliación con contabilidad      | Red de profesionales y orquestación[^26][^28] |
| Seguridad          | Exposición de claves y RBAC             | Vault, rotación de secretos, roles mínimos necesarios | Evitar exponer service_role en cliente[^24] |
| Privacidad         | Cumplimiento GDPR/CCPA                  | Políticas de retención, DSAR, minimización            | Gobernanza y auditoría de acceso |

Supabase aporta un modelo de seguridad consistente con Auth, RLS y Storage. En edge functions, se respetan las dos capas de autenticación: el cliente (anon) y la operación interna (service_role). Las políticas RLS deben permitir ambos roles para prevenir fallos de inserción y mantener el contexto del solicitante[^24]. La retención mínima y la segregación de datos se integran desde el diseño, tanto en identidad como en comunicaciones, apoyándose en prácticas de observabilidad y auditoría.

## 3. Arquitectura de APIs sobre Supabase

La arquitectura se organiza en capas:

- Exposición: REST (CRUD y comandos idempotentes), GraphQL (agregados y tiempo real), webhooks (entrantes y salientes).
- Orquestación: edge functions para matching, pagos, notificaciones y analítica; validaciones de entrada; firma y verificación de webhooks; retries exponenciales.
- Datos: PostgreSQL con RLS, Storage para objetos, pipelines ETL/ELT en background para agregados y reporting.

El mapeo de endpoints se alinea con recursos de negocio (perfiles, propiedades, contratos, pagos, bookings). Para cada endpoint se especifica verbo, ruta, payload, respuesta, códigos HTTP, autenticación y límites de uso. Se evita exponer claves sensibles en cliente; las edge functions usan service_role y aplican controles de autorización por rol y ownership.

Tabla 2. Mapa de endpoints REST base por recurso

| Recurso        | Verbo | Ruta                         | Payload (resumen)                                 | Respuesta (resumen)                    | Auth            | Rate limit (ref.) |
|----------------|-------|------------------------------|---------------------------------------------------|----------------------------------------|-----------------|-------------------|
| Profiles       | GET   | /v1/profiles                 | Filtros (user_id, estado)                         | Lista de perfiles                      | Bearer (anon)   | 600 rpm           |
| Profiles       | POST  | /v1/profiles                 | user_id, nombre, contacto                         | Perfil creado                          | Bearer (anon)   | 300 rpm           |
| Properties     | GET   | /v1/properties               | Filtros (ciudad, disponibilidad)                  | Lista de propiedades                   | Bearer (anon)   | 600 rpm           |
| Properties     | POST  | /v1/properties               | dirección, unidades, amenities                    | Propiedad creada                       | Bearer (anon)   | 300 rpm           |
| Leases         | GET   | /v1/leases                   | Filtros (property_id, estado)                     | Lista de contratos                     | Bearer (anon)   | 600 rpm           |
| Leases         | POST  | /v1/leases                   | property_id, tenant_id, términos                  | Contrato creado                        | Bearer (anon)   | 300 rpm           |
| Payments       | GET   | /v1/payments                 | Filtros (lease_id, fecha)                         | Lista de pagos                         | Bearer (anon)   | 600 rpm           |
| Payments       | POST  | /v1/payments                 | amount, currency, lease_id, source                | Payment intent creado                  | Bearer (anon)   | 300 rpm           |
| Bookings       | GET   | /v1/bookings                 | Filtros (property_id, estado)                     | Lista de reservas/servicios            | Bearer (anon)   | 600 rpm           |
| Bookings       | POST  | /v1/bookings                 | service_type, property_id, ventana                | Booking creado                         | Bearer (anon)   | 300 rpm           |

Tabla 3. Matriz de Edge Functions

| Nombre                    | Propósito                                   | Entrada                         | Salida                          | Integraciones externas           | Límites de uso (ref.) |
|--------------------------|----------------------------------------------|----------------------------------|----------------------------------|----------------------------------|-----------------------|
| matching-score           | Score de compatibilidad roommate             | user_id, property_id, survey     | scores, explanations, TTL        | N/A (modelo interno o API rec)   | 300 rpm               |
| payment-intent-create    | Crear intención de pago                      | amount, currency, cartItems      | client_secret, orderId           | Stripe                           | 120 rpm               |
| payment-webhook          | Procesar eventos PSP                         | firma, evento Stripe             | order.status actualizado         | Stripe                           | 600 rpm               |
| notifications-dispatcher | Enviar mensajes transaccionales              | channel, template, variables     | delivery status, message_id      | Twilio WhatsApp                  | 300 rpm               |
| notifications-webhook    | Recibir estados de mensajería                 | firma Twilio                     | delivery analytics actualizado   | Twilio                           | 600 rpm               |
| identity-webhook         | Procesar verificación de identidad           | firma proveedor                  | perfil actualizado (kyc_status)  | Plaid                            | 300 rpm               |
| utility-sync             | Sincronizar consumo/utilities                 | property_id, provider_config     | normalized_usage, invoices       | UtilityAPI / Green Button        | 120 rpm               |
| service-booking-create   | Crear reservas de servicios de campo         | service_type, property_id, slots | booking_id, estado               | TIDY                             | 300 rpm               |
| service-webhook          | Recibir eventos de servicios de campo        | firma TIDY                       | booking.estado actualizado       | TIDY                             | 600 rpm               |
| analytics-aggregator     | Agregar KPIs de negocio                      | query params                     | KPIs dashboard                   | N/A                              | 300 rpm               |

Este diseño utiliza edge functions para proteger claves, aplicar lógica y verificar idempotencia en integraciones de terceros, mientras que REST y GraphQL exponen la superficie de datos y agregados. Las políticas de RLS en Supabase se configuran para permitir operaciones desde edge functions sin romper el contexto del solicitante[^24].

### 3.1 Patrones de integración con terceros

Los adaptadores hacia PSPs, mensajería, identidad, utilities y servicios de campo se encapsulan en edge functions. Se implementa idempotencia con claves idempotentes y deduplicación basada en event_id. Los retries exponenciales con jitter, circuit breakers y colas proporcionan resiliencia. La verificación de firmas y políticas de replay se aplican en todos los webhooks entrantes.

Tabla 4. Endpoints externos por proveedor (resumen)

| Proveedor/API          | Método   | URL base          | Propósito                           | Auth                 | Webhook asociado            |
|------------------------|----------|-------------------|-------------------------------------|----------------------|-----------------------------|
| Stripe Payments        | POST     | /v1/payment_intents | Crear payment intent                | Bearer (secret key)  | Webhook de eventos de pago  |
| Twilio WhatsApp        | POST     | /messages         | Enviar mensajes transaccionales     | Bearer (Twilio)      | Estado de mensajes          |
| Plaid Identity         | Webhook  | /plaid/identity   | Estado de verificación              | Firma (HMAC)         | identity-webhook            |
| UtilityAPI             | REST     | /v2/...           | Datos de consumo/facturación        | Bearer (UtilityAPI)  | N/A                         |
| Green Button (ESPI)    | XML/ESPI | N/A               | Estándar de datos energéticos       | Autorización cliente | N/A                         |
| TIDY                   | POST     | /api/v1/bookings  | Crear reservas de servicios         | Bearer (TIDY token)  | service-webhook             |
| Adyen (Checkout)       | POST     | /payments         | Métodos locales/globales            | API key (Adyen)      | N/A                         |
| PayPal Orders          | POST     | /v2/checkout/orders | Alternativa de checkout             | OAuth2               | Webhooks PayPal             |

La adopción de estas integraciones requiere claves y tokens managed via vault, rotación y auditoría de uso. Para WhatsApp/Twilio, las plantillas deben ser aprobadas y la plataforma debe gestionar consentimientos y ventana de 24 horas[^21][^20]. En utilities, el estándar Green Button aporta interoperabilidad basada en ESPI, y UtilityAPI funciona como agregador con datos normalizados[^3][^4]. TIDY aporta webhooks de eventos de servicios que se sincronizan con PMS[^26].

## 4. Edge Functions por dominio

Las edge functions se diseñan para orquestar procesos críticos, con contratos claros de entrada/salida, manejo de errores, autenticación robusta y trazabilidad. Cada función define políticas de rate limiting, retención mínima de datos y logging estructurado. A continuación, se detallan por dominio.

Tabla 5. Catálogo de Edge Functions (resumen)

| Nombre                   | Descripción                                     | Inputs clave                           | Outputs clave                      | Dependencias             | Seguridad                        |
|-------------------------|--------------------------------------------------|----------------------------------------|------------------------------------|--------------------------|----------------------------------|
| matching-score          | Score roommate en tiempo real                   | user_id, property_id, survey_vector    | top_k_candidates, explanations     | Recsys interno/API       | Auth (anon), service_role DB     |
| payment-intent-create   | Payment intent y registro de pedido             | amount, currency, cartItems            | client_secret, orderId             | Stripe                   | HMAC/idempotency, vault keys     |
| payment-webhook         | Procesar eventos Stripe                          | signature, event                       | order.status, reconciliation       | Stripe                   | Verificación firma, replay window|
| notifications-dispatcher| Enviar mensajes por canal                        | channel, template, variables           | delivery status, message_id        | Twilio WhatsApp          | Opt-in verificado, CORS          |
| notifications-webhook   | Estados de mensajería entrantes                  | signature, status                      | analytics actualizada              | Twilio                   | Verificación firma               |
| identity-webhook        | Verificación de identidad entrante               | signature, result                      | perfil kyc_status actualizado      | Plaid                    | Firma HMAC                       |
| utility-sync            | Normalizar consumo y facturas                    | property_id, provider_config           | normalized_usage, invoices         | UtilityAPI/Green Button  | Vault secrets, rate-limited      |
| service-booking-create  | Reservas de servicios de campo                   | service_type, property_id, slots       | booking_id, estado                 | TIDY                     | HMAC/firma, idempotency          |
| service-webhook         | Eventos entrantes de servicios                   | signature, event                       | booking estado actualizado         | TIDY                     | Verificación firma               |
| analytics-aggregator    | KPIs agregados para dashboards                   | query params                           | KPIs series temporales             | Postgres                 | RBAC por rol                     |

### 4.1 Matching IA (coliving/roommate)

Contrato de entrada: user_id, property_id y el vector derivado del survey de compatibilidad. El pipeline sigue un paradigma retrieval + ranking. En retrieval, se consultan índices textuales y vectoriales para generar candidatos; en ranking, se priorizan según el score de compatibilidad y reglas de negocio (capacidad, diversidad, equidad). La función devuelve top-k candidatos con explicaciones breves (“limpieza”, “horarios”, “ubicación” como factores dominantes).

El tiempo de respuesta objetivo es inferior a 20 ms a nivel de API, con escalabilidad hacia decenas de millones de registros en motores gestionados o componentes propios[^3][^5]. La función integra telemetría de latencia, precisión (por ejemplo, nDCG/Precision@k offline) y errores, con umbrales de alerta. Se registran tanto la entrada agregada (sin PII innecesaria) como los outputs con un TTL de retención conforme a GDPR.

La evaluación del ranking combina métricas técnicas (nDCG, Precision@k) y de negocio (CTR, conversión, tiempo de matching). Las pruebas A/B en línea permiten ajustar pesos y reglas, y el aprendizaje por refuerzo puede adaptarse a outcomes (éxito de convivencia y contratos firmados)[^4][^5].

### 4.2 Pagos

Creación de Payment Intent con Stripe: la edge function valida el carrito, calcula el importe, crea la intención y persiste el pedido en la base de datos. Se aplican encabezados de idempotencia, evitando duplicados en caso de reintentos. Al recibir webhooks de Stripe (p. ej., “payment_intent.succeeded”, “payment_intent.payment_failed”), la función actualiza el estado del pedido, dispara conciliación y registra métricas de aceptación y contracargos.

La seguridad incluye verificación de la firma del webhook, manejo de replay dentro de una ventana corta, cifrado y segregación de datos, y respeto de SCA/PSD2 donde aplique[^13][^14]. Los límites de uso se configuran por ruta y por cliente, y se monitorean tasas de éxito por método de pago.

### 4.3 Notificaciones

La edge function de mensajería orquesta el envío de mensajes transaccionales por canal (WhatsApp como primario, SMS/email como fallback). Antes de enviar, verifica opt-in y preferencias, y aplica plantillas aprobadas para WhatsApp fuera de la ventana de 24 horas; dentro de la ventana, se pueden enviar mensajes de forma libre. La función calcula la tasa de entrega y lectura, y actualiza el estado de comunicación en tiempo real. Se registran límites de MPS (Messages Per Second) y se planifica backoff cuando se alcanza el umbral[^21][^20].

### 4.4 Analítica

La edge function de analítica expone agregados por ventanas de tiempo para KPIs críticos: conversión, ocupación, tiempos de matching y SLA de mensajería. Combina ETL programado y cálculos near-real-time, aplicando paginación en consultas y caché para dashboards. La gobernanza define retención, agregación y anonimización, y controla acceso a métricas por rol.

## 5. REST API: CRUD por recursos críticos

La capa REST sigue un diseño consistente: operaciones estándar (listar, obtener, crear, actualizar, eliminar), paginación, filtrado y ordenación, idempotencia para comandos y encabezados de compatibilidad de versiones. La autorización se gestiona con Supabase Auth y RLS a nivel de fila, permitiendo únicamente operaciones permitidas según el rol y ownership.

Tabla 6. Matriz de recursos vs. operaciones

| Recurso     | Operaciones                         | Filtros            | Códigos HTTP        | Auth             | Límite (ref.) |
|-------------|-------------------------------------|--------------------|---------------------|------------------|---------------|
| profiles    | GET, POST, PUT, DELETE              | user_id, estado    | 200, 201, 400, 403, 404 | Bearer (anon)   | 600 rpm       |
| properties  | GET, POST, PUT, DELETE              | ciudad, disponibilidad | 200, 201, 400, 403, 404 | Bearer (anon)   | 600 rpm       |
| leases      | GET, POST, PUT, DELETE              | property_id, estado | 200, 201, 400, 403, 404 | Bearer (anon)   | 600 rpm       |
| payments    | GET, POST, (PUT para reconcil.)     | lease_id, fecha     | 200, 201, 400, 403, 404 | Bearer (anon)   | 300 rpm       |
| bookings    | GET, POST, PUT, DELETE              | property_id, estado | 200, 201, 400, 403, 404 | Bearer (anon)   | 600 rpm       |

Tabla 7. Plantilla de encabezados estándar

| Encabezado        | Tipo    | Obligatorio | Ejemplo                  | Descripción                                 |
|-------------------|---------|-------------|--------------------------|---------------------------------------------|
| Authorization     | Bearer  | Sí          | Bearer {token}           | Token de autenticación                      |
| Content-Type      | String  | Sí          | application/json         | Formato del payload                         |
| X-Request-Id      | String  | Recomendado | req-123456789            | Trazabilidad de la solicitud                |
| Idempotency-Key   | String  | Condicional | idemp-abc123             | Reintentos idempotentes en comandos         |
| X-Client-Version  | String  | Recomendado | v1.2.3                   | Versionado del cliente                      |

La aplicación de RLS en Supabase sigue el patrón recomendado: permitir operaciones desde edge functions y cliente sin romper seguridad a nivel de fila, con políticas que incluyan tanto el rol anon como service_role[^24]. En casos de eliminación física vs. lógica, se privilegia la标记 de estado (deleted_at) para preservar auditoría y conciliación.

## 6. GraphQL para dashboards

El schema de GraphQL expone queries para métricas agregadas y series temporales, con resolvers que acceden a vistas materialized y caches Redis, favoreciendo tiempos de respuesta bajos y capacidad de suscripción para updates en tiempo real. Las performances se controlan mediante paginación, límites de complejidad, batching de solicitudes y caching por ventana temporal[^25][^23].

Tabla 8. Catálogo de queries del dashboard

| Query                    | Parámetros                            | Retorno                                 | Tiempo real | Control de acceso             |
|-------------------------|----------------------------------------|------------------------------------------|-------------|-------------------------------|
| occupancyRate           | period, property_id                    | tasa de ocupación por periodo            | Sí          | Rol ejecutivo                 |
| conversionFunnel        | period, channel                        | tasa por etapa del funnel                | Sí          | Rol marketing/operaciones     |
| matchingTimes           | period, city                           | distribución de tiempos de matching      | Sí          | Rol operaciones               |
| paymentAcceptance       | period, method                         | aceptación por método y región           | Sí          | Rol finanzas                  |
| messagingSLA            | period, template                       | entrega/lectura por plantilla            | Sí          | Rol comunicaciones            |
| maintenanceSLA          | period, provider                       | SLA de servicios por proveedor           | Sí          | Rol operaciones               |

La compatibilidad con clientes se mantiene mediante versionado de schema, deprecación progresiva y límites de complejidad por rol. Se recomienda instrumentar telemetría de latencia por resolver y alertas de degradación.

## 7. Webhooks (internos y externos)

Los webhooks constituyen el tejido de eventos entre la plataforma y terceros (Stripe, Twilio, Plaid, TIDY, UtilityAPI). Todos los endpoints de webhook aplican verificación de firma HMAC, replay protection, orden de eventos por event_id y timestamps, y retry/backoff en consumidores cuando una función no puede procesar inmediatamente. Los webhooks internos sincronizan estados con la base de datos y disparan notificaciones.

Tabla 9. Catálogo de eventos de webhook

| Proveedor     | Evento                       | Payload mínimo                        | Verificación         | Acción                                     |
|---------------|------------------------------|---------------------------------------|----------------------|--------------------------------------------|
| Stripe        | payment_intent.succeeded     | id, amount, currency, metadata        | Firma Stripe         | Actualizar pedido a “paid”                 |
| Stripe        | payment_intent.payment_failed| id, failure_code, last_payment_error  | Firma Stripe         | Actualizar pedido a “failed”, alertar      |
| Twilio        | message-delivered            | message_id, status, timestamp         | Firma Twilio         | Actualizar delivery analytics               |
| Twilio        | message-read                 | message_id, read_at                   | Firma Twilio         | Actualizar lectura                          |
| Plaid         | identity.verification.success| user_id, kyc_status                   | Firma Plaid          | Actualizar perfil, disparar onboarding      |
| Plaid         | identity.verification.fail   | user_id, reason                       | Firma Plaid          | Disparar revisión manual                    |
| TIDY          | booking.accepted             | booking_id, provider_id, timestamp    | Firma TIDY           | Actualizar estado del booking               |
| TIDY          | booking.completed            | booking_id, invoice, timestamp        | Firma TIDY           | Actualizar estado y conciliar contabilidad  |
| UtilityAPI    | interval_data.updated        | property_id, period, usage            | N/A (API)            | Normalizar y almacenar uso                  |

Las ventanas de servicio de WhatsApp y límites MPS condicionan el diseño de notificaciones; la plataforma debe aplicar backoff y fallback cuando se alcanzan límites o se detecta rechazo del canal[^21]. TIDY y UtilityAPI aportan eventos y endpoints para sincronizar servicios de campo y consumo energético[^26][^4].

## 8. Autenticación y autorización

El flujo de autenticación usa Supabase Auth: el frontend invoca con anon key, y las edge functions operan con service_role en la base de datos. Las políticas RLS deben permitir ambos roles para operaciones válidas, asegurando que el contexto del solicitante se preserve y que las escrituras no fallen por restricciones excesivas[^24]. Se definen roles con permisos mínimos necesarios (RBAC): admin, property_manager, tenant, auditor. El acceso a métricas y funcionalidades se restringe por rol, y todos los accesos se auditan.

El manejo de sesiones evita operaciones asíncronas dentro de onAuthStateChange y favorece patrones reactivos simples. En edge functions, se recomienda verificar tokens en cada invocación y propagar metadatos de usuario a los logs y a los eventos (sin PII innecesaria). Los secretos se almacenan en vault y se rotan con periodicidad definida.

Tabla 10. Matriz de permisos (RBAC) por recurso

| Rol              | Recurso   | Operación         | Condición RLS                        |
|------------------|-----------|-------------------|--------------------------------------|
| admin            | todos     | CRUD completo     | auth.role() = 'service_role'         |
| property_manager | leases    | leer/crear        | propiedad asignada                   |
| tenant           | payments  | leer/crear        | ownership (tenant_id = auth.uid)     |
| auditor          | analytics | leer              | acceso restringido a métricas        |

## 9. Rate limiting y seguridad

El control de límites se implementa por clave API y por endpoint, con respuestas HTTP 429 ante excesos y encabezados deRetry-After. La aplicación aplica backoff exponencial en clientes para evitar thundering herd. Las defensas de seguridad incluyen CORS, validaciones de entrada, WAF/CDN y protección de datos en tránsito y reposo. Los controles PCI DSS, AML/KYC y GDPR se integran con tokenización, minimización de datos, retención y borrado seguro.

Tabla 11. Políticas de rate limiting por endpoint

| Endpoint                   | Límite (ref.) | Ventana   | Acción al exceder | Idempotencia        |
|---------------------------|---------------|-----------|-------------------|---------------------|
| /v1/payments              | 300 rpm       | 1 min     | 429 + Retry-After | Idempotency-Key     |
| /v1/bookings              | 600 rpm       | 1 min     | 429 + Retry-After | event_id            |
| /functions/v1/matching    | 300 rpm       | 1 min     | 429 + Retry-After | request_id          |
| /webhooks/*               | 600 rpm       | 1 min     | 429               | event_id + firma    |

La prevención de fraude y cumplimiento en pagos se apoya en tokenización y herramientas del PSP; la privacidad se apoya en políticas de retención, consentimiento y DSAR[^13][^21].

## 10. Manejo de errores y logging

Los errores se clasifican por severidad: transient (reintentar), permanent (corregir), fatal (escalar). La plataforma define códigos de error internos y mensajes consistentes, junto con un correlation_id propagado en headers (X-Request-Id) para trazabilidad end-to-end. El logging estructurado registra métricas de latencia, códigos HTTP y etiquetas de endpoint/cliente, sin almacenar PII innecesaria. La observabilidad se instrumenta con dashboards, alertas (SLA críticos y degradaciones) y auditoría de accesos, con tableros por dominio (pagos, notificaciones, matching, mantenimiento).

## 11. Versionado de APIs

El versionado sigue una estrategia híbrida: versión mayor en la ruta (por ejemplo, /v1) y encabezados de compatibilidad para cambios menores. Se publican specs OpenAPI/Swagger por dominio con ejemplos, errores y seguridad. La deprecación es programada y comunicada, con periodos de coexistencia y validación de clientes, y políticas de rollback. GraphQL aplica deprecación de campos y versionado de schema, con límites de complejidad por cliente y controles de acceso.

Tabla 12. Política de versionado

| Tipo de cambio | Ejemplo                      | Acción                      | Comunicación              |
|----------------|------------------------------|-----------------------------|---------------------------|
| Mayor          | Remover endpoint             | Nueva ruta (/v2)            | Aviso 90 días antes       |
| Menor          | Agregar campo opcional       | Headers de compatibilidad   | Notas de release          |
| Patch          | Corregir descripción         | Sin ruptura                 | Registro interno          |

La especificación OpenAPI se mantendrá sincronizada con edge functions y endpoints REST, y el schema GraphQL versionará consultas agregadas.

## 12. Plan de documentación y entrega (OpenAPI/Swagger)

La documentación se organiza por dominio en un único archivo Markdown con secciones coherentes y especificaciones embebidas. Las specs definen claramente seguridad (Bearer), parámetros, ejemplos de request/response y códigos de error. Se establece un checklist de calidad para asegurar consistencia, exhaustividad y precisión de la documentación.

Tabla 13. Checklist de calidad para specs

| Criterio         | Pregunta de verificación                           |
|------------------|-----------------------------------------------------|
| Completitud      | ¿Todos los endpoints documentados con ejemplos?     |
| Consistencia     | ¿Verbos, rutas y payloads coherentes con código?    |
| Seguridad        | ¿Schemas de auth y scopes RBAC definidos?           |
| Errores          | ¿Códigos HTTP y errores internos mapeados?          |
| Versionado       | ¿Rutas y headers con versión y deprecación?         |
| Webhooks         | ¿Firma, replay y ejemplos de eventos documentados?  |
| Rendimiento      | ¿Límites de uso y expectativas de latencia claros?  |

La entrega se realizará bajo el nombre “docs/apis/estructura_apis_edge_functions.md”, integrando las especificaciones por dominio y manteniéndolas en sincronía con el ciclo de release.

---

## Referencias

[^13]: Stripe — Global payment APIs explained. https://stripe.com/resources/more/global-payment-apis-explained-how-they-work-and-how-to-use-them  
[^24]: Supabase Documentation. https://docs.supabase.com  
[^21]: Twilio — WhatsApp API overview. https://www.twilio.com/docs/whatsapp/api  
[^20]: Twilio — WhatsApp Business API channel. https://www.twilio.com/en-us/messaging/channels/whatsapp  
[^1]: Green Button Initiative — The standardized way to get your energy usage data. https://www.greenbuttondata.org/  
[^3]: Green Button Developers — ESPI/NAESB resources. https://green-button.github.io/developers/  
[^4]: UtilityAPI Docs — Green Button. https://utilityapi.com/docs/greenbutton  
[^26]: TIDY — Free Cleaning & Home Service API. https://go.tidy.com/developers  
[^28]: ASD Team — API integration for Property Management Systems. https://asd.team/blog/api-integration-property-management-system/  
[^10]: Plaid — Instant tenant background verification transforms screening. https://plaid.com/resources/fintech/rental-verification/  
[^14]: Stripe Documentation. https://docs.stripe.com  
[^5]: Building Real-Time Recommendation Systems at Scale (Shaped.ai). https://www.shaped.ai/blog/building-real-time-recommendation-systems-at-scale  
[^25]: GraphQL: Performance. https://graphql.org/learn/performance/  
[^23]: The next step for realtime data in GraphQL (Apollo GraphQL). https://www.apollographql.com/blog/the-next-step-for-realtime-data-in-graphql

---

## Apéndice A. Cumplimiento transversal por categoría (detalle)

Además de los controles por dominio, el cumplimiento requiere gobernanza y auditoría continua. En pagos, se integran tokenización y prevención de fraude, con reportes y conciliación; en identidad, se adopta verificación de documentos y liveness con retención mínima y revisión manual en discrepancias; en comunicación, se gestiona opt-in, plantillas y ventana de servicio; en utilities, se implementa normalización por región y validación de esquemas; en mantenimiento, se orquesta con PMS y se concilia con contabilidad; y en privacidad, se aplican políticas de retención y DSAR.

Tabla A1. Matriz de cumplimiento y control

| Área           | Regulación            | Controles clave                                  | Auditoría              |
|----------------|-----------------------|---------------------------------------------------|------------------------|
| Pagos          | PCI DSS, PSD2/SCA     | Tokenización, 3DS/SCA, fraude                    | Reportes y revisiones  |
| Identidad      | AML/KYC               | Liveness, documentos, minimización               | Logs y revisiones      |
| Comunicación   | Opt-in WhatsApp       | Consentimiento, plantillas, ventana 24h          | Auditoría de plantillas|
| Utilities      | Estándares ESPI       | Normalización, validación, mapeos regionales     | Control de calidad     |
| Mantenimiento  | SLA y conciliación    | Estados, webhooks, sincronización con PMS        | KPIs y reconcil.       |
| Privacidad     | GDPR/CCPA             | Retención, DSAR, minimización                    | Registros de tratamiento|

Este apéndice refuerza el carácter integral del blueprint y la necesidad de medir, auditar y mejorar continuamente.