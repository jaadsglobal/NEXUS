# Blueprint del informe: APIs de servicios para una plataforma PropTech

## Resumen ejecutivo

Una plataforma PropTech moderna debe orquestar datos y transacciones a lo largo de todo el ciclo de vida inmobiliario: desde la，吸引 y selección de prospectos; la incorporación y verificación; la gestión de arrendamientos y cobros; la operación diaria (limpieza, mantenimiento, comunicaciones); hasta el cumplimiento normativo y la analítica. Para hacerlo con resiliencia y escala, el enfoque “API-first” permite componer capacidades especializadas de terceros, manteniendo el core de negocio enfocado en la propuesta de valor.

Nuestra evaluación identifica siete categorías de APIs que, combinadas, cubren las necesidades funcionales y de cumplimiento: servicios básicos (electricidad, gas y agua), seguros, verificación de identidad, pagos, comunicación, verificación de antecedentes y servicios de limpieza/mantenimiento. En cada categoría, existen estándares y proveedores líderes con madurez técnica y footprints globales o regionales relevantes.

- Servicios básicos de utilities: el estándar Green Button (Download My Data y Connect My Data) habilita acceso seguro y estandarizado a datos de consumo de electricidad, gas y agua; UtilityAPI actúa como agregador que automatiza la descarga de facturas y uso, con potencial de extensión a Iniciativas de Recursos de Datos Energéticos Integrados (IEDR) para interoperabilidad a mayor escala[^1][^2][^3][^4][^5][^6].
- Seguros embebidos: Lemonade expone una API REST y un widget para cotizar, crear pólizas y cobrar en flujos de renters y homeowners, integrable en journeys inmobiliarios y de comercio electrónico[^7][^8][^9].
- Verificación de identidad: Plaid integra verificación de documentos, liveness y autenticación bancaria, con métricas reportadas de reducción de procesos manuales y mejoras de conversión, habilitando verificación de ingresos y flujos de caja para decisiones de tenancy[^10][^11][^12].
- Pagos: Stripe aporta una plataforma global con métodos locales, prevención de fraude, plataformas y facturación; PayPal añade alcance de marca y recursos REST (Orders, Payouts, Subscriptions, Webhooks); VoPay ofrece capacidades A2A con verificación bancaria, eLinx y reconciliación nativa orientada a property management; Adyen expone un explorador de APIs para múltiples métodos y flujos omnicanal[^13][^14][^15][^16][^17][^18][^19].
- Comunicación: La API de WhatsApp Business vía Twilio habilita mensajería transaccional y conversacional, plantillas aprobadas, y límites de rendimiento (MPS), con reglas de opt-in y ventanas de servicio de 24 horas[^20][^21][^22][^23].
- Verificación de antecedentes: Plaid permite verificación de ingresos e identidad y datos de flujo de caja, complementando reportes tradicionales; el mercado de screening está sujeto a requisitos regulatorios y fairness que deben incorporarse al diseño[^10][^24][^25].
- Limpieza y mantenimiento: TIDY ofrece una API gratuita para reservar y orquestar profesionales, con webhooks y “pay-as-you-go” sobre su red; la integración PMS debe contemplar automatización de flujos, notificaciones y contabilidad[^26][^27][^28].

Recomendaciones clave:
- Adoptar Green Button y UtilityAPI como base de datos de utilities; iniciar pilotos en regiones con mayor madurez (EE. UU./Canadá) y planificar mapeos por utility y Estado.
- Integrar Lemonade en onboarding de arrendatarios y cierre de operaciones (p. ej., en combinación con pagos de depósito y primeras rentas).
- Consolidar pagos con Stripe como PSP principal y complementarlo con PayPal para preferencias de usuario y VoPay para A2A y reconciliación; mantener Adyen como alternativa estratégica según geografía y métodos locales.
- Habilitar comunicación omnicanal centrada en WhatsApp (Twilio), con gobernanza de plantillas y opt-in, y diseñar fallback a SMS/email.
- Orquestar verificaciones de ingresos e identidad con Plaid, definiendo umbrales de riesgo, revisiones manuales y rutas de dispute; reforzar cumplimiento de fair housing en screening.
- Industrializar la operación de campo con TIDY para limpieza/mantenimiento y enlazar con PMS y contabilidad.

KPIs críticos por categoría:
- Utilities: % propiedades con datos Green Button/UtilityAPI disponibles; latencia de sincronización; ratio de parseo válido; ahorro por gestión energética.
- Seguros: take-rate de embebido; tiempo de emisión; NPS en el punto de venta.
- Identidad: tasa de verificación exitosa (<10s); tasa de fraude detectado/prevenido; conversión de funnel.
- Pagos: aceptación por método; tasa de contracargos; coste por transacción; DSO (days sales outstanding).
- Comunicación: entrega y lectura por canal; opt-in rate; tiempo de respuesta; MPS/throughput por número.
- Antecedentes: tiempo a decisión; discrepancias y disputas; fairness scorecards.
- Limpieza/mantenimiento: lead time de programación; SLA cumplidos; coste por orden; incidencias por mil órdenes.

