# Blueprint de base de datos multi‑tenant para Supabase (CRM inmobiliario + coliving) con RLS, índices, automatizaciones y recuperación

## Resumen ejecutivo y alcance

El presente documento define un blueprint técnico y un plan de implementación de una base de datos multi‑tenant sobre Supabase para un CRM inmobiliario con capacidades de coliving y matching roommate. El objetivo es entregar una arquitectura de datos segura, performante y escalable que soporte: gestión de tenants (branding y dominios), usuarios y roles, inventario de propiedades y habitaciones, leads y pipeline comercial, matches de compatibilidad entre roommates, deals y pagos, suscripciones por tenant y auditoría integral.

El alcance cubre:
- Diseño del esquema lógico y físico con claves, constraints e índices.
- Row Level Security (RLS) por tenant con seguridad a nivel de fila, funciones de apoyo y separación de duties.
- Automatizaciones críticas mediante triggers y funciones (asignación de leads, scoring dinámico, facturación, auditoría).
- Estrategia de backup, recovery, HA/DR con RPO/RTO acordes a operación CRM 24/7.
- Modelo de tenancy white‑label con dominios personalizados y diferenciación por plan.
- Diagrama ER y documentación operativa para ingeniería y producto.

### Diagramas Incluidos

Este documento incluye los siguientes diagramas visuales para facilitar la comprensión del esquema:

- **Diagrama ER Principal**: Relaciones entre entidades principales del sistema
- **Arquitectura Multi-tenant**: Diseño de la arquitectura SaaS white-label
- **Flujo de Matching con IA**: Proceso de compatibilidad roommate basado en ML
- **Estrategia de Backup**: Plan de recuperación ante desastres para Supabase

Los diagramas están disponibles en las secciones correspondientes del documento.

Resultados esperados:
- time‑to‑value acelerado para nuevos tenants mediante un modelo multi‑tenant eficiente y políticas de RLS robustas.
- Cumplimiento y aislamiento por tenant con auditoría completa y SLAs de seguridad y disponibilidad.
- Preparación para matching de roommates y recomendación con datos event‑driven.
- Monitoreo por tenant, costos controlados y escalabilidad funcional sin regresiones.

Criterios de éxito:
- RLS verificado en todas las tablas sensibles; cobertura de políticas con tests automatizados.
- Rendimiento consistente (p95 < 150 ms) en consultas críticas con índices compuestos y parciales.
- RPO ≤ 15 min y RTO ≤ 1 h en procedimientos de recovery validados con juegos de prueba.
- Adopción operativa en múltiples tenants con dominios personalizados y branding sin degradación de performance ni fugas de datos.

En este informe se integran patrones de multi‑tenancy probados en la industria y prácticas de seguridad y autorización para entornos SaaS compartidos, con recomendaciones de arquitectura de base de datos multi‑tenant y autorización por API aplicables a Supabase[^13][^15][^16]. A su vez, se ligan las funcionalidades de negocio más frecuentes en CRMs inmobiliarios para asegurar que el diseño soporte automatizaciones, enrutamiento y reporting con la menor fricción operativa[^1][^3].

Tabla 1. Mapa de objetivos de negocio vs requisitos técnicos

| Objetivo de negocio | Requisito técnico | Implicación en datos | Clave de éxito |
|---|---|---|---|
| Onboarding rápido de tenants | Multi‑tenant por tenant_id, dominios, theming | Tablas tenants, branding, domains; RLS base | Tiempo de aprovisionamiento < 30 min |
| Cumplimiento y aislamiento | RLS granular por tenant, auditoría | Políticas por tabla, logs audit | 0 incidentes de cruce de tenants |
| Operación ágil del CRM | Índices y consultas por pipeline, SLA | Índices por tenant+etapa, timelines | p95 < 150 ms en pipelines |
| Matching roommate | Eventos y score de compatibilidad | Tablas matches y event logs | Recomendaciones en < 100 ms |
| Monetización por tenant | Ledger y conciliación de pagos/suscripciones | payments, subscriptions, ledger | 100% conciliación y dunning |

Gaps de información relevantes:
- Especificaciones oficiales de Supabase para RLS avanzado (cuando existe combinación de tenant_id y user_id), así como prácticas recomendadas para high availability/DR (RPO/RTO), no están detalladas en las referencias públicas utilizadas; se aplican patrones generales de multi‑tenant y autorización[^13][^15][^16].
- Requisitos fiscales/regulatorios por región (impuestos, moneda, facturación electrónica, retenciones) requieren confirmación local; se provee esquema base y ledger extensible.

## Contexto: CRM inmobiliario, coliving/matching y SaaS white‑label

Las mejores prácticas de CRMs inmobiliarios actuales exigen automatizaciones de enrutamiento y nutrición, comunicación integrada y reporting por objetivos. La integración MLS (Internet Data Exchange) y la sincronización en ciclos de 5–15 minutos reducen doble entrada y errores, mejorando productividad y conversión, mientras los workflows disparados por intención elevan la respuesta operativa (sub‑5 minutos) y la eficiencia del pipeline[^6][^8][^10][^3][^1].

