# Documentación Técnica Integral del CRM SaaS "MoOn"

## Introducción

Este documento proporciona una visión técnica completa del CRM "Move On Together" (MoOn), una plataforma SaaS (Software as a Service) diseñada específicamente para el sector PropTech, con un enfoque en la gestión de propiedades de coliving y la optimización de la experiencia del residente. La arquitectura del sistema es multi-tenant y white-label, lo que permite a los operadores inmobiliarios (los "tenants" de la plataforma) personalizar y utilizar el CRM bajo su propia marca.

El sistema ha sido desarrollado utilizando un stack tecnológico moderno que incluye **React, Vite, TypeScript, y TailwindCSS** para el frontend, y **Supabase** como backend principal, aprovechando sus servicios de base de datos (PostgreSQL), autenticación, edge functions y almacenamiento. El despliegue y la orquestación se gestionan a través de **Coolify**.

**Objetivo del Documento:**

El propósito de esta documentación es servir como una guía centralizada para desarrolladores, administradores de sistemas y equipos de producto. Cubre desde la arquitectura de alto nivel y el diseño de la base de datos hasta guías de despliegue, documentación de APIs y manuales de usuario para los distintos módulos del CRM.

**Filosofía de Diseño:**

El CRM MoOn se ha construido sobre los siguientes principios:

*   **Seguridad por Diseño:** Aislamiento estricto de datos entre tenants mediante Row Level Security (RLS) y un modelo de permisos basado en roles.
*   **Escalabilidad:** Arquitectura diseñada para crecer de forma elástica, soportando desde pequeños operadores hasta grandes carteras de propiedades.
*   **API-First:** Un enfoque que prioriza la definición de APIs para facilitar la integración con servicios externos y la automatización de flujos de trabajo.
*   **Experiencia de Usuario Moderna:** Interfaces intuitivas y atractivas basadas en un sistema de diseño "glassmorphism", priorizando la usabilidad y la accesibilidad.
*   **Observabilidad:** Monitorización y trazabilidad completas para garantizar la fiabilidad del sistema y optimizar los costos operativos (FinOps).

---

## 1. Documentación Técnica del Sistema

### 1.1. Arquitectura General y Componentes

La arquitectura de MoOn se estructura en capas lógicas para asegurar el desacoplamiento, la modularidad y la seguridad.

![Diagrama de Arquitectura Completa](docs/arquitectura/diagrama_arquitectura_completa.png)

*   **Capa de Presentación (Frontend):**
    *   **Aplicación Web (SPA):** Construida con **React**, **Vite** y **TypeScript**. Utiliza **TailwindCSS** y **Shadcn** para un sistema de diseño "utility-first" y componentes accesibles.
    *   **Sistema de Diseño:** Basado en "glassmorphism", proporciona una estética moderna y translúcida. Es personalizable (white-label) a nivel de temas por tenant.
    *   **Estado de la Aplicación:** Gestionado a través de React Context y hooks, con una comunicación directa con el backend de Supabase.

*   **Capa de Backend (Supabase):**
    *   **Base de Datos (PostgreSQL):** El núcleo del sistema. Utiliza un modelo de datos multi-tenant con **Row Level Security (RLS)** para garantizar que cada tenant solo pueda acceder a su propia información.
    *   **Autenticación (Supabase Auth):** Gestiona la identidad de los usuarios, el registro, el login y la emisión de JSON Web Tokens (JWT). Soporta SSO con Google y Microsoft.
    *   **Edge Functions:** Lógica de negocio serverless escrita en Deno/TypeScript. Se utilizan para orquestar flujos de trabajo complejos, procesar webhooks de servicios externos (como Stripe o Twilio) y ejecutar tareas que requieren privilegios elevados.
    *   **Almacenamiento (Supabase Storage):** Almacena de forma segura archivos como documentos de contratos, imágenes de propiedades y avatares de usuario, con políticas de acceso integradas con RLS.
    *   **Realtime:** Proporciona notificaciones en tiempo real para actualizar la interfaz de usuario cuando los datos cambian en el backend (ej. estado de un lead, nuevo mensaje).

*   **Capa de Integraciones (Servicios Externos):**
    *   El CRM se integra con un ecosistema de servicios especializados a través de APIs, orquestados principalmente por las Edge Functions:
        *   **Pagos y Suscripciones:** Stripe
        *   **Comunicaciones:** Twilio (para WhatsApp/SMS), SendGrid (para Email).
        *   **Verificación de Identidad:** Plaid.
        *   **Otros servicios PropTech:** APIs para gestión de utilities, seguros, etc.