Riesgos críticos y mitigación:
- Cobertura y fragmentación en utilities (dependencia por región/utility): mitigación con estrategia de datos por región, normalización, y acuerdos con agregadores.
- Gobernanza de plantillas de WhatsApp y opt-in: mitigación con procesos de aprobación y auditoría de consentimientos.
- Sesgos y cumplimiento en screening: mitigación con políticas de fairness, explicabilidad y revisiones manuales.
- Seguridad y privacidad (PCI, AML/KYC, GDPR/CCPA, SOC): mitigación con tokenización, segregación de entornos, retención mínima y evaluaciones de impacto.

Información crítica no disponible (gaps): cobertura geográfica exacta y pricing granular por utility; precios detallados por API de seguros; métricas de precisión por proveedor de identidad; rate cards por país para plantillas de WhatsApp; comparativos de fees/settlement por PSP; disponibilidad de APIs públicas para jardinería/paisajismo; detalle regulatorio por jurisdicción para background checks. Se recomienda cerrar estos gaps mediante diligence de proveedores y pilotos controlados.

## Alcance, metodología y criterios de evaluación

Este informe se centra en siete categorías de APIs imprescindibles para una plataforma PropTech: servicios básicos (electricidad, gas, agua), seguros, verificación de identidad, pagos, comunicación, verificación de antecedentes y servicios de limpieza/mantenimiento. Se ha partido de fuentes públicas verificables (documentación oficial, páginas de producto, blogs técnicos y reportes regulatorios) y de guías de integración para sistemas de gestión de propiedades (Property Management Systems, PMS) que articulan patrones comunes de orquestación.

La evaluación de proveedores sigue criterios de cobertura y disponibilidad geográfica, facilidad de integración (APIs REST, SDKs, componentes UI, entornos sandbox), costos y modelos de precios, cumplimiento y seguridad, y calidad de documentación y soporte. Se ha priorizado el análisis de capacidades con impacto directo en el funnel de tenancy, la resiliencia de cobros y la eficiencia operativa.

Limitaciones: la disponibilidad y detalle de APIs de utilities varía por país, Estado y utility; los precios de APIs de seguros suelen ser comerciales y no públicos; las métricas de precisión (p. ej., tasas de falso rechazo/aceptación) de verificación biométrica no se publican consistentemente; las tarifas de WhatsApp por plantilla difieren por país y categoría; y las condiciones contractuales de PSPs (fees, settlement, contracargos) requieren negociación y documentación específica. Estas brechas informativas se señalan como “information gaps” y se abordarán en la fase de pilotos y contratación.

## Mapa de categorías y proveedores recomendados

La composición óptima de la plataforma PropTech se apoya en una arquitectura de orquestación que consume APIs especializadas por dominio y conserva un core enfocado en reglas de negocio, estados de órdenes y conciliación. La tabla siguiente sintetiza el panorama por categoría.

Para ilustrar el alcance, la siguiente tabla resume el tipo de API, cobertura y casos de uso destacados. Se muestran ejemplos representativos con base en fuentes públicas verificables.

Tabla 1. Panorama por categoría

| Categoría | Proveedor/Estándar | Tipo de API | Cobertura/Disponibilidad (resumen) | Casos de uso destacados |
|---|---|---|---|---|
| Servicios básicos (utilities) | Green Button (DMD/CMD) | Estándar de datos (XML/ESPI) | Iniciativa internacional; presente en EE. UU., Canadá y otros | Acceso estandarizado a datos de consumo eléctrico, gas y agua; autorización cliente |
|  | UtilityAPI | API + agregación | EE. UU. (varía por utility); plataforma de intercambio de datos | Descarga automática de facturas y datos de uso; gestión energética; reembolsos |
| Seguros | Lemonade | REST API + Widget | Mercados activos de Lemonade (varía por línea de negocio) | Cotización y emisión de renters/homeowners en journeys inmobiliarios |
| Identidad | Plaid Identity Verification | API (documentos + liveness) | Global (según partners y cobertura bancaria) | Verificación de identidad en <10s; reducción de fraude; mejora de conversión |
| Pagos | Stripe | REST + UI (Checkout/Elements), plataformas | Global (adquisición local, >135 monedas) | Cobros de alquiler y depósitos; marketplace de servicios; prevención de fraude |
|  | PayPal | REST (Orders, Payouts, Subscriptions), Webhooks | Global (marca y alcance) | Alternativa de checkout; payouts a terceros; suscripciones |
|  | VoPay | API (Verify, eLinx) | Norteamérica (enfoque regional) | A2A con verificación micro-transacción; reconciliación nativa |
|  | Adyen | API (Checkout, methods) | Global (métodos y regiones) | Métodos locales/globales; pay-by-link; omnicanal |
| Comunicación | WhatsApp Business vía Twilio | API (plantillas + mensajes) | Global (según disponibilidad WhatsApp/Meta) | Notificaciones transaccionales, autenticación, promociones; conversacional |
| Antecedentes | Plaid (Income, Auth, CRA) | APIs + reporting | Cobertura según partners financieros | Verificación de ingresos y flujo de caja; informes para tenancy |
| Limpieza/Mantenimiento | TIDY | REST + Webhooks | EE. UU. (red de profesionales y partners) | Reserva y gestión de limpieza/mantenimiento; automatizaciones PMS |