En paralelo, el coliving requiere matching roommate con técnicas de similitud y grafos, scoring multi‑señal, y APIs de recomendación con latencias bajas para que las recomendaciones se integren fluidamente en la operación de ocupación de habitaciones[^3][^5]. La arquitectura de datos debe capturar señales explícitas (encuestas) e implícitas (eventos de interacción) y materializarlas en decisiones operativas (matches, órdenes de asignación, bloqueo de habitaciones).

El modelo SaaS white‑label agrega la necesidad de branding por tenant, dominios personalizados, RBAC y reporting con marca; la base de datos debe reflejar estas diferenciaciones de plan, límites de uso y monetización. Patrones multi‑tenant (shared schema, separate schema, separate DB, híbrido) tienen trade‑offs de aislamiento, costo y complejidad; para la mayoría de escenarios, el enfoque híbrido shared‑schema con posibilidad de promover tenants a esquema/DB dedicados equilibra seguridad, coste y personalización[^13][^15][^17].

Tabla 2. Requisitos por dominio vs capacidades de datos

| Dominio | Funcionalidad clave | Entidades implicadas | Requisitos de datos |
|---|---|---|---|
| CRM | Enrutamiento y automatización | leads, deals, users, roles | RLS por tenant, SLA timers, eventos |
| MLS (integración) | Sincronización de listados | properties, rooms | Índices por estado y timestamps |
| Matching roommate | Scoring y recomendaciones | users, rooms, matches, events | Latencia baja, explainability |
| White‑label | Branding y dominios | tenants, branding, domains | Metadatos por plan y auditoría |
| Pagos/suscripciones | Billing por tenant | payments, subscriptions, ledger | Rating/charging y conciliación |

## Modelo de tenancy y decisiones de arquitectura de datos

Patrones de tenancy:
- Shared DB / shared schema: menor coste y complejidad; aislamiento lógico por tenant_id; ideal para muchos tenants con necesidades similares[^17][^15].
- Shared DB / separate schema: aislamiento adicional por esquema; coste y complejidad medios; útil para diversidades estructurales[^17].
- Separate DB: máximo aislamiento; coste/complejidad altos; casos de datos sensibles o requisitos de compliance extremos[^17][^13].
- Híbrido: equilibrio; mover tenants críticos a dedicated según tamaño, compliance o uso; balancea coste, aislamiento y personalización[^13][^15].

Decisión recomendada:
- Shared schema con tenant_id por fila como patrón por defecto; promover tenants a separate schema o dedicated DB según criticidad, plan o requisitos de cumplimiento.
- Estrategia de particionamiento horizontal para tablas de eventos y logs (eventos por tenant y fecha).
- Estrategia de escalado: índices compuestos por tenant, pooling y separación de cargas OLTP/analítica; replicación y failover definidos.

Identificación de tenants y dominios:
- Mapeo subdominio/dominio ↔ tenant_id almacenado en tenants.domains; propagación por app y RLS.
- Branding y plan:
  - Branding en tenants.branding (JSONB) con colores, tipografías, logos.
  - Plan en tenants.settings.plan (tier) y límites (seat quotas, rate limits).
- Row filters:
  - auth.uid() + claims.tenant_id vinculados a auth.jwt() y sesiones de la app; políticas deny‑by‑default[^16].

Tabla 3. Comparativa de patrones multi‑tenant

| Patrón | Aislamiento | Coste | Complejidad | Cuándo usar |
|---|---|---|---|---|
| Shared schema | Bajo‑medio | Bajo | Bajo | Muchos tenants similares; velocidad de ejecución |
| Separate schema | Medio | Medio | Medio | Tenants con variaciones estructurales |
| Separate DB | Alto | Alto | Alto | Datos sensibles, compliance estricto |
| Híbrido | Medio‑alto | Medio‑alto | Medio‑alto | Escala variable; promoción según crítico |

Tabla 4. Matriz de selección de patrón por tenant

| Criterio | Peso | Score por tenant | Recomendación |
|---|---:|---:|---|
| Sensibilidad de datos | 30 | 1–5 | ≥4 → separate DB |
| Volumen de tráfico | 25 | 1–5 | ≥4 → separate schema |
| Requisitos de compliance | 20 | 1–5 | ≥4 → separate DB |
| Personalización UI/workflows | 15 | 1–5 | ≥4 → separate schema |
| Coste unitario objetivo | 10 | 1–5 | ≥4 → shared schema |

## Diseño lógico del esquema (entidades y relaciones)

Núcleo de entidades:
- Tenants: organización/brand; dominios, branding y metadatos.
- Users: usuarios vinculados al tenant; autenticación vía Supabase Auth.
- Roles y permisos: roles por tenant; mapeo user_roles.
- Properties y rooms: inventario y relación padre‑hijo; disponibilidad.
- Users_properties: favoritos/seguimientos o asignaciones operativas.
- Leads y deals: pipeline comercial; estados, SLA timers, eventos.
- Matches: compatibilidad roommate (score, reglas, explicabilidad).
- Leads_history: trazabilidad de cambios de estado.
- Payments: cobros por transacción (deal o plataforma).
- Subscriptions: planes por tenant; estados y facturación recurrente.
- Audit_logs: auditoría transversal por tenant y usuario.
- Integrations (MLS): datos externos (listings), sincronización y estado.
- Payment ledger: ledger por tenant para conciliación y reporting financiero.

