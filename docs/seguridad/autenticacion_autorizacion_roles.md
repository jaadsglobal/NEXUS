# Blueprint de Autenticación, Autorización por Roles y Seguridad Multi‑Tenant con Supabase

## Resumen ejecutivo y objetivos

Este informe técnico-estratégico define el diseño integral de autenticación, autorización y seguridad para un CRM inmobiliario con arquitectura multi‑tenant y capacidades white‑label, utilizando Supabase como plataforma de base de datos y autenticación. El objetivo es proporcionar un modelo de seguridad alineado con los principios de mínimo privilegio, denegación por defecto, defensa en profundidad y trazabilidad completa, de modo que cada organización de cliente (tenant) esté aislada a nivel de datos y de permisos, y que la operación pueda auditarse y escalarse con garantías.

El alcance cubre: integración de Supabase Auth con claims personalizados; definición de roles (super_admin, admin, agent, owner, tenant) y permisos; políticas de Row Level Security (RLS) por tenant; patrones de autorización multi‑tenant y sus trade‑offs; integración de Single Sign‑On (SSO) con Google y Microsoft; gestión de JSON Web Tokens (JWT), refresh y revocación; auditoría y cumplimiento (GDPR, CCPA, SOC 2, PCI DSS) en el contexto inmobiliario; políticas de contraseñas y autenticación multifactor (MFA/2FA); herencia y delegación de permisos; y protección de APIs según OWASP.

Supabase aporta un conjunto sólido de capacidades: autenticación basada en JWT, soporte de RLS en PostgreSQL, y claims estándar y ampliables para representación de identidad y contexto. En combinación con patrones de multi‑tenancy (silo, pool, puente) y un diseño cuidadoso de RBAC (Role‑Based Access Control) con extensiones ReBAC (Relationship‑Based Access Control) para escenarios contextuales, se logra un aislamiento fuerte por tenant y una autorización fina por recurso y acción, evitando la explosión de roles mediante un Policy Decision Point (PDP) central que evalúa políticas de forma consistente en todos los servicios[^1][^10].

Criterios de éxito del programa:
- Seguridad y cumplimiento: asegurar aislamiento por tenant, mínimo privilegio, denegación por defecto, cifrado en tránsito y en reposo, y evidencias de cumplimiento auditables.
- Escalabilidad: soporte de crecimiento por tenant sin degradación, con patrones de tenancy adecuados y observabilidad por tenant.
- Experiencia de usuario y eficiencia operativa: SSO (Google/Microsoft), MFA/2FA, rotación segura de tokens, y flujos de Delegación/Acting que mantengan la productividad sin sacrificar seguridad.
- Trazabilidad completa: auditoría de autenticación, autorización, cambios de rol y operaciones sensibles, con retención y gobernanza adecuadas.

Breve mención de vacíos de información que se deben cubrir en fases posteriores: detalles de revenue share o programas específicos de marketplaces no直接影响n este diseño de seguridad; sin embargo, será necesario confirmar particularidades operativas de SSO con proveedores concretos (p. ej., certificados, mapeos de claims) y residencia de datos por región cuando aplique[^11].

## Contexto y requisitos del CRM inmobiliario multi‑tenant/white‑label

Un CRM inmobiliario gestiona activos críticos: leads, contactos, propiedades, listados ( MLS/IDX), transacciones y documentos. La exposición de estos datos a terceros exige aislamiento riguroso por tenant, trazabilidad por operación y controles de acceso por rol y contexto. La integración MLS/IDX —frecuente en este sector— implica sincronización de listados, estados y cambios de precio, y puede disparar automatizaciones y workflows que operan sobre datos sensibles; todo acceso debe quedar limitado al tenant correspondiente, con RLS y límites de API estrictos[^11].

En un modelo white‑label, el partner (bróker o agencia) comercializa la solución bajo su propia marca, dominios y UI, y puede requerir capacidades de delegación de permisos para equipos internos. La autorización debe contemplar:
- Contexto de tenant: cada recurso y usuario pertenecen a un tenant; cualquier decisión de acceso se ancla en ese contexto.
- Herencia y delegación: owner y admin necesitan delegar tareas a agents, y un super_admin global puede requerir acceso de soporte controlado (break‑glass) solo bajo reautenticación y con trazabilidad completa.