Este mapa orienta la selección y faseo de integración: comenzar con capacidades transversales y de mayor impacto en conversión y riesgo (identidad, pagos, comunicación), y escalar hacia dominios operativos y de datos (utilities, mantenimiento) una vez establecidos los cimientos de cumplimiento y observabilidad.

[^1][^3][^4][^7][^10][^13][^15][^16][^17][^20][^26]

## APIs de servicios básicos: electricidad, gas y agua

El acceso fiable y estandarizado a datos de servicios básicos permite mejoras directas en la operación: reducción de fricción en mudanzas (alta/baja y lectura inicial), estimaciones de consumo para pricing y depósitos, sustentabilidad y cumplimiento, y detección de anomalías. El estándar Green Button y la plataforma UtilityAPI cubren, con enfoques complementarios, la缺口 entre la heterogeneidad de utilities y las necesidades de aplicaciones de negocio.

Green Button articula dos modos: Download My Data (DMD), que permite a los clientes descargar sus datos en formato legible por computadora, y Connect My Data (CMD), que habilita el intercambio autorizado con terceros. Utiliza el estándar ESPI (Energy Service Provider Interface) definido por NAESB y representa la información en recursos XML, simplificando autorización y normalización para múltiples utilities[^1][^2][^3]. UtilityAPI, por su parte, automatiza la recopilación y estandarización de facturas y datos de uso, con potencial de integración IEDR para plataformas que buscan una capa de interoperabilidad extendida[^4][^5][^6].

La principal limitación es la fragmentación: la cobertura, los formatos y los procesos de autorización varían por utility y jurisdicción. Esto exige un mapeo sistemático, validación de esquemas y una estrategia regional de implantación.

### Estándar Green Button (DMD/CMD)

Green Button nace como iniciativa de la industria y autoridades públicas para ofrecer acceso seguro y uniforme a datos de consumo de electricidad, gas y agua. Al representar la información como recursos ESPI en XML y simplificar la autorización del cliente, reduce el coste de integración frente a protocolos heterogéneos y point solutions. Su impacto es directo en aplicaciones de gestión energética para propietarios y administradores de edificios, calculadoras financieras y soluciones de transparencia de consumo[^1][^2][^3].

Tabla 2. Green Button: elementos clave

| Elemento | Descripción |
|---|---|
| Formato de datos | XML estructurado según NAESB REQ.21 (ESPI) |
| Modos | DMD (descarga por el cliente); CMD (conexión autorizada a terceros) |
| Seguridad y autorización | Autorización del cliente, acceso seguro y anónimo según lineamientos |
| Tipos de datos | Electricidad, gas, agua (consumo y eventos asociados) |
| Alcance geográfico | Presencia en EE. UU., Canadá y otras regiones (iniciativa internacional) |

La interpretación práctica es que Green Button no es una “API” en el sentido de endpoints únicos, sino un estándar de intercambio de datos que permite a utilities y terceros construir interfaces compatibles. Para PropTech, esto se traduce en menor esfuerzo de mapeo por utility y mayor calidad de datos en procesos que dependen del consumo (p. ej., estimación de gastos, verificación de hábitos de pago)[^1][^2][^3].

### UtilityAPI como agregador

UtilityAPI opera como plataforma de intercambio de datos, recopilando y estandarizando información de utilities para reducir costes y acelerar la transición energética. Sus capacidades abarcan datos de medidor, facturación, interval data y contabilidad, con casos de uso que incluyen evaluación de sitios, liquidación de mercados, gestión energética y acceso a reembolsos[^4][^5]. El programa IEDR de UtilityAPI indica una dirección de interoperabilidad más amplia, útil para integraciones a escala regional[^6].

Tabla 3. UtilityAPI vs. Green Button