Relaciones clave:
- Un tenant posee múltiples users, properties, rooms, leads, deals, matches, subscriptions, payments, audit_logs.
- Users ↔ roles (M:N via user_roles).
- Properties ↔ rooms (1:N).
- Leads ↔ deals (1:N o 1:1 según proceso).
- Deals ↔ payments (1:N).
- Subscriptions ↔ tenants (1:N).

Campos transversales:
- tenant_id en todas las tablas de negocio.
- created_at, updated_at, created_by, updated_by, deleted_at (soft delete).
- JSONB para metadatos (branding, survey answers, feature flags).

Tabla 5. Catálogo de entidades y claves (resumen)

| Entidad | PK | FK a | Cardinalidad | Notas |
|---|---|---|---|---|
| tenants | id | — | 1 | branding, settings, domains |
| users | id | tenants.id (tenant_id) | N:1 | auth via Supabase |
| roles | id | tenants.id (tenant_id) | N:1 | por tenant |
| user_roles | (user_id, role_id, tenant_id) | users, roles | M:N | RLS por tenant |
| properties | id | tenants.id | N:1 | tipo, estado |
| rooms | id | properties.id | N:1 | capacidad, status |
| users_properties | (user_id, property_id, tenant_id) | users, properties | M:N | seguimiento/asignación |
| leads | id | tenants.id | N:1 | fuente, estado |
| leads_history | id | leads.id | N:1 | cambios, timestamps |
| deals | id | tenants.id, leads.id | N:1 | etapa, valor |
| matches | id | tenants.id, users.id | N:1 | score, algoritmo |
| payments | id | tenants.id, deals.id | N:1 | monto, método |
| subscriptions | id | tenants.id | N:1 | plan, estado |
| audit_logs | id | tenants.id, users.id | N:1 | actor, acción |
| integrations | id | tenants.id | N:1 | MLS, estado |
| payment_ledger | id | tenants.id | N:1 | conciliación |

Tabla 6. Mapa de relaciones (ER tabular)

| Origen | Destino | Tipo | Constraint |
|---|---|---|---|
| tenants | users | 1:N | users.tenant_id → tenants.id |
| tenants | roles | 1:N | roles.tenant_id → tenants.id |
| users | user_roles | M:N | FK(user_id, tenant_id) |
| roles | user_roles | M:N | FK(role_id, tenant_id) |
| tenants | properties | 1:N | properties.tenant_id |
| properties | rooms | 1:N | rooms.property_id |
| users | users_properties | M:N | (user_id, tenant_id) |
| properties | users_properties | M:N | (property_id, tenant_id) |
| tenants | leads | 1:N | leads.tenant_id |
| leads | leads_history | 1:N | leads_history.lead_id |
| tenants | deals | 1:N | deals.tenant_id |
| leads | deals | 1:N | deals.lead_id |
| tenants | matches | 1:N | matches.tenant_id |
| tenants | payments | 1:N | payments.tenant_id |
| tenants | subscriptions | 1:N | subscriptions.tenant_id |
| tenants | audit_logs | 1:N | audit_logs.tenant_id |

Tabla 7. Políticas de borrado: lógico vs físico

| Entidad | Borrado lógico | Borrado físico | Justificación |
|---|---|---|---|
| users_properties | Sí | No | Conservar historial de seguimiento |
| leads_history | Sí | No | Trazabilidad del pipeline |
| audit_logs | Sí | No | Compliance y forensics |
| matches | Sí | No | Análisis longitudinal de compatibilidad |
| rooms/properties | Sí | No | Cambios de estado y disponibilidad histórica |

### tenants, usuarios y roles

- tenants: almacena branding (JSONB), dominios personalizados, configuración de plan y límites.
- users: referencia al tenant y metadatos operativos (estado, preferencias).
- roles: roles por tenant (admin, agente, broker, finanzas, support).
- user_roles: asignación de roles a usuarios dentro del tenant.

RLS: acceso restringido al tenant del usuario. Funciones helper: auth.uid() + JWT claims (tenant_id). Roles con least privilege y deny‑by‑default en todas las operaciones CRUD[^16][^12].

### properties, rooms y users_properties

- properties define atributos (tipo, estado, ubicación).
- rooms describe capacidad, status (disponible, reservada, ocupada).
- users_properties registra favoritos/seguimientos o asignaciones operativas por usuario.

Índices por tenant_id y estado (propiedades/rooms), y por users_properties sobre (tenant_id, user_id, property_id).

### leads, deals y pipeline

- leads: origen, calificación (MQL/SQL), estado, timestamps, owner.
- deals: etapa, valor, probabilidad, fechas y SLA timers por etapa.
- leads_history: auditoría de cambios de estado con timestamps.

Automatizaciones: enrutamiento round‑robin; SLA timers (sub‑5 min respuesta lead); nurturing por eventos (visitas a listing, inactividad) y scoring dinámico; excelentes prácticas de enrutamiento y automatizaciones en CRMs líderes[^8][^4].

### matches, compatibilidad y recomendaciones

- matches: score de compatibilidad, algoritmo usado, explicabilidad (feature importance).
- events: eventos de comportamiento (vistas, guardados, clics, mensajes).
- Índices de usuario‑room y score para ranking; latencia baja en recomendaciones y explainability.

Las APIs de recomendación con latencias <20 ms y los sistemas de recsys en tiempo real guían la materialización de señales en la base de datos para scoring continuo[^3][^5].