Cumplimiento y privacidad:
- GDPR/CCPA: consentimiento claro, derecho de acceso/rectificación/eliminación, políticas de retención y procesos para solicitudes de titulares;opt‑out y gestión de consentimientos en comunicaciones (email/SMS).
- SOC 2: evidencia de controles de seguridad, disponibilidad, integridad de procesamiento, confidencialidad y privacidad, con trazabilidad de cambios y accesos.
- PCI DSS: si se procesan datos de tarjetas (p. ej., pagos de reserva o comisiones), la plataforma y proveedores deben cumplir PCI DSS; en este diseño se asumen procesadores de pago externos para minimizar alcance, manteniendo cifrado y segregación de datos de tarjetas mediante el proveedor[^23][^24].

Riesgos específicos:
- Fuga de datos entre tenants por errores de RLS o propagación incorrecta del contexto de tenant.
- Escalamiento lateral de privilegios (role creep), en especial en estructuras grandes y con delegación sin revisión.
- Configuración insuficiente de SSO o de tokens (almacenamiento inseguro, falta de rotación o revocación), que facilitan secuestro de sesión o replay attacks.

## Supabase Auth: integración con custom claims

Supabase Auth emite tokens JWT con claims estándar que representan identidad y contexto de sesión. El diseño propuesto se apoya en esos claims y en la incorporación de claims personalizados para transporte de contexto multi‑tenant, roles y niveles de garantía de autenticación (AAL). Los claims clave y su propósito:

- sub: identificador único del usuario (UUID).
- aud: audiencia (p. ej., authenticated).
- role: rol de Supabase (authenticated, anon, service_role).
- aal: Authenticator Assurance Level (aal1, aal2), útil para gobernar MFA y reautenticación en operaciones sensibles.
- amr: métodos de autenticación (password, totp, oauth, sso/saml, token_refresh, etc.).
- email, phone:联系方式 primarias del usuario.
- is_anonymous: indicador de usuario anónimo.
- session_id: identificador de sesión.
- jti: identificador único del token para trazabilidad y revocación.
- app_metadata/user_metadata: metadatos administrados por la aplicación (roles por tenant, permisos, flags de activación).
- Custom claims: tenant_id, tenant_roles[], roles_permissions{}, delegation (acting_as, actor_id), y otros que habiliten PDP y RLS.

El uso de metadatos y claims personalizados permite asociar al usuario con uno o varios tenants, y con roles y permisos por tenant, manteniendo compatibilidad con RLS y con el flujo de autorización de APIs[^2][^1].

Para clarificar el significado operativo, se propone el siguiente mapa de JWT claims:

Tabla 1. Mapa de JWT claims y su uso operativo

| Claim | Tipo | Propósito operativo |
|---|---|---|
| iss | string | Emisor (Supabase project), valida origen del token |
| aud | string/array | Audiencia (authenticated, anon), valida consumidor esperado |
| exp | number | Expiración del access token; fuerza renovación oportuna |
| iat | number | Marca de emisión; útil para ventanas de validación |
| sub | string (UUID) | Identificador de usuario; base para joins de autorización |
| role | string | Rol de Supabase (authenticated, anon, service_role) |
| aal | string | Nivel de garantía (aal1/aal2); condiciona operaciones sensibles |
| session_id | string | Correlación de sesión; facilita auditoría y detección de anomalías |
| email/phone | string | Contacto verificado; relevante para SSO y recuperación |
| is_anonymous | boolean | Indica sesión anónima; aplica políticas restrictivas |
| jti | string | ID único del token; revocación y tracking por token |
| amr[] | array | Métodos de autenticación; granularidad para reautenticación |
| app_metadata | object | Datos administrados por la app: roles/permisos por tenant |
| user_metadata | object | Preferencias y atributos del usuario (no sensibles) |
| custom: tenant_id | string | Contexto primario de multi‑tenancy; base para RLS |
| custom: tenant_roles[] | array | Roles del usuario por tenant (admin, agent, owner, tenant) |
| custom: roles_permissions{} | object | Mapa de permisos por rol (opcional, derive desde PDP) |
| custom: delegation | object | acting_as, actor_id, scopes, expiración para Delegación/Acting |

Riesgos y mitigaciones:
- Claims inflados o sensibles en JWT: evitar incluir PII o datos estratégicos innecesarios; mantener payload mínimo y cifrado/JWE solo cuando sea imprescindible.
- Validación estricta: verificar iss, aud, exp, nbf, firma (RS256 preferido en escenarios distribuidos), y descartar tokens con valores inesperados.
- Hooks y automatización: Custom Access Token Hooks para inyectar claims tras login/refresh, sincronizando metadatos y context con la base de datos y el PDP[^2].

## Modelo RBAC granular y herencia/delegación de permisos