*   **Capa de Despliegue y Orquestación (Coolify):**
    *   **Contenedorización:** La aplicación se empaqueta en contenedores Docker para un despliegue consistente.
    *   **CI/CD:** Pipelines automatizados para la integración y el despliegue continuo.
    *   **Orquestación:** Coolify gestiona los servicios, las bases de datos, el escalado y el monitoreo del sistema.

### 1.2. Stack Tecnológico y Dependencias

| Capa      | Tecnología/Servicio        | Propósito                                                                                                         |
| :-------- | :------------------------- | :---------------------------------------------------------------------------------------------------------------- |
| **Frontend** | React, Vite, TypeScript | Construcción de la interfaz de usuario interactiva y tipada.                                                      |
|           | TailwindCSS, Shadcn        | Sistema de diseño "utility-first" y biblioteca de componentes accesibles.                                         |
|           | Recharts                   | Creación de gráficos y visualizaciones para el dashboard analítico.                                               |
| **Backend**  | Supabase (PostgreSQL)      | Base de datos relacional con RLS para aislamiento multi-tenant.                                                   |
|           | Supabase Auth              | Gestión de usuarios, autenticación y autorización basada en JWT.                                                  |
|           | Supabase Edge Functions    | Lógica serverless para webhooks, integraciones y tareas seguras.                                                  |
|           | Supabase Storage           | Almacenamiento de archivos (documentos, imágenes).                                                                |
| **Despliegue** | Coolify                    | Plataforma de auto-hosting para aplicaciones y servicios, gestionando el ciclo de vida del despliegue.            |
|           | Docker                     | Contenedorización de la aplicación para portabilidad y consistencia.                                              |
| **Integraciones** | Stripe                     | Procesamiento de pagos y gestión de suscripciones.                                                        |
|           | Twilio                     | Envío de notificaciones por WhatsApp y SMS.                                                                       |
|           | Plaid                      | Verificación de identidad e ingresos de los inquilinos.                                                           |
|           | SendGrid                   | Envío de correos electrónicos transaccionales y de marketing.                                                     |

### 1.3. Flujo de Datos y APIs

El sistema sigue un modelo de comunicación API-first.

*   **Frontend <> Backend:** El cliente web interactúa con Supabase directamente a través de su librería cliente (`@supabase/supabase-js`). Las consultas a la base de datos están protegidas por RLS, por lo que el frontend solo puede leer y escribir los datos permitidos para el usuario autenticado. Para operaciones complejas o que requieren secretos, el frontend invoca a las **Edge Functions**.

*   **Edge Functions <> Servicios Externos:** Las Edge Functions actúan como un intermediario seguro (BFF - Backend for Frontend). Orquestan llamadas a APIs de terceros (ej. crear una sesión de pago en Stripe), utilizando claves de API que están almacenadas de forma segura como secretos en Supabase.

*   **Webhooks (Externo > Backend):** Los servicios externos notifican al CRM sobre eventos asíncronos (ej. un pago completado en Stripe, un mensaje de WhatsApp recibido en Twilio) a través de webhooks. Estos webhooks son endpoints implementados como Edge Functions, que se encargan de validar la autenticidad de la llamada y procesar el evento.

### 1.4. Estructura del Código y Módulos

El código fuente del frontend, ubicado en el directorio `moon-crm/`, sigue una estructura modular basada en funcionalidades:

```
/src
├── components/   # Componentes UI reutilizables (basados en Shadcn)
├── contexts/     # React Contexts (ej. AuthContext)
├── hooks/        # Hooks personalizados (ej. use-mobile)
├── lib/          # Librerías y clientes (ej. supabase.ts)
├── pages/        # Componentes de página (Dashboard, Leads, Properties, etc.)
├── types/        # Definiciones de tipos TypeScript (ej. database.ts autogenerado)
└── App.tsx       # Componente raíz y enrutador
```

**Módulos Funcionales Principales:**

*   **Dashboard (`Dashboard.tsx`):** Página principal con KPIs y visualizaciones del rendimiento del negocio.
*   **Gestión de Propiedades (`Properties.tsx`):** CRUD para propiedades y habitaciones.
*   **Gestión de Leads y Deals (`Leads.tsx`, `Deals.tsx`):** Pipeline de ventas, desde la captación del lead hasta el cierre del acuerdo.
*   **Gestión de Usuarios (`Users.tsx`):** Administración de usuarios y roles dentro de un tenant.
*   **Matching IA (`Matching.tsx`):** Interfaz para el sistema de recomendación de compañeros de piso.
*   **Pricing y Suscripciones (`Pricing.tsx`):** Página de planes y gestión de la suscripción del tenant.
*   **Autenticación (`Login.tsx`):** Página de inicio de sesión y registro.