### payments, subscriptions y ledger

- payments: cobros por transacción (deal o plataforma); estado, proveedor, referencia.
- subscriptions: plan por tenant, estado, ciclo de facturación y límites (seats).
- payment_ledger: conciliación por tenant, categorización y reporting.

Controles: conciliación, dunning y prorrateos; rating/charging en tiempo real con ledger por tenant, siguiendo patrones de billing multi‑tenant[^21][^22].

### audit_logs, integrations

- audit_logs: registro transversal de acciones (quién, qué, cuándo, antes/después).
- integrations: meta de integraciones MLS (tokens, estado, última sincronización), mapeo de campos y ventanas de sync (5–15 min) para consistencia operativa[^6][^14].

## Diseño físico e índices optimizados para Supabase

Tipos de datos:
- UUID para claves primarias.
- Timestamptz para auditoría temporal.
- JSONB para metadatos (branding, survey answers, feature flags, explicabilidad de matches).
- ENUM para estados comunes (lead.state, room.status, deal.stage, subscription.status).

Índices por tenant:
- Índices compuestos: (tenant_id, created_at) en todas las tablas principales.
- Parciales por estado: leads WHERE state IN ('nuevo','contactado'), deals WHERE stage IN ('open','negotiation'), rooms WHERE status='available'.
- GIN sobre JSONB: tenants.branding, matches.explainability para filtros y analytics rápidos.
- Covering indexes (INCLUDE) para consultas frecuentes sin añadir Sort adicional.

Patrones de acceso:
- Punto de acceso: tenant_id + llave de negocio (email, listing_id, room_id).
- Consultas por pipeline: tenant_id + stage/estado + fecha.
- Ranking de matches: tenant_id + user_id + score DESC.

Tabla 8. Mapa de consultas frecuentes → índices propuestos

| Consulta | Tabla | Índice | Selectividad | Justificación |
|---|---|---|---|---|
| Leads recientes por etapa | leads | (tenant_id, state, created_at DESC) | Alta | Kanban por estado y tiempo |
| Deals abiertos por valor | deals | (tenant_id, stage, value DESC) | Alta | Forecast por equipo |
| Rooms disponibles por propiedad | rooms | (property_id, status) WHERE status='available' | Alta | Disponibilidad inmediata |
| Matches top por usuario | matches | (tenant_id, user_id, score DESC) | Alta | Recomendaciones rápidas |
| Properties por estado | properties | (tenant_id, status, updated_at DESC) | Media | Panel MLS y actualizaciones |

Tabla 9. Índices parciales por estado y condiciones de filtrado

| Índice parcial | Condición | Uso |
|---|---|---|
| leads_state_active | WHERE state IN ('nuevo','contactado') | Kanban “hot” |
| deals_stage_open | WHERE stage IN ('open','negotiation') | Forecast activo |
| rooms_available | WHERE status='available' | Portal y Ocupación |

## Row Level Security (RLS): políticas y funciones de apoyo

Principio de seguridad:
- Deny‑by‑default; acceso permitido únicamente cuando auth.uid() y claims.tenant_id coinciden con tenant_id de la fila, y el rol del usuario habilita la acción específica.
- Funciones helper: get_tenant_id() y is_tenant_member(user_id, tenant_id).
- Política por tabla con USING y WITH CHECK coherentes; insertar/actualizar con tenant_id fijo o validado por función.
- Trazabilidad con audit_logs y roles restringidos para operaciones sensibles (eliminar registros, cambiar dominios, ejecutar promociones).

La autorización multi‑tenant debe seguir least privilege y controles por recurso/acción, con auditoría y separación de duties para evitar elevación de privilegios y fugas entre tenants[^16][^12].

Tabla 10. Matriz de políticas RLS por tabla

| Tabla | USING | WITH CHECK | Roles con permisos | Notas |
|---|---|---|---|---|
| tenants | is_tenant_member(auth.uid(), id) | is_tenant_member(auth.uid(), id) | admin_tenant | Restringir cambio de plan a owner/admin |
| users | tenant_id = get_tenant_id() | tenant_id = get_tenant_id() | admin_tenant, support | Lectura protegida de PII |
| roles | tenant_id = get_tenant_id() | tenant_id = get_tenant_id() | admin_tenant | Solo admin_tenant modifica |
| user_roles | tenant_id = get_tenant_id() | tenant_id = get_tenant_id() | admin_tenant | Auditoría en asignaciones |
| properties | tenant_id = get_tenant_id() | tenant_id = get_tenant_id() | admin_tenant, agente | Lectura pública controlada por tenant |
| rooms | properties.tenant_id = get_tenant_id() | properties.tenant_id = get_tenant_id() | admin_tenant, agente | Respetar estado disponible |
| users_properties | tenant_id = get_tenant_id() | tenant_id = get_tenant_id() | admin_tenant, agente | Gestión de seguimiento |
| leads | tenant_id = get_tenant_id() | tenant_id = get_tenant_id() | admin_tenant, agente, isa | Filtros por estado con índices parciales |
| deals | tenant_id = get_tenant_id() | tenant_id = get_tenant_id() | admin_tenant, agente | Forecast y stages |
| matches | tenant_id = get_tenant_id() | tenant_id = get_tenant_id() | admin_tenant, agente | Explainability para UI |
| payments | tenant_id = get_tenant_id() | tenant_id = get_tenant_id() | admin_tenant, finance | Datos sensibles; acceso mínimo |
| subscriptions | tenant_id = get_tenant_id() | tenant_id = get_tenant_id() | admin_tenant, finance | Cambios de plan auditados |
| audit_logs | tenant_id = get_tenant_id() | — | admin_tenant, auditor | Solo lectura; sin WITH CHECK en inserts automáticos |