El modelo RBAC (Role‑Based Access Control) propuesto asigna permisos a roles y roles a usuarios por tenant. Las jerarquías reducen duplicidad: super_admin hereda privilegios administrativos globales; admin hereda permisos operativos de agent y owner; agent y tenant operan con privilegios mínimos sobre leads, propiedades y transacciones, condicionados por pertenencia y contexto.

Principios rectores:
- Menor privilegio: cada rol debe tener solo los permisos necesarios.
- Denegación por defecto: todo permiso debe otorgarse explícitamente.
- Trazabilidad: asignaciones de rol y cambios deben auditarse.
- Revisión periódica: auditoría de privilegios y accesos por tenant.

Para hacer operativo el modelo, se presenta una matriz de permisos por rol y por recurso/acción:

Tabla 2. Matriz de permisos por rol y acción sobre recursos

| Recurso/Acción | super_admin | admin | agent | owner | tenant |
|---|---:|---:|---:|---:|---:|
| Leads: ver (propios/tenant) | Sí (global) | Sí (tenant) | Sí (asignados) | Sí (propios) | Sí (propios) |
| Leads: crear | Sí (global) | Sí (tenant) | Sí (tenant) | Sí (propios) | Sí (propios) |
| Leads: editar | Sí (global) | Sí (tenant) | Sí (asignados) | Sí (propios) | Sí (propios) |
| Leads: eliminar | Sí (global) | Sí (tenant) | No | Sí (propios) | No |
| Propiedades/IDX: ver | Sí (global) | Sí (tenant) | Sí (tenant) | Sí (propios) | Sí (propios) |
| Propiedades/IDX: editar | Sí (global) | Sí (tenant) | Limitado (asignados) | Sí (propios) | No |
| Transacciones: ver | Sí (global) | Sí (tenant) | Sí (asignados) | Sí (propios) | Sí (propios) |
| Transacciones: iniciar/editar | Sí (global) | Sí (tenant) | Limitado (asignados) | Sí (propios) | No |
| Documentos: ver/firmar | Sí (global) | Sí (tenant) | Sí (asignados) | Sí (propios) | Sí (propios) |
| Usuarios/roles (tenant): gestionar | Sí (global) | Sí (tenant) | No | No | No |
| Integraciones (MLS/IDX): configurar | Sí (global) | Sí (tenant) | No | No | No |
| Reportes (tenant): ver | Sí (global) | Sí (tenant) | Sí (operativos) | Sí (propios) | Sí (propios) |
| Exportaciones masivas | Sí (global) | Sí (tenant) | No | Sí (propias) | No |
| Auditoría: ver | Sí (global) | Sí (tenant) | No | Sí (propios) | No |

Herencia y delegación:
- admin hereda capacidades de agent y owner para facilitar gestión de equipos y soporte operativo.
- owner y tenant disponen de acceso granular a sus propios recursos, con prohibición explícita de acceso cruzado.
- Delegación/Acting: owner/admin pueden delegar temporalmente un subconjunto de permisos a un agent mediante un objeto “delegation” en el token o registro PDP, con alcance, expiración y trazabilidad.
- Evitar explosión de roles: extender RBAC con ReBAC cuando la autorización dependa de relaciones (p. ej., acceso a un documento porque el usuario es editor de la carpeta/propiedad), y mantener un PDP central para consistencia entre servicios[^18][^13].

Delegación/Acting: límites y seguridad
- Alcance: permisos estrictamente necesarios, por recurso y acción.
- Duración:TTL corto (horas/días), con renovación explícita y consentimiento del delegante.
- Auditoría: registrar actor, beneficiario, scope, inicio/fin y operaciones realizadas.
- Revocación: posible en cualquier momento, con invalidación inmediata del alcance delegado en PDP y en tokens emitidos.

## Row Level Security (RLS) por tenant en Supabase

RLS es la defensa en profundidad que garantiza que cada consulta devuelva únicamente filas del tenant del usuario. Se habilita RLS en todas las tablas con datos de tenant y se definen políticas por operación (SELECT, INSERT, UPDATE, DELETE). Las condiciones de RLS se apoyan en claims (tenant_id, tenant_roles[]) y en funciones utilitarias de PostgreSQL que leen los claims de la sesión actual.

Patrón base:
- Añadir columna tenant_id a cada tabla de datos.
- Extraer tenant_id del JWT (request.jwt.claims) y compararlo con la columna tenant_id en las condiciones USING/WITH CHECK.
- Considerar owner_id cuando aplique (propiedad específica del usuario).