---

## 2. README de Deployment en Coolify

Esta sección sirve como guía para desplegar y mantener la aplicación MoOn CRM utilizando Coolify.

### 2.1. Setup Paso a Paso en Coolify

1.  **Preparar el Repositorio:**
    *   Asegúrate de que el código fuente esté en un repositorio de Git (GitHub, GitLab, etc.) al que Coolify tenga acceso.

2.  **Crear un Nuevo Recurso en Coolify:**
    *   En el dashboard de Coolify, selecciona "Create New Resource".
    *   Elige "Application" como tipo de recurso.

3.  **Configurar la Fuente de la Aplicación:**
    *   Conecta Coolify a tu proveedor de Git y selecciona el repositorio `moon-crm`.
    *   Elige la rama que deseas desplegar (ej. `main` para producción).

4.  **Configurar el Build y el Start Command:**
    *   **Build Pack:** Selecciona `Vite` o `Docker`.
    *   **Build Command:** `pnpm build` (o el comando que corresponda a tu gestor de paquetes).
    *   **Start Command:** `pnpm start` o el comando para iniciar el servidor de producción.

5.  **Configurar Variables de Entorno:**
    *   En la sección "Environment Variables", añade las siguientes claves. **NUNCA** guardes valores sensibles directamente en el código.
        *   `VITE_SUPABASE_URL`: La URL de tu proyecto de Supabase.
        *   `VITE_SUPABASE_ANON_KEY`: La `anon_key` pública de tu proyecto de Supabase.
        *   `STRIPE_SECRET_KEY`: Tu clave secreta de Stripe (marcar como "Is Secret").
        *   `STRIPE_PUBLISHABLE_KEY`: Tu clave publicable de Stripe.
        *   `STRIPE_WEBHOOK_SECRET`: El secreto para verificar los webhooks de Stripe (marcar como "Is Secret").
        *   `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`: Credenciales de Twilio (marcar como "Is Secret").

6.  **Configurar el Dominio:**
    *   En la sección "Domains", añade el dominio o subdominio donde se alojará la aplicación (ej. `app.your-proptech.com`). Coolify gestionará automáticamente los certificados SSL/TLS.

7.  **Desplegar:**
    *   Guarda la configuración y haz clic en "Deploy". Coolify comenzará el proceso de build y despliegue.
    *   Puedes monitorear los logs del despliegue en tiempo real desde la interfaz de Coolify.

### 2.2. Variables de Entorno y Configuración

| Variable                 | Descripción                                         | Ejemplo                                           | Secreto |
| :----------------------- | :-------------------------------------------------- | :------------------------------------------------ | :------ |
| `VITE_SUPABASE_URL`      | URL del proyecto de Supabase.                       | `https://[project-id].supabase.co`                  | No      |
| `VITE_SUPABASE_ANON_KEY` | Clave anónima (pública) de Supabase.                | `ey...`                                           | No      |
| `STRIPE_SECRET_KEY`      | Clave secreta de Stripe para operaciones de backend. | `sk_test_...`                                     | Sí      |
| `STRIPE_PUBLISHABLE_KEY` | Clave pública de Stripe para el frontend.           | `pk_test_...`                                     | No      |
| `STRIPE_WEBHOOK_SECRET`  | Secreto para validar la firma de los webhooks.      | `whsec_...`                                       | Sí      |
| `TWILIO_ACCOUNT_SID`     | SID de la cuenta de Twilio.                         | `AC...`                                           | Sí      |
| `TWILIO_AUTH_TOKEN`      | Token de autenticación de Twilio.                   | `...`                                             | Sí      |

### 2.3. CI/CD Pipeline

Coolify se integra de forma nativa con Git para habilitar un flujo de CI/CD sencillo:

*   **Disparador de Despliegue:** Por defecto, cualquier `git push` a la rama configurada (ej. `main`) disparará un nuevo despliegue en Coolify.
*   **Pull Request Previews:** Puedes configurar despliegues de previsualización para cada Pull Request. Coolify creará un entorno temporal con los cambios propuestos, ideal para revisiones de código y QA.
*   **Rollbacks:** Si un despliegue falla o introduce un bug, puedes volver a una versión anterior con un solo clic desde el historial de despliegues en Coolify.