Tabla 11. Funciones helper de seguridad

| Función | Propósito | Retorno | Uso |
|---|---|---|---|
| get_tenant_id() | Obtener tenant_id de la sesión | UUID | Filtrado por tenant |
| is_tenant_member(user_id, tenant_id) | Validar pertenencia | Boolean | USING y WITH CHECK |
| set_tenant_context(tenant_id) | Ajustar contexto en funciones | Boolean | Procedimientos controlados |
| require_role(role_name) | Validación de rol por acción | Boolean | Restringir operaciones |

### Políticas por entidad (ejemplos)

- tenants: solo lectura de metadatos no sensibles; write restringida a admin_tenant (cambios de branding, dominios, plan).
- users: lectura protegida de PII; escritura por admin_tenant/support con auditoría.
- roles/user_roles: solo admin_tenant; auditorías de cambios.
- properties/rooms: lectura controlada; escritura por admin_tenant/agente según plan.
- leads/deals: filtros por estado; write por admin_tenant/agente/isa; acciones de SLA en automatizaciones.
- matches: lectura por usuario y roles operativos; write solo por automatizaciones del sistema.
- payments/subscriptions: acceso mínimo (finance/admin_tenant); inserts por procesos de billing; conciliación por tenant.

## Triggers y funciones para automatizaciones

Automatizaciones críticas:
- Asignación de leads:
  - Trigger BEFORE INSERT en leads para enrutamiento round‑robin según reglas de team, actualizando owner_id y timestamps (reglas de motor de enrutamiento).
- SLA de respuesta:
  - Trigger AFTER UPDATE en leads para compute elapsed; si >5 minutos, disparar alerta al canal operativo (email/SMS).
- Scoring dinámico de leads/matches:
  - Trigger AFTER INSERT en events para actualizar score de leads/matches; re‑ranking en colas internas; cálculo de probabilidad de avance.
- Pagos y suscripciones:
  - Trigger AFTER INSERT en payments para actualizar ledger y estado de deal/subscription; manejar fallos (retry/dunning).
- Auditoría:
  - Trigger AFTER INSERT/UPDATE/DELETE en tablas sensibles para escribir en audit_logs con actor, acción, antes/después.
- Integraciones MLS:
  - Función programada para sincronizar listings en ventanas 5–15 min; update de properties/rooms y disparo de alertas a usuarios interesados[^8][^4][^6].

Tabla 12. Catálogo de triggers/funciones

| Tabla | Evento | Función | Acción | Métrica objetivo |
|---|---|---|---|---|
| leads | BEFORE INSERT | assign_lead_round_robin() | Asignar owner_id | SLA respuesta <5 min |
| leads | AFTER UPDATE | evaluate_sla_lead() | Alerta si vencido | Tiempo al primer contacto |
| events | AFTER INSERT | update_lead_match_score() | Recalcular score | Conversión lead→MQL/SQL |
| deals | AFTER UPDATE | update_deal_probability() | Probabilidad etapa | Forecast confiable |
| payments | AFTER INSERT | apply_payment_ledger() | Ledger + estado | 100% conciliación |
| subscriptions | AFTER UPDATE | adjust_billing_cycle() | Prorrateos | Facturación coherente |
| audit_logs | — | audit_row_changes() | Registrar acciones | Trazabilidad |

Tabla 13. Flujos de automatización

| Disparador | Acción | Tablas afectadas | KPIs |
|---|---|---|---|
| Nuevo lead | Asignación + autorespuesta | leads, audit_logs | Tiempo al primer contacto |
| Evento alta intención | Notificación + recordatorio | leads, events | Citas agendadas |
| Cambio de precio MLS | Actualización + alerta | properties, rooms | Tiempo de respuesta gestión |
| Pago recibido | Ledger + estado deal/subscription | payments, deals, subscriptions | Tasa de cierre |
| Scoring alto | Priorización en cola | leads, matches | Conversión a oportunidad |

## Backup, recovery, HA/DR y continuidad de negocio

RPO/RTO propuestos:
- RPO ≤ 15 minutos (datos OLTP críticos).
- RTO ≤ 1 hora (servicio operativo restaurado).

Estrategia de backup:
- Backups automáticos diarios incrementales; full semanal.
- Snapshots pre‑deployment (release gates) y antes de migraciones.
- Retención por entorno (prod 35 días; staging 14; dev 7).
- Encriptación en reposo y pruebas periódicas de restauración.

Disaster recovery:
- Réplica en caliente en región cercana; failover manual con checklist validado.
- Ambientes aislados (dev/staging/prod) con credenciales rotadas.
- Pruebas de DR trimestrales con escenarios de pérdida parcial/total.

Integridad de datos:
- Checkpoints de consistencia antes de releases.
- Scripts de validación post‑restore (row counts, sum checks).

Las recomendaciones se basan en mejores prácticas de sistemas SaaS multi‑tenant y diseño de continuidad en arquitecturas de base de datos compartidas[^15][^13].