Ejemplo de política por operación (ilustrativa):
```
CREATE POLICY rls_leads_select
ON leads
FOR SELECT
TO authenticated
USING (
  tenant_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'tenant_id')::uuid
);

CREATE POLICY rls_leads_insert
ON leads
FOR INSERT
TO authenticated
WITH CHECK (
  tenant_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'tenant_id')::uuid
);

CREATE POLICY rls_leads_update
ON leads
FOR UPDATE
TO authenticated
USING (
  tenant_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'tenant_id')::uuid
)
WITH CHECK (
  tenant_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'tenant_id')::uuid
);

CREATE POLICY rls_leads_delete
ON leads
FOR DELETE
TO authenticated
USING (
  tenant_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'tenant_id')::uuid
);
```

Mapa resumido de políticas por tabla y operación:

Tabla 3. Plantillas de RLS por operación y tabla

| Tabla | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| leads | tenant_id = claim.tenant_id | tenant_id = claim.tenant_id | tenant_id = claim.tenant_id | tenant_id = claim.tenant_id |
| properties | tenant_id = claim.tenant_id | tenant_id = claim.tenant_id | tenant_id = claim.tenant_id | tenant_id = claim.tenant_id |
| transactions | tenant_id = claim.tenant_id | tenant_id = claim.tenant_id | tenant_id = claim.tenant_id | tenant_id = claim.tenant_id |
| documents | tenant_id = claim.tenant_id | tenant_id = claim.tenant_id | tenant_id = claim.tenant_id | tenant_id = claim.tenant_id |

Pruebas:
- Confirmar que usuarios de un tenant no ven filas de otro (intentos de cross‑tenant deben devolver vacío).
- Verificar índices en tenant_id para rendimiento bajo cargas elevadas.
- Revisar conflictos entre políticas PERMISSIVE y RESTRICTIVE; preferir claridad (una política por operación) y pruebas de caja negra con usuarios de diferentes tenants[^4][^5][^7].

## Patrones de autorización multi‑tenant

El aislamiento por tenant exige elegir un patrón de tenancy acorde al perfil de clientes y requisitos de seguridad/compliance. Patrones comunes: silo (aislamiento fuerte por DB/schema), pool (shared schema con aislamiento lógico), puente (compartición controlada en escenarios específicos) e híbrido (movilidad entre silo/pool segúntenant). La decisión sopesa aislamiento, coste, personalización y complejidad operativa.

Tabla 4. Comparativa de patrones de multi‑tenancy

| Patrón | Aislamiento | Coste | Personalización | Complejidad | Cuándo usar |
|---|---|---|---|---|---|
| Silo (DB/schema separada) | Alto | Medio‑alto | Alta | Media | Tenants con requisitos de seguridad/compliance elevados |
| Pool (shared schema) | Bajo (lógico) | Bajo | Baja | Baja | Many tenants homogéneos; priorizar eficiencia |
| Puente (shared controlado) | Medio | Medio | Media | Alta | Casos de colaboración inter‑tenant (excepcionales) |
| Híbrido (movilidad) | Medio‑alto | Medio | Media‑alta | Alta | Equilibrar coste y aislamiento a escala[^10][^11][^9] |

Propagación del contexto de tenant:
- Extraer tenant_id del JWT en la capa de aplicación/API y establecer GUCs (Granular User Configuration) de PostgreSQL al iniciar la sesión (p. ej., request.jwt.claims) para que RLS los consuma.
- Aislar datos y logs por tenant, con observabilidad y FinOps por tenant para costeo y SLOs.

RBAC vs ABAC vs ReBAC:
- RBAC es suficiente para la mayoría de permisos por rol y recurso, pero puede crecer en complejidad; ReBAC añade granularidad basada en relaciones (propiedad, pertenencia a equipos/proyectos), reduciendo la necesidad de roles por combinación.
- Un PDP central evalúa políticas y relaciones, evita inconsistencias entre servicios y facilita auditoría y evolución del modelo[^13].

## Integración SSO (Google, Microsoft) y provisión de usuarios

El CRM debe soportar SSO mediante OpenID Connect (OIDC) y SAML para Google Workspace y Microsoft Entra ID (Azure AD). El mapeo de atributos desde el IdP a Supabase se realiza vía app_metadata/user_metadata, incluyendo tenant_id, roles por tenant y el Authenticator Assurance Level (AAL) cuando el IdP aplique MFA.

Pasos generales:
- Registrar la aplicación en el IdP (Google/Microsoft), configurar redirect URIs y certificates.
- Establecer OIDC/SAML con mapeos: email, name, tenant_id, roles, groups.
- Usar JIT (Just‑In‑Time) provisioning para crear usuarios en el primer login; sincronizar roles y membresías de tenant mediante SCIM cuando se requiera gobernanza más estricta.
- Gobernar claims: validar issuer, audience y emr; denegar si faltan atributos críticos.