| Aspecto | UtilityAPI | Green Button |
|---|---|---|
| Naturaleza | Plataforma/API con agregación y estandarización | Estándar de datos (ESPI/XML) y modos DMD/CMD |
| Descarga y normalización | Automatizada desde múltiples utilities | Depende de la implementación por utility/tercero |
| Datos soportados | Facturas, uso, interval data, contabilidad | Consumo de electricidad, gas y agua (recursos ESPI) |
| Casos de uso | Gestión energética, reembolsos, evaluación | Apps de energía, transparencia y análisis por terceros |
| Integración | SDKs, endpoints, documentación; sandbox | Construcción sobre ESPI y flujos de autorización del cliente |

Para plataformas PropTech, la estrategia más pragmática es combinar UtilityAPI (para automatización y cobertura operativa) con una capa de mapeo Green Button (para resiliencia y escalabilidad técnica), especialmente en despliegues multirregionales.

[^4][^5][^6]

## APIs de seguros para productos inmobiliarios

El seguro embebido en journeys inmobiliarios mejora conversión, reduce fricción y diversifica ingresos. La API de Lemonade permite integrar cotización, creación de pólizas y cobro para renters y homeowners mediante una API REST personalizable o un widget de incorporación rápida, además de líneas como auto, mascotas y vida a término. La propuesta es idónea para marketplaces inmobiliarios, proptechs de gestión y flujos de commerce relacionados con mudanzas y equipamiento del hogar[^7][^8][^9].

Tabla 4. Lemonade: tipos de integración y funcionalidades

| Tipo de integración | Funcionalidades | Casos de uso |
|---|---|---|
| REST API | Cotización, incorporación de artículos, cobro | Embebido en onboarding de tenancy; comercio (proteger compras) |
| Widget | Integración en minutos con asistente IA | Rápida puesta en marcha; canales sin equipo de ingeniería |

La clave de diseño es el contexto: en el momento de reservar una propiedad o pagar un depósito, ofrecer protección adecuada (p. ej., renters) aumenta el perceived value y mitiga riesgos operativos. El uso de un widget acelera el time-to-market; la API REST otorga control total para experiencias nativas y reglas de negocio específicas[^7][^8][^9].

[^7][^8][^9]

## APIs de verificación de identidad

Una verificación sólida reduce fraude, acelera onboarding y mejora la calidad del funnel. Plaid Identity Verification integra validación de documentos y liveness en tiempos reportados de 10 segundos o menos, con mejoras de conversión de hasta 30% en flujos optimizados; al combinarla con Plaid Auth, se autentican cuentas bancarias y se habilitan pagos ACH, y con Plaid Income y Balance se observa capacidad de pago y estabilidad financiera[^10][^11][^12].

Tabla 5. Capacidades de verificación de Plaid

| Capacidad | Descripción | Impacto |
|---|---|---|
| Documentos + Liveness | Validación de ID y presencia en <10s | Mejora conversión; reduce fraude e identidad sintética |
| Auth (cuentas bancarias) | Autenticación de cuentas y pagos ACH | Habilita cobros de solicitud, depósito y alquiler |
| Income | Verificación de ingresos/empleo en tiempo real | Sustituye documentos estáticos; evalúa capacidad real |
| Balance | Saldos en tiempo real | Reduce overdrafts/devoluciones; mejora cobros |
| Transfer | Pagos ACH automatizados | Reduce coste de pago y fricción operativa |

La integración práctica debe contemplar estados de verificación, rutas de fallback (p. ej., revisión manual), política de retención de datos y alertas de fraude. La combinación de verificación de ingresos y datos de flujo de caja es particularmente útil para perfiles con historiales crediticios limitados (“credit invisibles”) y para mitigar riesgos de impago[^10][^11].

[^10][^11][^12]

## APIs de pagos para PropTech

El mosaico de pagos requiere equilibrio entre aceptación, coste, conversión, conciliación y compliance. Stripe ofrece una plataforma global de pagos con métodos locales, prevención de fraude, plataformas (Connect), facturación y más; PayPal agrega alcance de marca y recursos REST para Orders, Payouts, Subscriptions y Webhooks; VoPay aporta una aproximación “embedded finance” orientada a property management, con verificación de cuentas (micro-transacciones), eLinx para onboarding bancario y reconciliación; Adyen proporciona un portafolio de métodos y APIs testables en su Explorer[^13][^14][^15][^16][^17][^18][^19].

Tabla 6. Comparativa de PSPs (resumen)

| Proveedor | Capacidades | Métodos y alcance | Modelos de precios (referencia) | Casos de uso PropTech | Compliance |
|---|---|---|---|---|---|
| Stripe | Payments, Checkout/Elements, Connect, Billing, Radar | >135 monedas; métodos locales; adquirencia local | Comercial (ver pricing); prevención de fraude integrada | Cobros de alquiler y depósitos; marketplace de servicios; payouts | PCI DSS, SCA/PSD2, herramientas fiscales |
| PayPal | REST (Orders, Payouts, Subscriptions), Webhooks | Global; tarjetas y wallet PayPal | Comercial (consultar documentación) | Alternativa de pago; payouts; suscripciones | OAuth2, políticas de seguridad |
| VoPay | Verify (micro-transacción), eLinx, reconciliación | A2A; integración PMS/ERP/contabilidad | Comercial (contacto ventas) | Cobros A2A, onboarding bancario, conciliación | Segregación de fondos; controles nativos |
| Adyen | API Explorer, métodos globales, pay-by-link | Múltiples métodos y regiones | Comercial (consultar) | Métodos locales/omnicanal; links de pago | Compliance integral |