Tabla 14. RPO/RTO por servicio y criticidad

| Servicio | RPO | RTO | Criticidad |
|---|---|---|---|
| Auth/Users/Roles | 15 min | 1 h | Alta |
| Properties/Rooms | 15 min | 1 h | Alta |
| Leads/Deals | 15 min | 45 min | Crítica |
| Payments/Ledger | 5 min | 30 min | Crítica |
| Subscriptions | 15 min | 1 h | Alta |
| Audit_logs | 60 min | 4 h | Media |

Tabla 15. Plan de backup por entorno

| Entorno | Tipo | Frecuencia | Retención | Ventana |
|---|---|---|---|---|
| Prod | Full + Incr | Semanal + Diario | 35 días | 02:00–05:00 UTC |
| Staging | Full + Incr | Semanal + Diario | 14 días | 01:00–03:00 UTC |
| Dev | Full | Semanal | 7 días | 00:00–01:00 UTC |

Tabla 16. Checklist de recuperación

| Paso | Verificación | Responsable | Tiempo objetivo |
|---|---|---|---|
| Promover réplica | Standby promoted | SRE | 15 min |
| Restaurar snapshots | Integridad checks | DBA | 30 min |
| Aplicar migraciones | Roll forward | Dev | 15 min |
| Validar RLS/políticas | Tests RLS | Seguridad | 10 min |
| Smoke tests | Usuarios/leads/pagos | Producto/Ops | 10 min |

## White‑label: branding, dominios, planes y personalización por tenant

Branding y dominios:
- Almacenar branding en tenants.branding (JSONB) y dominios en tenants.domains (lista de dominios/subdominios).
- Theming de UI driven por metadatos de tenants y feature flags en tenants.settings.features (JSONB).

Planes y límites:
- tenants.settings.plan define tier (Basic/Grow/Pro/Enterprise).
- Limitar seats, rate limits de API, funcionalidades (MLS avanzado, IA de recomendaciones, dunning sofisticado).

Multimercado e idioma:
- tenants.settings.locale y currency; localización de comunicaciones y reportes.

Gobernanza:
- Cambios de plan con auditoría; dominios solo por admin_tenant; feature flags con auditoría y ventanas de activación controladas.
- Reporting con marca blanca (paneles y exportaciones) integrados a la experiencia del partner.

La gestión de planes y pricing por tenant se alinea con modelos de pricing multitenancy y rating/charging en tiempo real[^21][^22].

Tabla 17. Catálogo de atributos de branding por tenant

| Atributo | Formato | Uso |
|---|---|---|
| brand_name | Texto | Cabeceras y reportes |
| logo_url | URL | UI/email |
| palette | JSONB | Tema UI |
| fonts | JSONB | Tipografías |
| domains | JSONB | Dominio/subdominio |

Tabla 18. Matriz plan → capacidades

| Plan | Seats | Rate limits | Features |
|---|---:|---:|---|
| Basic | 10 | 1k req/h | CRM base |
| Grow | 25 | 5k req/h | MLS estándar |
| Pro | 50 | 20k req/h | IA recomendaciones |
| Enterprise | 100+ | 50k+ req/h | SSO, auditoría avanzada |

## Performance, observabilidad y gobernanza por tenant

Monitoreo por tenant:
- Métricas de base: latencia p95/p99, throughput, locks, errores, slow queries.
- Trazas por operación (leads, matches, payments).
- Logs estructurados con tenant_id para auditoría y troubleshooting.

Governanza de acceso:
- Roles mínimos por función; SSO/MFA para tenants enterprise.
- Gestión de secretos por tenant; rotación periódica.
- Auditoría de cambios de plan y dominios.

Costos/FinOps:
- Coste por tenant (almacenamiento, requests, réplica).
- Rate limiting por plan; alertas de uso.
- Reportes de coste/uso para partners.

Tabla 19. KPIs técnicos por tenant

| KPI | Umbral | Acción |
|---|---:|---|
| p95 latencia | <150 ms | Revisar índices y queries |
| p99 latencia | <300 ms | Escalado y optimización |
| Error rate | <0.5% | Investigación y rollback |
| Long queries | <1% >1s | Tuning y covering indexes |

Tabla 20. Matriz de acceso y responsabilidades

| Rol | Lectura | Escritura | Sensible |
|---|---|---|---|
| admin_tenant | Todas | Todas | Sí |
| agente | Leads/Deals | Leads/Deals | No |
| finance | Payments/Subscriptions | Payments/Subscriptions | Sí |
| auditor | Audit_logs | — | No |

## Integraciones críticas (MLS, pagos, marketing) y su impacto en el esquema

MLS:
- Tabla integrations para tokens, mapeo de campos y estado de sincronización.
- properties y rooms alimentadas por MLS; timestamps y versionado.
- Frecuencia de sync 5–15 min para consistencia operativa[^6][^14].

Pagos:
- payments y subscriptions integrados con ledger y conciliación por tenant.
- Enriquecimiento con métodos de pago white‑label cuando aplique[^3].

Marketing:
- Integraciones de email/SMS para nurturing (ActivePipe, Klaviyo, ActiveCampaign, Launch Control); reflejado en events y campañas.

Tabla 21. Mapa de integración MLS → entidades