### 2.4. Escalado y Monitoreo

*   **Escalado:**
    *   **Vertical:** Puedes aumentar los recursos (CPU, RAM) asignados a tu aplicación directamente desde el dashboard de Coolify.
    *   **Horizontal:** Para alta disponibilidad y balanceo de carga, puedes aumentar el número de réplicas del contenedor de tu aplicación.

*   **Monitoreo:**
    *   **Logs en Tiempo Real:** Accede a los logs de la aplicación y del sistema directamente desde la interfaz de Coolify para debugging y seguimiento.
    *   **Métricas de Rendimiento:** Coolify proporciona métricas básicas de uso de CPU y memoria.
    *   **Alertas:** Configura alertas (vía email, Slack, etc.) para ser notificado sobre eventos importantes, como fallos en el despliegue o uso elevado de recursos.

Para un monitoreo más avanzado, se recomienda integrar la aplicación con un servicio de observabilidad como **New Relic**, enviando logs y métricas de rendimiento desde la propia aplicación.

---

## 3. Documentación de APIs y Edge Functions

El backend del CRM MoOn se expone a través de una combinación de APIs REST, GraphQL y Edge Functions, todas gestionadas y aseguradas dentro del ecosistema de Supabase.

### 3.1. APIs REST Implementadas

Supabase proporciona automáticamente una API REST para interactuar con la base de datos PostgreSQL. El acceso a esta API está protegido por las políticas de Row Level Security (RLS).

**Principio de Diseño:** El frontend utiliza la librería cliente de Supabase, que a su vez consume esta API REST. Las operaciones CRUD sobre los recursos principales siguen este patrón.

**Endpoints Principales (Ejemplos):**

| Recurso     | Verbo  | Ruta                | Descripción                                    |
| :---------- | :----- | :------------------ | :--------------------------------------------- |
| Propiedades | `GET`  | `/rest/v1/properties` | Obtiene una lista de propiedades.                |
|             | `POST` | `/rest/v1/properties` | Crea una nueva propiedad.                        |
| Leads       | `GET`  | `/rest/v1/leads`      | Obtiene una lista de leads.                      |
|             | `POST` | `/rest/v1/leads`      | Crea un nuevo lead.                              |
| Deals       | `GET`  | `/rest/v1/deals`      | Obtiene una lista de acuerdos comerciales.       |

**Autenticación:** Todas las llamadas a la API REST deben incluir el JWT del usuario en la cabecera `Authorization` como un `Bearer` token. Las políticas de RLS utilizarán este token para filtrar los datos correspondientes al tenant y al rol del usuario.

### 3.2. Edge Functions de Supabase

Las Edge Functions se utilizan para lógica de negocio compleja, orquestación de servicios y cualquier operación que requiera secretos de API.

| Edge Function             | Método | Ruta                               | Descripción                                                                                              |
| :------------------------ | :----- | :--------------------------------- | :------------------------------------------------------------------------------------------------------- |
| `create-subscription`     | `POST` | `/functions/v1/create-subscription`  | Crea una sesión de checkout en Stripe para que un tenant se suscriba a un plan.                            |
| `stripe-webhook`          | `POST` | `/functions/v1/stripe-webhook`       | Recibe y procesa eventos desde Stripe (ej. `payment_intent.succeeded`) para actualizar el estado de las suscripciones. |
| `matching-score`          | `POST` | `/functions/v1/matching-score`       | Calcula y devuelve el puntaje de compatibilidad entre perfiles de roommates, basado en un modelo de IA.         |
| `notifications-dispatcher`| `POST` | `/functions/v1/notifications-dispatcher` | Orquesta el envío de notificaciones a través de Twilio (WhatsApp/SMS) o SendGrid (Email).              |
| `assign-lead`             | `POST` | `/functions/v1/assign-lead`          | Asigna un nuevo lead a un agente siguiendo una lógica de round-robin o basada en reglas.                   |

### 3.3. Webhooks y Integraciones

El sistema está diseñado para ser `event-driven` (dirigido por eventos), utilizando webhooks para la comunicación asíncrona entre servicios.

*   **Webhooks Entrantes:**
    *   **Stripe:** Notifica sobre el estado de pagos, facturas y suscripciones.
    *   **Twilio:** Informa sobre el estado de entrega de los mensajes (enviado, entregado, leído) y recibe mensajes entrantes de los usuarios.
    *   **Plaid:** Notifica cuando un proceso de verificación de identidad o ingresos ha sido completado.