Criterios de selección: método predominante (ACH, tarjetas, A2A), geografía y adquirencia local, plataformas (marketplace con pagos a terceros), costos (fees, settlement, chargebacks), conciliación (reportes y webhooks), prevención de fraude, soporte y herramientas para marketplaces y facturación recurrente[^13][^14][^15][^16][^17][^18][^19].

[^13][^14][^15][^16][^17][^18][^19]

## APIs de comunicación (WhatsApp Business, Twilio)

La mensajería centrada en WhatsApp mejora engagement y respuesta en el ciclo de arrendamiento y residencia. Twilio facilita el acceso oficial a la API de WhatsApp Business con soporte para plantillas (autenticación, utilidad, marketing), ventanas de servicio de 24 horas, límites de rendimiento (80 MPS por defecto, ampliable) y modelos de precios por conversación (tarifa de Twilio por mensaje y tarifa de Meta por plantilla, variable por país y tipo)[^20][^21][^22][^23].

Tabla 7. Mensajería WhatsApp: capacidades y limitaciones

| Aspecto | Detalle |
|---|---|
| Tipos de mensajes | Plantillas aprobadas (autenticación, utilidad, marketing) y mensajes de forma libre (ventana 24h) |
| Ventana de servicio | 24 horas tras último mensaje entrante del cliente; fuera de ventana, solo plantillas |
| Límites de rendimiento | 80 MPS salientes por defecto; ampliable con aprobación (hasta cientos de MPS) |
| Precios | Pago por conversación; Twilio por mensaje (p. ej., $0.005 USD) y Meta por plantilla (varía por país/categoría) |
| Integración | Webhooks para envío/recepción; registro y aprobación de perfil; plantillas via Console o API |
| Casos PropTech | Confirmaciones de solicitud y contrato, recordatorios de pago, verificaciones, tours y resolución de incidencias |

La gobernanza de plantillas y el opt-in son esenciales: se debe recolectar consentimiento explícito, preferiblemente segmentado por tipo de mensaje, y operar auditoría de opt-outs y preferencias. La orquestación debe definir reglas de fallback (SMS/email) ante rechazo o indisponibilidad de WhatsApp[^20][^21][^22][^23].

[^20][^21][^22][^23]

## APIs de verificación de antecedentes

La verificación de solicitantes suele combinar datos de crédito, ingresos y flujo de caja. Plaid permite validar identidad, verificar ingresos y analizar datos bancarios en tiempo real, con reportes que pueden ser utilizados por Consumer Reporting Agencies (CRA) para decisiones de tenancy; en la práctica, esto reduce procesos manuales y acelera decisiones, con evidencia reportada de reducción de trabajo manual de hasta 70% en ciertos operadores[^10].

Sin embargo, el mercado de background checks está bajo escrutinio regulatorio. Reportes del CFPB destacan riesgos de información inexacta, sesgos y falta de transparencia, lo que obliga a implementar procesos de dispute, corrección y fairness que alineen prácticas con normativas de vivienda justa[^24][^25].

Tabla 8. Flujo de verificación de inquilinos (componentes y compliance)

| Componente | Fuente/Producto | Salida | Consideraciones |
|---|---|---|---|
| Identidad | Plaid Identity Verification | Verificación de documento + liveness | Reducción de fraude; mejora conversión |
| Ingresos | Plaid Income | Datos de nómina/banco en tiempo real | Sustituye W-2; evalúa capacidad real |
| Flujo de caja | Plaid Balance/Auth | Saldos y transacciones | Reduce overdrafts; mejora cobros |
| Reporte | Plaid CRA | Informe de evaluación de inquilino | Transparencia y proceso de disputa |
| Políticas | Fair housing | Reglas de decisión y revisión | Sesgos; explicabilidad; auditoría |

La plataforma debe incorporar logging y auditoría de decisiones, criterios de riesgo consistentes y procedimientos para resolver disputas, evitando filtros opacos que puedan violar normativas locales. Complementos como verificación de historial de arrendamientos o servicios públicos pueden reforzar la evaluación sin sustituir la revisión de fairness[^24][^25].

[^10][^24][^25]

## APIs de servicios de limpieza y mantenimiento