Tabla 5. Mapa de atributos IdP → Supabase (ejemplo)

| IdP (Google/Microsoft) | Supabase (Auth/Metadata) | Notas |
|---|---|---|
| email | email | Debe estar verificado en el IdP |
| name | user_metadata.name | Display name |
| tenant_id (custom) | app_metadata.tenant_id | Identifica el tenant |
| groups/roles | app_metadata.tenant_roles[] | Asignación de roles por tenant |
| groups/admin | app_metadata.is_admin (flag) | Opcional, para super_admin |
| aal (IdP MFA) | aal | Si IdP garantiza MFA, set aal2 |

Consideraciones:
- Reautenticación para operaciones sensibles: exigir aal2 (MFA) para cambiar roles, eliminar datos o exportar información masiva.
- Roles y límites: documentar roles del IdP vs roles de aplicación, evitando escalado inadvertido de privilegios. Google Workspace Admin y Microsoft Entra ID soportan SAML/OIDC y flujos de federación con claims claros[^26][^27][^28].

## Gestión de JWT y estrategias de refresh/revocación

La seguridad de tokens es esencial para evitar secuestro de sesión y replay. El diseño propone access tokens de vida corta (minutos) y refresh tokens con rotación y detección de reuso. Se almacenan tokens en cookies HTTP‑only con flags secure/sameSite, evitando localStorage para mitigar XSS.

Ciclo de vida:
- Emisión: access token (short‑lived) y refresh token (long‑lived, de un solo uso efectivo tras rotación).
- Rotación: cada refresh emite un nuevo par de tokens; si un refresh previo se reusa, se invalida toda la familia y se fuerza reautenticación.
- Revocación: listas de revocación por jti/issuer en caché distribuida (p. ej., Redis) con TTL; o invalidación por versión de token por usuario (tokenVersion).
- Firma: RS256 (clave privada para firmar, pública para verificar) preferible en sistemas distribuidos y microservicios; HS256 solo con secreto compartido si la topología lo permite.

Tabla 6. Duración recomendada y almacenamiento por tipo de cliente

| Cliente | Access token | Refresh token | Almacenamiento | Notas |
|---|---|---|---|---|
| SPA (React/Next) | 5–15 min | 7–14 días (rotación) | Cookies HTTP‑only (secure, sameSite=strict) | Rotación + detección de reuso; evitar localStorage |
| Web server (SSR) | 5–15 min | 7–14 días (rotación) | Cookies HTTP‑only (secure, sameSite=lax/strict) | Refresco silencioso; protección CSRF |
| Móvil | 5–15 min | 7–14 días (rotación) | Almacenamiento seguro (Keychain/Keystore) | Rotación; monitoreo de anomalías |
| Servicios (machine‑to‑machine) | N/A | N/A (Client Credentials) | Tokens por servicio (短期) | No usar refresh; scopes mínimos[^3][^16][^17] |

Revocación distribuida y protección:
- Registrar jti, issuer y audiencia en logs para correlación; nunca registrar tokens completos.
- Usar encabezados estándar (Cache‑Control, HSTS) y CORS restrictivo para proteger el transporte.
- Invalidar tokens tras eventos de riesgo: cambio de contraseña, recuperación de cuenta, sospecha de brecha[^17][^25][^3].

## Auditoría de seguridad, privacidad y cumplimiento

La trazabilidad exige registrar eventos de autenticación, autorización, cambios de configuración y operaciones sensibles, con retención y gobierno por tenant. Los logs deben sanitizarse (evitar PII y tokens completos), firmarse o encadenarse para detección de manipulación, y disponibilizarse para monitoreo y alertas en tiempo real.

Eventos mínimos:
- Autenticación: login/refresh/logout, método (password, oauth, totp, sso/saml), resultado y IP/dispositivo.
- Autorización: PDP decisiones permit/deny, claims evaluados, recurso y acción.
- Cambios de roles y permisos: quién, qué, cuándo, motivo.
- Operaciones sensibles: exportación masiva, eliminación en lote, cambios de políticas de RLS, creación/edición de integraciones.
- Gestión de tokens: emisión, rotación, revocación (jti, causa).
- Respuesta a incidentes: triggers y playbooks, evidencias de notificación.

Mapa de eventos → campos y retención:

Tabla 7. Auditoría: eventos, campos y retención