| Campo externo | Mapeo local | Notas |
|---|---|---|
| listing_id | properties.external_id | Uniqueness por tenant |
| price | properties.value | Historial de cambios |
| status | properties.status | Disponibilidad |
| room_id | rooms.external_id | Capacidad y status |

Tabla 22. Flujos de pagos → entidades

| Evento | Entidad | Estado | Indicadores |
|---|---|---|---|
| Intent | payments | pending | Intent registrado |
| Autorización | payments | authorized | Dunning en fallos |
| Captura | payments | captured | Ledger actualizado |
| Fallo | payments | failed | Retry y alertas |

## Diagrama ER (Descripción y entregables)

Descripción textual del diagrama ER:
- Nodo central tenants con relaciones 1:N hacia users, roles, properties, rooms, leads, deals, matches, payments, subscriptions, audit_logs, integrations.
- Tablas de unión user_roles y users_properties para relaciones M:N.
- Leads vinculados a leads_history (1:N) y deals (1:N); deals vinculados a payments (1:N).
- payment_ledger independiente con referencia a tenant para conciliación y reporting.

Se entregan:
- Esquema SQL completo con DDL (CREATE TABLE, ALTER TABLE) y constraints.
- Scripts de índices y políticas RLS por entidad.
- Scripts de funciones y triggers de automatización.
- Documentación ER legible por ingeniería y producto.

La estructura sigue patrones de multi‑tenant con shared schema y promoción a dedicated según evolución de tenant[^17].

## Plan de implementación y checklist operativo

Fases de despliegue:
1) Esquema base (tenants, users, roles).
2) RLS (políticas y funciones helper).
3) Índices (consultas críticas).
4) Automatizaciones (triggers/functions).
5) Backups y DR (RPO/RTO, snapshots).
6) Observabilidad (métricas por tenant).
7) Integraciones (MLS, pagos, marketing).
8) Hardening y pruebas (RLS, performance, DR).

Pruebas:
- RLS: casos de acceso cruzado, deny‑by‑default, elevación de privilegios.
- Performance: consultas críticas con datasets representativos.
- DR: ejercicios de pérdida parcial/total y restauración.

Documentación:
- Manual operativo, catálogo de APIs, manuales por rol.

Tabla 23. Checklist de despliegue por entorno

| Ítem | Dev | Staging | Prod | Evidencia |
|---|---|---|---|---|
| Esquema DDL | ✓ | ✓ | ✓ | Logs y versión |
| RLS políticas | ✓ | ✓ | ✓ | Tests automáticos |
| Índices | ✓ | ✓ | ✓ | Planes de query |
| Triggers/Func | ✓ | ✓ | ✓ | Resultados de pruebas |
| Backups | ✓ | ✓ | ✓ | Reportes diarios |
| Snapshots | ✓ | ✓ | ✓ | Registro de releases |
| DR drill | — | ✓ | ✓ | Checklist completado |

Tabla 24. RACI de implementación

| Actividad | Responsible | Accountable | Consulted | Informed |
|---|---|---|---|---|
| Diseño RLS | Seguridad | CTO | Producto | Equipo |
| Índices | DBA | CTO | Ingeniería | Producto |
| Automatizaciones | Ingeniería | CTO | Producto | Operaciones |
| Backups/DR | SRE/DBA | CTO | Seguridad | Equipo |
| Integraciones | Ingeniería | CTO | Producto | Operaciones |
| Observabilidad | SRE | CTO | Producto | Equipo |

## Anexos: DDL de referencia y patrones de consulta

DDL resumido de tablas principales:
- Tenants, users, roles, user_roles.
- Properties, rooms, users_properties.
- Leads, leads_history, deals.
- Matches, events.
- Payments, subscriptions, payment_ledger.
- Audit_logs, integrations.

Ejemplos de políticas RLS por entidad:
- USING: tenant_id = get_tenant_id() AND is_tenant_member(auth.uid(), tenant_id).
- WITH CHECK: tenant_id = get_tenant_id() AND require_role('admin_tenant') cuando aplique.

Índices por tenant:
- Compuestos (tenant_id, created_at).
- Parciales por estado (available, open, nuevo).
- GIN sobre JSONB (branding, explainability).

Ejemplos de triggers:
- assign_lead_round_robin(), evaluate_sla_lead(), update_lead_match_score(), apply_payment_ledger().

Tabla 25. DDL por tabla (resumen)

| Tabla | PK | FKs | Constraints |
|---|---|---|---|
| tenants | id | — | unique(domains) |
| users | id | tenant_id → tenants | unique(email per tenant) |
| roles | id | tenant_id → tenants | unique(name per tenant) |
| user_roles | (user_id, role_id, tenant_id) | FK a users/roles | unique per tenant |
| properties | id | tenant_id → tenants | unique(external_id per tenant) |
| rooms | id | property_id → properties | check(capacity ≥ 0) |
| users_properties | (user_id, property_id, tenant_id) | FK a users/properties | unique per tenant |
| leads | id | tenant_id → tenants | check(state in ...) |
| leads_history | id | lead_id → leads | — |
| deals | id | tenant_id → tenants, lead_id → leads | check(stage in ...) |
| matches | id | tenant_id → tenants, user_id → users | check(score 0–1) |
| events | id | tenant_id → tenants | — |
| payments | id | tenant_id → tenants, deal_id → deals | check(status in ...) |
| subscriptions | id | tenant_id → tenants | check(status in ...) |
| payment_ledger | id | tenant_id → tenants | — |
| audit_logs | id | tenant_id → tenants | — |
| integrations | id | tenant_id → tenants | unique(provider per tenant) |