*   **Webhooks Salientes:**
    *   El CRM puede configurarse para enviar webhooks a sistemas externos (ej. un sistema de contabilidad) cuando ocurren ciertos eventos de negocio (ej. un contrato es firmado, una factura es pagada).

**Seguridad de Webhooks:** Todos los endpoints de webhooks deben verificar la firma de la solicitud para asegurar que proviene de la fuente esperada (ej. `Stripe-Signature`).

### 3.4. Autenticación y Autorización

El modelo de seguridad es uno de los pilares del sistema.

*   **Autenticación:**
    *   Gestionada por **Supabase Auth**. Soporta login con email/contraseña, así como SSO (Single Sign-On) con proveedores como Google y Microsoft.
    *   Tras una autenticación exitosa, el sistema emite un **JSON Web Token (JWT)** que contiene la identidad del usuario y `claims` personalizados (como `tenant_id` y `roles`).

*   **Autorización:**
    *   **Control de Acceso Basado en Roles (RBAC):** Se definen roles a nivel de aplicación (`super_admin`, `admin`, `agent`, `owner`, `tenant`). Los permisos de cada rol determinan las acciones que pueden realizar.
    *   **Row Level Security (RLS):** Es la capa de seguridad más importante a nivel de datos. Todas las tablas con información de tenants tienen políticas de RLS que aseguran que una consulta solo devuelva las filas que pertenecen al `tenant_id` del usuario que realiza la petición. **Esto garantiza el aislamiento de datos entre clientes.**
    *   **Protección de APIs:** Los endpoints de API y Edge Functions validan el JWT y los roles del usuario antes de ejecutar cualquier lógica.

---

## 4. Guías de Usuario por Módulo

Esta sección describe las funcionalidades clave de cada módulo del CRM desde la perspectiva del usuario final.

### 4.1. Dashboard Analítico y KPIs

El dashboard es la página de inicio y ofrece una vista de 360 grados del negocio inmobiliario.

*   **Visualización de KPIs:** Widgets personalizables que muestran métricas clave en tiempo real, tales como:
    *   **Ingresos Recurrentes Mensuales (MRR):** Total de ingresos por alquileres y suscripciones.
    *   **Tasa de Ocupación:** Porcentaje de unidades ocupadas vs. disponibles.
    *   **Nuevos Leads:** Número de leads generados en el último periodo.
    *   **Tasa de Conversión:** Porcentaje de leads que se convierten en contratos firmados.
    *   **Tiempo Medio de Cierre:** Días promedio desde que un lead es creado hasta que se cierra el acuerdo.
*   **Gráficos Interactivos:** Gráficos de líneas, barras y circulares (potenciados por Recharts) para analizar tendencias históricas y comparar el rendimiento a lo largo del tiempo.
*   **Filtros por Rol:** La información mostrada se adapta al rol del usuario. Un `agente` ve sus propios KPIs de ventas, mientras que un `admin` o `owner` ve el rendimiento de todo el equipo y del portafolio.

### 4.2. Gestión de Usuarios y Roles

Este módulo, accesible solo para `admin`, permite gestionar el acceso al CRM.

*   **Creación de Usuarios:** Invita a nuevos miembros del equipo a unirse al tenant.
*   **Asignación de Roles:** Asigna roles (`admin`, `agent`, `owner`) a cada usuario para controlar sus permisos.
*   **Gestión de Equipos:** Agrupa usuarios en equipos para facilitar la asignación de leads y la generación de reportes.
*   **Logs de Auditoría:** Registra las acciones importantes realizadas por los usuarios para fines de seguridad y trazabilidad.

### 4.3. Módulo de Propiedades

El inventario central de todas las propiedades gestionadas.

*   **CRUD de Propiedades:** Crea, lee, actualiza y elimina propiedades y sus unidades asociadas (habitaciones, apartamentos).
*   **Galería de Imágenes:** Sube y gestiona fotos de alta calidad para cada propiedad.
*   **Gestión de Amenities:** Define y asigna características a cada propiedad (piscina, gimnasio, etc.).
*   **Estado de Disponibilidad:** Gestiona el estado de cada unidad (`disponible`, `reservada`, `ocupada`, `en mantenimiento`).
*   **Integración MLS/IDX:** Sincroniza automáticamente los listados con los servicios de listado múltiple (MLS) para asegurar que la información esté siempre actualizada.

### 4.4. Sistema de Matching IA

Diseñado para coliving, este módulo ayuda a encontrar los compañeros de piso más compatibles.