| Evento | Campos mínimos | Retención (sujeta a GDPR/CCPA) | Evidencia |
|---|---|---|---|
| Login/SSO | user_id, tenant_id, amr, timestamp, ip, user_agent | 12–24 meses | Logs de Auth/IdP |
| PDP decisión | user_id, tenant_id, resource, action, decision, policy_id | 12–24 meses | PDP + API logs |
| Cambio de rol | actor_id, target_id, rol anterior/nuevo, motivo | 24 meses | Panel admin + auditoría |
| Rotación/Revocación | jti, user_id, causa, timestamp | 12–24 meses | Auth logs + caché |
| Export/Eliminación | user_id, tenant_id, scope, volumen | 24 meses | API + BD logs |
| Config RLS | admin_id, diffs políticas | 24 meses | Control de cambios |

Cumplimiento:
- GDPR/CCPA: consentimiento, opt‑out, DSAR (acceso/rectificación/eliminación) con SLA definido; políticas de retención y residencia de datos según jurisdicción del tenant.
- SOC 2: controles y evidencias de seguridad, disponibilidad, integridad, confidencialidad y privacidad; auditorías periódicas.
- PCI DSS: si se procesan pagos, delimitar alcance técnico y responsabilidades; preferir proveedores conformes (p. ej., Stripe) y cifrado extremo a extremo[^23][^24].

## Políticas de contraseñas y MFA/2FA

Las políticas deben alinearse con NIST SP 800‑63B y OWASP: longitud mínima de 8 caracteres con MFA y 15 sin MFA, permitir cualquier carácter (incluyendo Unicode y espacios), evitar cambios periódicos forzados, y bloquear contraseñas comunes/filtradas. MFA (TOTP, WebAuthn/passkeys, SMS bajo restricciones) debe ser obligatorio para roles sensibles (super_admin, admin, owner) y opcional pero incentivado para agents y tenants.

Autenticación adaptativa:
- Señales: ubicación, IP, dispositivo, sensibilidad de la operación.
- Acciones: requerir MFA adicional, challenge adicional, bloqueo temporal, o denegación.
- Reautenticación para operaciones sensibles: cambio de contraseña/email, edición de roles, exportaciones masivas, eliminación de datos[^8][^19][^20].

Tabla 8. Matriz de requisitos de autenticación por rol y sensibilidad

| Rol | Contraseñas (mín.) | MFA (mín.) | Reautenticación | Notas |
|---|---|---|---|---|
| super_admin | 15 sin MFA / 8 con MFA | Obligatoria (TOTP/WebAuthn) | Siempre (operaciones sensibles) | Break‑glass con aal2 y auditoría |
| admin | 15 sin MFA / 8 con MFA | Obligatoria (TOTP/WebAuthn) | Cambios roles, RLS, exports | PoLP estricto |
| agent | 15 sin MFA / 8 con MFA | Recomendada | Exports, accesos críticos | Incentivos para adopción |
| owner | 15 sin MFA / 8 con MFA | Obligatoria | Transacciones, documentos | Datos propios y equipo |
| tenant | 15 sin MFA / 8 con MFA | Recomendada | Cambios de email/contraseña | Gestión de su información[^8][^19][^20] |

## API Security: diseño y protección

La protección de APIs sigue las guías OWASP: HTTPS obligatorio, control de acceso por endpoint, validación estricta de entrada, tipos de contenido, restricción de métodos, rate limiting, encabezados de seguridad y manejo de errores sin filtración de detalles internos.

Buenas prácticas:
- Validación de JWT: verificar firma, iss, aud, exp, nbf; rechazar tokens incompletos o inesperados.
- Rate limiting por usuario/tenant/IP para prevenir abuso; devolver 429 Too Many Requests y aplicar sanciones por violaciones.
- CORS restrictivo: allowlist de orígenes; denegar por defecto.
- Sanitización de entradas y parámetros; límites de tamaño; rechazar 413 Payload Too Large.
- Errores con códigos genéricos; registrar internamente sin exponer stack traces.
- Encabezados de seguridad: Strict‑Transport‑Security, X‑Content‑Type‑Options: nosniff, Content‑Security‑Policy: frame‑ancestors 'none', Cache‑Control: no‑store[^25][^21][^22].

Tabla 9. Checklist de seguridad API por endpoint

| Control | Descripción |
|---|---|
| Autenticación | JWT válido, firma y claims verificados |
| Autorización | PDP y RLS confirman permiso por tenant y rol |
| Rate limiting | Límites por usuario/tenant/IP; 429 en exceso |
| Validación de entrada | Tipos, rangos, formatos; sanitización |
| Tipos de contenido | Accept/Content‑Type explícitos; 415/406 en errores |
| Métodos HTTP | Allowlist por endpoint; 405 Method Not Allowed |
| CORS | Restrictivo; deny‑by‑default |
| Errores | Mensajes genéricos; no revelar detalles |
| Encabezados | HSTS, X‑Content‑Type‑Options, CSP, Cache‑Control |
| Logging | Eventos y errores sin PII ni tokens completos[^25][^21][^22] |