La estandarización de servicios de campo mejora SLA y satisfacción del residente. TIDY expone una API gratuita para reservar y gestionar limpieza y otros servicios del hogar, con autenticación por Bearer token, endpoints para bookings y webhooks de eventos (programado, aceptado, completado), y un modelo “pay-as-you-go” al usar profesionales de su red (uso con profesionales propios es gratuito). Integra con más de 100 sistemas PMS y herramientas de reserva[^26][^27].

La integración PMS debe contemplar automatización de flujos (p. ej., post-checkout, post-mudanza), notificaciones al residente, estados de órdenes de trabajo y sincronización con contabilidad. Las guías de integración de PMS destacan la necesidad de conectividad con herramientas de mantenimiento, programación y reporting, y de seguridad y manejo de errores[^28].

Tabla 9. TIDY: capacidades y endpoints

| Aspecto | Detalle |
|---|---|
| Autenticación | Bearer token (Authorization: Bearer {CUSTOMER_TOKEN}) |
| Endpoints ejemplo | POST /api/v1/bookings (reservas) |
| Webhooks | Eventos de trabajos (programado, aceptado, completado) |
| Modelo de precios | API gratis; red TIDY “pay-as-you-go” por servicio; profesionales propios sin coste |
| Integraciones | >100 PMS y herramientas de reserva |
| Casos de uso | Limpieza de mudanza, turnover, mantenimiento menor; conserjería y seguimiento |

Para jardinería y paisajismo, la evidencia pública de APIs dedicadas es limitada; la práctica recomendable es integrar plataformas del sector con API privada o conectar mediante webhooks/ETL desde herramientas de gestión de field service, priorizando aquellas con integraciones estándar y catálogos de servicios.

[^26][^27][^28]

## Arquitectura de integración y orquestación

Una plataforma PropTech escalable se beneficia de una arquitectura en capas:

- Capa de orquestación: un “bus” de eventos y workflows que coordina procesos entre categorías (onboarding, verificación, pagos, comunicaciones, operaciones).
- Capa de abstracción de proveedores: adaptadores para utilities (Green Button/UtilityAPI), identidad (Plaid), PSPs (Stripe, PayPal, VoPay, Adyen), comunicación (WhatsApp/Twilio) y servicios de campo (TIDY).
- Capa de cumplimiento y seguridad: tokenización, cifrado, segregación de fondos (cuando aplique), manejo de PCI/AML/KYC/GDPR/CCPA, y observabilidad.

La gestión de eventos con webhooks es fundamental: órdenes de verificación, estados de pagos, cambios de booking y plantillas de WhatsApp aprobadas deben fluir hacia el orquestador, que actualiza estados y dispara notificaciones. La idempotencia en llamadas a PSPs previene transacciones duplicadas; la resiliencia se logra con reintentos exponenciales y fallback de canales de comunicación; el versionado de APIs requiere políticas de deprecación y compatibilidades.

Tabla 10. Mapa de flujos de datos y eventos (simplificado)

| Inicio | Evento | Proveedor/API | Acción | Estado |
|---|---|---|---|---|
| Solicitud de arrendamiento | Inicio verificación | Plaid Identity | Verificar documentos + liveness | Identidad verificada / en revisión |
| Aprobación inicial | Evaluar capacidad | Plaid Income/Balance | Analizar ingresos y flujo de caja | Aprobado / rechazado / manual |
| Aprobación final | Cobrar depósito | Stripe/PayPal/VoPay | Crear orden/pago y confirmar | Depósito pagado / fallido |
| Mudanza programada | Reservar limpieza | TIDY | POST booking + webhooks | Programado / aceptado / completado |
| Post-mudanza | Comunicar estado | WhatsApp/Twilio | Enviar plantilla/respuesta | Entregado / leído / fallback SMS |
| Operación continua | Sincronizar utilities | UtilityAPI/Green Button | Descargar factura/uso | Datos disponibles / error parseo |

Este mapa guía el diseño de estados y transiciones, y facilita el monitoreo y auditoría.

[^20][^13][^10][^26]

## Cumplimiento, seguridad y privacidad

La estrategia de cumplimiento debe abarcar múltiples dominios:

- Pagos: Tokenización, cifrado, prevención de fraude y cumplimiento PCI DSS; soporte de autenticación reforzada (SCA/PSD2) y herramientas de cálculo de impuestos donde aplique[^13].
- Identidad/AML/KYC: Verificación de documentos, liveness y monitoreo de riesgo; la combinación con verificación de ingresos reduce la exposición a fraude y mejora decisiones de tenancy[^10].
- Privacidad: GDPR/CCPA y retención mínima de datos personales; se deben definir políticas de borrado y minimización.
- Comunicación: Opt-in explícito para WhatsApp; gestión de preferencias y ventana de 24 horas; auditoría de plantillas y consentimientos[^21].
- Background checks: Transparencia en el uso de datos, derecho de disputa y corrección, y controles de fairness en modelos y reglas de decisión, alineados con guías del mercado y vivienda justa[^24][^25].