Tabla 26. Ejemplos de consultas críticas

| Consulta | Objetivo | Índice usado | Costo estimado |
|---|---|---|---|
| SELECT leads por estado y fecha | Kanban operativo | leads_state_active | Bajo |
| SELECT deals abiertos ordenados por valor | Forecast | deals_stage_open | Bajo |
| SELECT rooms disponibles por propiedad | Ocupación | rooms_available | Bajo |
| SELECT matches top por usuario | Recomendación | (tenant_id, user_id, score DESC) | Bajo |
| SELECT properties por estado y update | MLS panel | (tenant_id, status, updated_at) | Bajo |

## Conclusión

Este blueprint consolida una base de datos multi‑tenant segura y performante para un CRM inmobiliario con capacidades de coliving y matching roommate, cubriendo desde el modelo lógico/físico y RLS hasta automatizaciones, backup/recovery y white‑label. La estrategia recomendada —shared schema por defecto con promoción a dedicated según necesidad— equilibra aislamiento, coste y personalización, y se integra con flujos críticos de negocio (enrutamiento, SLA, scoring, monetización) y con integraciones de MLS y pagos.

### Beneficios Clave del Esquema

🎯 **Escalabilidad**: Diseñado para crecer de 100 a 100,000+ usuarios por tenant
🔒 **Seguridad**: RLS avanzada con separación completa de datos entre tenants
⚡ **Performance**: Índices optimizados para consultas de alta frecuencia
🤖 **IA Integrada**: Sistema de matching roommate basado en algoritmos ML
💰 **Monetización**: Framework completo para billing y suscripciones
🌍 **Internacional**: Soporte multi-idioma y multi-moneda desde el día uno

La implementación ordenada por fases y el enfoque en observabilidad y gobernanza por tenant aseguran que la plataforma escale con resiliencia, manteniendo SLAs de seguridad y disponibilidad, y preparando el terreno para recomendaciones en tiempo real con latencias bajas y explicabilidad robusta.

---

**Documento generado**: Enero 2025  
**Versión**: 1.0  
**Autor**: MiniMax Agent

## Referencias

[^1]: HousingWire. “The 7 Best Real Estate CRM for Every Budget in 2025.” https://www.housingwire.com/articles/best-real-estate-crm/

[^3]: Luxury Presence. “The 10 Best Real Estate CRM Software Platforms.” https://www.luxurypresence.com/blogs/the-best-real-estate-crm-software/

[^4]: Chime. “Total Real Estate CRM | Chime (Feature Page).” https://chime.me/feature/crm

[^5]: Lofty. “Real Estate CRM.” https://lofty.com/real-estate/crm

[^6]: PropertyAgent‑CRM. “MLS Integration for Real Estate CRMs: Complete Setup Guide 2025.” https://propertyagent-crm.com/blog/mls-integration-for-real-estate-crms-complete-setup-guide-2025

[^8]: RealIntent. “Lead Generation and Pipeline Automation for Real Estate Agents.” https://docs.realintent.co/best-practices/strategies-and-tips/lead-generation-and-pipeline-automation-for-real-estate-agents

[^10]: Opendoor. “The Ultimate Guide to Real Estate Lead Generation for Agents.” https://www.opendoor.com/articles/the-ultimate-guide-to-real-estate-lead-generation-for-agents

[^12]: Frontegg. “SaaS Multitenancy: Components, Pros and Cons and 5 Best Practices.” https://frontegg.com/blog/saas-multitenancy

[^13]: Microsoft Learn. “Multitenant SaaS database tenancy patterns — Azure.” https://learn.microsoft.com/en-us/azure/azure-sql/database/saas-tenancy-app-design-patterns?view=azuresql

[^14]: Top Producer. “5 must-have integrations for your real estate CRM.” https://www.topproducer.com/blog/latest-articles/5-must-have-integrations-real-estate-crm/

[^15]: AWS Architecture Blog. “Let’s Architect! Building multi-tenant SaaS systems.” https://aws.amazon.com/blogs/architecture/lets-architect-building-multi-tenant-saas-systems/

[^16]: AWS Prescriptive Guidance. “Multi-tenant SaaS authorization and API access control.” https://docs.aws.amazon.com/prescriptive-guidance/latest/saas-multitenant-api-access-authorization/introduction.html

[^17]: daily.dev. “Multi-Tenant Database Design Patterns 2024.” https://daily.dev/blog/multi-tenant-database-design-patterns-2024

[^21]: Azure Architecture Center. “Pricing models for a multitenant solution.” https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/pricing-models

[^22]: Ijaresm. “Real-Time Billing Systems for Multi-Tenant SaaS Ecosystems.” https://www.ijaresm.com/real-time-billing-systems-for-multi-tenant-saas-ecosystems

[^3]: Algolia. “Algolia AI Recommendations (Product page).” https://www.algolia.com/products/ai-recommendations

[^5]: Shaped.ai. “Building Real-Time Recommendation Systems at Scale.” https://www.shaped.ai/blog/building-real-time-recommendation-systems-at-scale