*   **Cuestionario de Compatibilidad:** Los potenciales inquilinos completan un cuestionario sobre su estilo de vida, hábitos y preferencias (limpieza, horarios, sociabilidad, etc.).
*   **Algoritmo de Matching:** Un modelo de IA procesa las respuestas y calcula un **puntaje de compatibilidad** entre los perfiles.
*   **Recomendaciones Visuales:** Muestra a los usuarios los perfiles más compatibles, junto con una explicación de los factores clave que contribuyen al puntaje.
*   **Filtros Avanzados:** Permite a los usuarios ajustar sus preferencias y filtrar los resultados para encontrar el match perfecto.

### 4.5. Pipeline de Ventas y Leads

El corazón del CRM para el equipo comercial.

*   **Vista Kanban:** Visualiza y gestiona los `deals` (acuerdos) a través de las diferentes etapas del pipeline de ventas (Nuevo, Contactado, Visita Agendada, Negociación, Cerrado).
*   **Gestión de Leads:** Captura leads desde múltiples fuentes (formularios web, email, etc.) y los centraliza en una única lista.
*   **Asignación Automática:** Asigna nuevos leads a los agentes de forma automática (ej. round-robin).
*   **Seguimiento de Actividades:** Registra todas las interacciones con un lead (llamadas, emails, reuniones) para tener un historial completo.
*   **Alertas y Recordatorios:** Notifica a los agentes sobre tareas pendientes y SLAs (ej. contactar a un nuevo lead en menos de 5 minutos).

### 4.6. Sistema de Contratos y Pagos

Este módulo digitaliza y automatiza el proceso de contratación y facturación.

*   **Generación de Contratos:** Crea contratos de alquiler a partir de plantillas predefinidas, rellenando automáticamente los datos del inquilino y la propiedad.
*   **Firma Electrónica (e-Signing):** Permite a todas las partes firmar documentos de forma digital y segura.
*   **Gestión de Pagos:** Se integra con Stripe para procesar pagos de depósitos y alquileres recurrentes.
*   **Facturación Automática:** Genera y envía facturas automáticamente cada mes.
*   **Portal del Inquilino:** Ofrece a los inquilinos un portal donde pueden ver sus contratos, realizar pagos y descargar facturas.

---

## 5. Estructura de Base de Datos

El diseño de la base de datos es fundamental para la integridad, rendimiento y seguridad del sistema multi-tenant. Se utiliza PostgreSQL a través de Supabase.

### 5.1. Diagrama ER Completo

El siguiente diagrama muestra las relaciones entre las entidades principales del sistema.

![Diagrama Entidad-Relación](docs/base_datos/diagrama_er_principal.png)

**Entidades Principales:**

*   `tenants`: Almacena la información de cada organización cliente (marca, dominio, configuración).
*   `users`: Usuarios del sistema, vinculados a un tenant.
*   `roles` y `user_roles`: Definen los permisos de cada usuario dentro de su tenant.
*   `properties` y `rooms`: El inventario de propiedades y sus unidades.
*   `leads` y `deals`: El pipeline comercial.
*   `matches`: Los resultados del algoritmo de compatibilidad.
*   `subscriptions` y `plans`: Gestiona la suscripción de cada tenant a un plan de precios.
*   `audit_logs`: Registra todas las acciones importantes para fines de auditoría.

### 5.2. Migraciones y Esquemas

La evolución del esquema de la base de datos se gestiona a través de migraciones SQL versionadas, ubicadas en el directorio `supabase/migrations/`.

**Estrategia de Migración:**

*   **Versionado:** Cada cambio en el esquema se realiza en un nuevo archivo de migración con un timestamp, asegurando un historial claro y la capacidad de reconstruir la base de datos desde cero.
*   **Compatibilidad:** Se sigue una estrategia de "expandir y contraer" para cambios no triviales, asegurando que la aplicación siga funcionando durante el proceso de despliegue sin `downtime`.
*   **Entornos:** Las migraciones se aplican y prueban primero en entornos de desarrollo y `staging` antes de ejecutarse en producción.

### 5.3. Políticas RLS (Row Level Security)

RLS es el mecanismo de seguridad clave que garantiza el aislamiento de datos entre tenants.

**Principio Fundamental:** **Denegación por defecto.** Un usuario no puede ver, crear, actualizar o eliminar ninguna fila a menos que una política de RLS se lo permita explícitamente.

**Implementación:**