## Plan de implementación y hoja de ruta

Fase 1 (Fundaciones): aislar datos por tenant con RLS, definir RBAC/PDP, establecer políticas base de passwords/MFA, y configurar Auth con claims personalizados. Preparar observabilidad y auditoría por tenant.

Fase 2 (SSO/MFA/Tokens): integrar Google/Microsoft (OIDC/SAML), activar MFA obligatorio por rol, implementar rotación/revocación de tokens y almacenamiento seguro.

Fase 3 (Compliance/Operación): completar auditoría de eventos, retención, procedimientos de DSAR, y pruebas de seguridad (pen tests, pruebas de RLS, pruebas de SSO).

Fase 4 (Escalado/FinOps): optimizar rendimiento de RLS, monitorear coste por tenant, aplicar límites de API y políticas de rate limiting.

Tabla 10. Hoja de ruta por hitos, entregables y criterios de éxito

| Fase | Hitos | Entregables | Criterios de éxito |
|---|---|---|---|
| 1 | RLS + RBAC + PDP | Políticas RLS por tabla; matriz de permisos; PDP | Tests RLS pasan; denegación por defecto efectiva |
| 2 | SSO + MFA + Tokens | OIDC/SAML configurados; rotación/revocación; cookies HTTP‑only | Login con SSO; MFA para roles sensibles; no hay replay |
| 3 | Auditoría + Compliance | Catálogo de eventos; retención; DSAR; pruebas | Evidencias SOC 2; respuestas DSAR en SLA |
| 4 | Rendimiento + FinOps | Índices RLS; dashboards por tenant; rate limiting | p95 estable; coste por tenant visible; abuso mitigado[^11][^10][^8] |

## Anexos: esquemas SQL, políticas de ejemplo y checklists

Esquema de tablas RBAC (simplificado, ilustrativo):
```
-- users
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- tenants
CREATE TABLE tenants (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- roles
CREATE TABLE roles (
  id UUID PRIMARY KEY,
  name TEXT UNIQUE NOT NULL -- super_admin, admin, agent, owner, tenant
);

-- permissions
CREATE TABLE permissions (
  id UUID PRIMARY KEY,
  resource TEXT NOT NULL,    -- leads, properties, transactions, documents
  action TEXT NOT NULL,      -- read, create, update, delete
  scope TEXT                 -- own, tenant, global
);

-- role_permissions
CREATE TABLE role_permissions (
  role_id UUID REFERENCES roles(id),
  permission_id UUID REFERENCES permissions(id),
  PRIMARY KEY (role_id, permission_id)
);

-- user_roles (por tenant)
CREATE TABLE user_roles (
  user_id UUID REFERENCES users(id),
  tenant_id UUID REFERENCES tenants(id),
  role_id UUID REFERENCES roles(id),
  PRIMARY KEY (user_id, tenant_id, role_id)
);
```

Ejemplos de políticas RLS por operación (ver sección RLS). Índices recomendados: tenant_id en todas las tablas de datos; índices compuestos por (tenant_id, owner_id) cuando aplique.

Checklists de seguridad:
- Autenticación: políticas de contraseñas, MFA por rol, reautenticación en operaciones sensibles, mensajes de error genéricos.
- Tokens: access tokens de corta vida, refresh con rotación y detección de reuso, cookies HTTP‑only, verificación de firma y claims.
- API: validación de entrada, rate limiting por usuario/tenant/IP, CORS restrictivo, encabezados de seguridad, manejo de errores seguro.
- Auditoría: catálogo de eventos, retención por tenant, sanitización de logs, evidencia y alertas en tiempo real.

## Consideraciones finales y brechas de información

El diseño proporciona una base robusta para autenticación y autorización en un CRM inmobiliario multi‑tenant/white‑label con Supabase. Persisten vacíos de información que deben resolverse en la fase de implementación: residencia de datos por región (requerida por algunos clientes/regiones), requisitos exactos de integraciones IDX/MLS y sus políticas de seguridad, configuración detallada de SSO con certificados/claims propietarios, y lineamientos de retención y gobierno de logs por jurisdicción. Además, la selección del patrón de multi‑tenancy definitivo debe alinearse con la segmentación de clientes y las necesidades de aislamiento y personalización de cada tenant[^11].