Tabla 11. Matriz de cumplimiento por categoría

| Categoría | Norma/regulación | Controles técnicos/organizativos |
|---|---|---|
| Pagos | PCI DSS, PSD2/SCA, fiscalidad | Tokenización, cifrado, prevención de fraude, reportes |
| Identidad | AML/KYC, privacidad | Liveness, validación de documentos, retención mínima |
| Comunicación | Opt-in WhatsApp, privacidad | Consentimiento, plantillas aprobadas, auditoría |
| Antecedentes | Fair housing, transparencia | Políticas de fairness, dispute process, explicabilidad |

La implementación debe incluir evaluaciones de impacto de privacidad, pruebas de penetración, segregación de funciones y registros de auditoría.

[^13][^21][^24]

## Roadmap de implementación y recomendaciones

La secuencia recomendada prioriza impacto en conversión y reducción de riesgo, y construye sobre cimientos de cumplimiento y observabilidad.

- Fase 1: Identidad (Plaid Identity), Pagos (Stripe como PSP principal, con PayPal como alternativa), Comunicación (WhatsApp/Twilio). Objetivo: acelerar onboarding, habilitar cobros y establecer mensajería confiable.
- Fase 2: Seguros embebidos (Lemonade) y Verificación de antecedentes (Plaid Income + CRA). Objetivo: monetización en el punto de venta y decisiones de tenancy más robustas.
- Fase 3: Utilities (UtilityAPI + Green Button) y Limpieza/Mantenimiento (TIDY). Objetivo: eficiencia operativa y analítica energética; industrializar servicios de campo.
- Fase 4: Expansión regional, negociación con PSPs/WhatsApp por país, automatización avanzada de workflows y observabilidad integral.

KPIs por fase: aceptación de pagos (>95% objetivo por método), tiempo a verificación (<10s), conversión del funnel (+10–20% con optimización), SLA de mensajería (>98% entrega), reducción de incidencias de mantenimiento y coste por orden.

Tabla 12. Plan por fases

| Fase | Hitos | Dependencias | Riesgos | Métricas objetivo |
|---|---|---|---|---|
| 1 | Integrar Plaid Identity, Stripe/PayPal, WhatsApp/Twilio | Cuentas developer, plantillas WhatsApp | Aprobación plantillas; opt-in | Conversión +10%; verificación <10s |
| 2 | Añadir Lemonade y Plaid Income/CRA | Contratos seguros; políticas fair housing | Sesgos; pricing | Take-rate seguros >X%; tiempo decisión <60s |
| 3 | Conectar UtilityAPI/Green Button y TIDY | Mapeos por utility; red de profesionales | Cobertura utilities; disponibilidad red | % datos disponibles >Y%; SLA limpieza >Z% |
| 4 | Escalar región y optimizar workflows | Negociaciones comerciales; compliance regional | Variación tarifaria; settlement | Aceptación >95%; DSO reducido |

Recomendación estratégica: mantener un PSP principal (Stripe) para consistencia de datos y prevención de fraude, añadir PayPal por preferencia de usuarios y VoPay para A2A y reconciliación donde el modelo lo requiera. En comunicación, consolidar WhatsApp con gobernanza de plantillas, y en utilities, diseñar una capa de abstracción para minimizar fricción por heterogeneidad.

[^10][^13][^20][^26]

## Apéndices

### Glosario de términos

Tabla 13. Glosario

| Término | Definición |
|---|---|
| Green Button (DMD/CMD) | Estándar para descargar o conectar datos de consumo energético (electricidad, gas, agua) con autorización del cliente[^1] |
| ESPI | Energy Service Provider Interface (NAESB REQ.21), esquema para recursos de datos energéticos[^3] |
| IEDR | Integrated Energy Data Resource, programa para interoperabilidad y compartición de datos energéticos[^6] |
| CRA | Consumer Reporting Agency, entidad que genera reportes de consumidores para decisiones (p. ej., tenancy)[^10] |
| SCA | Strong Customer Authentication, requisito de autenticación reforzada bajo PSD2[^13] |
| MPS | Messages Per Second, límite de rendimiento para mensajes salientes en WhatsApp[^20] |
| DMD | Download My Data, modo de Green Button para descarga por el cliente[^1] |
| CMD | Connect My Data, modo de Green Button para conexión autorizada a terceros[^1] |

### Plantillas de solicitud de acceso a APIs y pruebas de sandbox

- Stripe: alta de cuenta, obtención de claves y activación de productos (Payments, Connect, Billing). Estado y pruebas mediante dashboard y entorno de pruebas[^13].
- PayPal: registro de app, generación de Client ID/Secret, obtención de tokens OAuth2; sandbox para pruebas de Orders, Payouts y Subscriptions[^15].
- VoPay: solicitud de clave API y acceso a sandbox; recipes y asistente de integración[^16][^17].
- TIDY: registro de desarrollador, obtención de Bearer token; documentación de endpoints y webhooks[^26][^27].
- Twilio WhatsApp: auto-registro, configuración de webhook, registro de plantillas y aprobación; estimación de precios y rate cards[^20][^22][^23].