1.  **Habilitar RLS:** Se habilita RLS en todas las tablas que contienen datos sensibles de los tenants.
2.  **`tenant_id` en todas las tablas:** Cada tabla relevante tiene una columna `tenant_id` que la vincula a una organización.
3.  **Políticas Basadas en JWT:** Las políticas de RLS utilizan una función que extrae el `tenant_id` de los `claims` del JWT del usuario actual.

**Ejemplo de Política RLS para la tabla `leads`:**

```sql
-- Permite a un usuario leer los leads que pertenecen a su tenant.
CREATE POLICY "Enable read access for authenticated users" ON leads
FOR SELECT USING (
  auth.uid() IS NOT NULL AND
  tenant_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'tenant_id')::uuid
);
```

Este patrón se repite para todas las operaciones (SELECT, INSERT, UPDATE, DELETE) y en todas las tablas, asegurando un aislamiento completo y robusto.

![Arquitectura Multi-tenant](docs/base_datos/arquitectura_multitenant.png)

### 5.4. Índices y Optimización

Para garantizar un rendimiento óptimo, especialmente a medida que los datos crecen, se ha implementado una estrategia de indexación cuidadosa.

*   **Índices Compuestos:** Se crean índices en múltiples columnas que se consultan con frecuencia juntas. El más común es `(tenant_id, <otra_columna>)`, ya que casi todas las consultas están filtradas por tenant.
    *   Ejemplo: `CREATE INDEX idx_leads_tenant_status ON leads (tenant_id, status);`

*   **Índices Parciales:** Para tablas muy grandes, se crean índices en subconjuntos de datos que se acceden con mayor frecuencia.
    *   Ejemplo: `CREATE INDEX idx_deals_open ON deals (tenant_id, stage) WHERE stage IN ('open', 'negotiation');`

*   **Índices en Claves Foráneas:** Todas las claves foráneas están indexadas para acelerar las operaciones de `JOIN`.
*   **Análisis de Consultas:** Se utiliza `EXPLAIN ANALYZE` para identificar consultas lentas y optimizar los planes de ejecución de la base de datos.

---

## 6. Troubleshooting y FAQs

### 6.1. Problemas Comunes y Soluciones

*   **Problema:** El usuario no puede ver datos (propiedades, leads, etc.) que deberían estar visibles.
    *   **Causa Probable:** Generalmente es un problema de permisos o de RLS.
    *   **Solución:**
        1.  Verificar que el usuario tiene el rol correcto asignado en el módulo de "Gestión de Usuarios".
        2.  Revisar las políticas de RLS para la tabla en cuestión y asegurarse de que permiten el acceso para el rol y el `tenant_id` del usuario.
        3.  Inspeccionar el JWT del usuario para confirmar que los `claims` (`tenant_id`, `roles`) son correctos.

*   **Problema:** Un despliegue en Coolify falla durante la fase de `build`.
    *   **Causa Probable:** Dependencias faltantes, errores de TypeScript o problemas de configuración.
    *   **Solución:**
        1.  Revisar los logs del `build` en Coolify para identificar el error específico.
        2.  Asegurarse de que todas las dependencias están declaradas en `package.json`.
        3.  Ejecutar el comando `pnpm build` localmente para replicar y depurar el problema.

*   **Problema:** Los webhooks de Stripe no se están procesando.
    *   **Causa Probable:** El secreto del webhook es incorrecto o la Edge Function tiene un error.
    *   **Solución:**
        1.  Verificar que la variable de entorno `STRIPE_WEBHOOK_SECRET` en Coolify coincide con el secreto del endpoint configurado en el Dashboard de Stripe.
        2.  Revisar los logs de la Edge Function `stripe-webhook` en el dashboard de Supabase para buscar errores de ejecución.

### 6.2. Configuración de Entorno de Desarrollo Local

1.  **Instalar Supabase CLI:** Sigue la guía oficial de Supabase para instalar la CLI.
2.  **Iniciar Supabase localmente:**
    *   Desde el directorio raíz del proyecto, ejecuta `supabase start`.
    *   Esto levantará un stack completo de Supabase en Docker, incluyendo la base de datos, Auth y Storage.
    *   La CLI proporcionará las URLs y claves locales (ej. `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`).
3.  **Configurar el frontend:**
    *   Crea un archivo `.env` en el directorio `moon-crm/`.
    *   Añade las variables de entorno locales proporcionadas por la Supabase CLI.
4.  **Aplicar Migraciones:**
    *   Ejecuta `supabase db reset` para aplicar todas las migraciones de la base de datos al entorno local.
5.  **Instalar dependencias y ejecutar:**
    *   Navega a `moon-crm/` y ejecuta `pnpm install` y luego `pnpm dev`.