---

## Referencias

[^1]: Supabase. “Auth | Supabase Docs.” https://supabase.com/docs/guides/auth  
[^2]: Supabase. “JWT Claims Reference | Supabase Docs.” https://supabase.com/docs/guides/auth/jwt-fields  
[^3]: Supabase. “Custom Access Token Hooks | Supabase.” https://supabase.com/docs/guides/auth/auth-hooks/custom-access-token-hook  
[^4]: Supabase. “Row Level Security | Supabase Docs.” https://supabase.com/docs/guides/database/postgres/row-level-security  
[^5]: Supabase. “Authorization via Row Level Security | Supabase Features.” https://supabase.com/features/row-level-security  
[^7]: AntStack. “Multi‑Tenant Applications with RLS on Supabase (Postgres).” https://www.antstack.com/blog/multi-tenant-applications-with-rls-on-supabase-postgress/  
[^8]: OWASP. “Authentication Cheat Sheet.” https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html  
[^9]: Permit.io. “Best Practices for Multi‑Tenant Authorization.” https://www.permit.io/blog/best-practices-for-multi-tenant-authorization  
[^10]: AWS. “Let’s Architect! Building multi‑tenant SaaS systems — AWS Architecture Blog.” https://aws.amazon.com/blogs/architecture/lets-architect-building-multi-tenant-saas-systems/  
[^11]: AWS. “SaaS Tenant Isolation Strategies (Whitepaper).” https://d1.awsstatic.com/whitepapers/saas-tenant-isolation-strategies.pdf  
[^12]: Azure. “Multitenant SaaS database tenancy patterns — Azure.” https://learn.microsoft.com/en-us/azure/azure-sql/database/saas-tenancy-app-design-patterns?view=azuresql  
[^13]: AWS Prescriptive Guidance. “Multi‑tenant SaaS authorization and API access control.” https://docs.aws.amazon.com/prescriptive-guidance/latest/saas-multitenant-api-access-authorization/introduction.html  
[^14]: daily.dev. “Multi‑Tenant Database Design Patterns 2024.” https://daily.dev/blog/multi-tenant-database-design-patterns-2024  
[^15]: Auth0. “Refresh Tokens: What Are They and When to Use Them.” https://auth0.com/blog/refresh-tokens-what-are-they-and-when-to-use-them/  
[^16]: Vivek PS. “JWT Security in 2025: Are We Finally Free from Leaks?” https://infosecwriteups.com/jwt-security-in-2025-are-we-finally-free-from-leaks-3552fce24690  
[^17]: Avatier. “Secure Token Management for Modern Enterprise Security.” https://www.avatier.com/blog/jwt-best-practices/  
[^18]: Rohit Kumar. “Designing a Role‑Based Access Control (RBAC) System — A Scalable Approach.” https://medium.com/@07rohit/designing-a-role-based-access-control-rbac-system-a-scalable-approach-441f05168933  
[^19]: NIST. “SP 800‑63B: Digital Identity Guidelines — Authentication and Lifecycle Management.” https://pages.nist.gov/800-63-3/sp800-63b.html  
[^20]: CISA. “Why a Strong Password isn’t Enough: Your Guide to Multifactor Authentication.” https://www.cisa.gov/resources-tools/training/why-strong-password-isnt-enough-your-guide-multifactor-authentication  
[^21]: OWASP. “API4:2019 Lack of Resources & Rate Limiting.” https://owasp.org/API-Security/editions/2019/en/0xa4-lack-of-resources-and-rate-limiting/  
[^22]: OWASP. “REST Security Cheat Sheet.” https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html  
[^23]: PCI Security Standards Council. “PCI DSS Standards.” https://www.pcisecuritystandards.org/standards/  
[^24]: Stripe. “Monetizing payments with Stripe Connect.” https://support.stripe.com/questions/monetizing-payments-with-stripe-connect  
[^25]: MakerKit. “Common Row‑Level‑Security Policies you can apply to your data.” https://makerkit.dev/docs/next-supabase/organizations/row-level-security  
[^26]: Google Workspace Admin Help. “Setting up SSO.” https://support.google.com/a/answer/12032922?hl=en  
[^27]: Microsoft Learn. “Use a SAML 2.0 Identity Provider (IdP) for Single Sign On.” https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-fed-saml-idp  
[^28]: Google Cloud. “Federating GCP with Azure AD: Provisioning and SSO.” https://docs.cloud.google.com/architecture/identity/federating-gcp-with-azure-ad-configuring-provisioning-and-single-sign-on