### Checklist de compliance

Tabla 14. Checklist de compliance

| Área | Ítem | Estado |
|---|---|---|
| Pagos | PCI DSS, tokenización, prevención de fraude, SCA |  |
| Identidad | KYC/AML, liveness, minimización de datos |  |
| Privacidad | GDPR/CCPA, retención, borrado |  |
| Comunicación | Opt-in WhatsApp, auditoría de plantillas |  |
| Screening | Fair housing, dispute/corrección, explicabilidad |  |

## Information gaps y siguientes pasos

- Utilities: confirmar cobertura exacta por utility/Estado y costos; realizar pilotos por región.
- Seguros: obtener pricing y SLAs comerciales; definir take-rate objetivo.
- Identidad: solicitar métricas de precisión y auditorías a proveedores; evaluar sesgos y fallback manual.
- WhatsApp: consolidar rate cards por país/categoría; estimar costes por volumen y ventana.
- PSPs: negociar fees, settlement y contracargos; definir estrategia multi-PSP por geografía y método.
- Jardinería/paisajismo: identificar plataformas con API privada o webhooks; priorizar según presencia regional.
- Screening: mapear regulación local y fairness; diseñar políticas de explicabilidad y dispute.

La ejecución de pilotos y diligence contractual cerrará estas brechas y afinar el business case por categoría.

---

## Referencias

[^1]: Green Button Initiative — The standardized way to get your energy usage data. https://www.greenbuttondata.org/
[^2]: U.S. Department of Energy — Green Button. https://www.energy.gov/data/green-button
[^3]: Green Button Developers — ESPI/NAESB resources. https://green-button.github.io/developers/
[^4]: UtilityAPI — Company. https://utilityapi.com/company
[^5]: UtilityAPI Docs — Green Button. https://utilityapi.com/docs/greenbutton
[^6]: UtilityAPI — Integrated Energy Data Resource (IEDR). https://utilityapi.com/docs/utilities/iedr
[^7]: Lemonade Insurance API. https://www.lemonade.com/api
[^8]: Lemonade Launches Insurance API — PR Newswire. https://www.prnewswire.com/news-releases/lemonade-launches-insurance-api-650210233.html
[^9]: FinTech Futures — Lemonade platform now “open to the world” with API. https://www.fintechfutures.com/baas/lemonade-platform-now-open-to-the-world-with-api
[^10]: Plaid — Instant tenant background verification transforms screening. https://plaid.com/resources/fintech/rental-verification/
[^11]: Plaid Identity Verification — Product. https://plaid.com/products/identity-verification/
[^12]: Plaid Income — Product. https://plaid.com/products/income/
[^13]: Stripe — Global payment APIs explained. https://stripe.com/resources/more/global-payment-apis-explained-how-they-work-and-how-to-use-them
[^14]: Stripe Documentation. https://docs.stripe.com
[^15]: PayPal REST API — Developer. https://developer.paypal.com/api/rest/
[^16]: VoPay Blog — Property management solutions: moving rental payments into the future. https://blog.vopay.com/property-management-solutions-moving-rental-payments-into-the-future/
[^17]: VoPay Docs — Getting started. https://docs.vopay.com/docs/getting-started
[^18]: VoPay — API Sandbox. https://vopay.com/api-sandbox/
[^19]: Adyen API Explorer. https://docs.adyen.com/api-explorer/
[^20]: Twilio — WhatsApp Business API channel. https://www.twilio.com/en-us/messaging/channels/whatsapp
[^21]: Twilio — WhatsApp API overview. https://www.twilio.com/docs/whatsapp/api
[^22]: Twilio WhatsApp Pricing. https://www.twilio.com/en-us/whatsapp/pricing
[^23]: WhatsApp Rate Cards — Meta. https://developers.facebook.com/docs/whatsapp/pricing#rate-cards
[^24]: CFPB — Tenant Background Checks Market (2022). https://files.consumerfinance.gov/f/documents/cfpb_tenant-background-checks-market_report_2022-11.pdf
[^25]: Bloomberg — AI-Powered Tenant Screening and Fair Housing concerns. https://www.bloomberg.com/news/features/2024-09-11/ai-powered-tenant-screening-tech-worries-fair-housing-advocates
[^26]: TIDY — Free Cleaning & Home Service API. https://go.tidy.com/developers
[^27]: TIDY — API Introduction. https://help.tidy.com/api-introduction
[^28]: ASD Team — API integration for Property Management Systems. https://asd.team/blog/api-integration-property-management-system/