### 6.3. Debugging y Logs

*   **Logs del Frontend:** Errores de la aplicación React se pueden encontrar en la consola del navegador.
*   **Logs de Edge Functions:** Disponibles en el dashboard de tu proyecto de Supabase, en la sección "Edge Functions".
*   **Logs de la Base de Datos:** Supabase proporciona una interfaz para ver los logs de PostgreSQL y analizar el rendimiento de las consultas.
*   **Logs de Despliegue:** Disponibles en la vista de despliegue de la aplicación en Coolify.

### 6.4. Performance Optimization

*   **Frontend:**
    *   **Bundle Size:** Utiliza herramientas como `vite-bundle-visualizer` para analizar el tamaño del paquete y buscar oportunidades para `code-splitting` (dividir el código).
    *   **Lazy Loading:** Carga componentes y páginas de forma perezosa (con `React.lazy` y `Suspense`) para reducir el tiempo de carga inicial.
    *   **Memoización:** Utiliza `React.memo` para componentes y `useMemo`/`useCallback` para funciones y valores para evitar re-renders innecesarios.
*   **Backend:**
    *   **Optimización de Consultas:** Utiliza `EXPLAIN ANALYZE` en Supabase para identificar consultas lentas y optimizarlas añadiendo los índices adecuados.
    *   **Paginación:** Siempre pagina las consultas que pueden devolver un gran número de resultados.
    *   **Caché:** Para datos que no cambian con frecuencia, considera implementar una capa de caché (ej. en la Edge Function o usando un servicio como Redis).

---

## 7. Anexos y Referencias

### 7.1. Flujos de Datos Visuales

#### Flujo de Matching con IA
![Flujo de Matching con IA](docs/base_datos/flujo_matching_ia.png)

#### Estrategia de Backup y Recuperación
![Estrategia de Backup](docs/base_datos/estrategia_backup.png)

### 7.2. Glosario de Términos

| Término | Definición |
| :--- | :--- |
| **Coliving** | Modelo residencial donde varias personas comparten una vivienda, con áreas comunes y, a menudo, servicios y comunidad gestionados. |
| **CRM** | Customer Relationship Management. Sistema para gestionar las relaciones e interacciones con clientes y clientes potenciales. |
| **Edge Function** | Fragmento de código serverless que se ejecuta en la "periferia" de la red, cerca del usuario, para reducir la latencia. En este proyecto, son funciones Deno/TypeScript en Supabase. |
| **Glassmorphism** | Estilo de diseño de interfaz de usuario caracterizado por fondos translúcidos y desenfocados, creando un efecto de "vidrio esmerilado". |
| **JWT** | JSON Web Token. Un estándar abierto para crear tokens de acceso que afirman una serie de "claims" (datos), como la identidad del usuario y sus permisos. |
| **Multi-tenant** | Arquitectura de software donde una única instancia de la aplicación sirve a múltiples organizaciones clientes (tenants), manteniendo sus datos aislados y seguros. |
| **PropTech** | Property Technology. Sector que utiliza la tecnología y la innovación para optimizar la forma en que se compran, venden, alquilan y gestionan las propiedades inmobiliarias. |
| **RLS** | Row Level Security. Una característica de PostgreSQL que permite controlar el acceso a las filas de una tabla de base de datos basándose en políticas y en las características del usuario que realiza la consulta. |
| **SaaS** | Software as a Service. Modelo de distribución de software donde las aplicaciones están alojadas por un proveedor y se ponen a disposición de los clientes a través de internet. |
| **White-label** | Producto o servicio que puede ser renombrado y revendido por otra empresa bajo su propia marca. |

### 7.3. Referencias y Fuentes de Datos

Esta documentación se ha sintetizado a partir de una serie de documentos de investigación y arquitectura internos, disponibles en el directorio `/docs` del proyecto. A continuación se listan las fuentes externas más relevantes que informaron el diseño y las mejores prácticas del sistema.

*   [Supabase Docs](https://supabase.com/docs)
*   [Stripe Docs](https://stripe.com/docs)
*   [Twilio Docs](https://www.twilio.com/docs)
*   [Plaid Docs](https://plaid.com/docs/)
*   [Coolify Docs](https://coolify.io/docs)
*   [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
*   [Forbes Advisor: Best Real Estate CRM](https://www.forbes.com/advisor/business/software/best-real-estate-crm/)
*   [HousingWire: Best Real Estate CRM](https://www.housingwire.com/articles/best-real-estate-crm/)
