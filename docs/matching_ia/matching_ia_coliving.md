# Estrategias de matching y IA para coliving: compatibilidad, técnicas, casos y cumplimiento

## Resumen ejecutivo

El auge del coliving y la presión por hacer más eficiente la ocupación en viviendas compartidas han puesto el matching roommate en el centro de la propuesta de valor de plataformas y operadores. El reto es doble: garantizar afinidad real entre compañeros (para convivencia y satisfacción) y optimizar utilización/ocupación (para sostenibilidad económica). La evidencia académica reciente para entornos on-campus muestra que algoritmos basados en similitud (k-Nearest Neighbors, KNN) y enfoques híbridos de grafos (Louvain + Spectral) son dos familias eficaces para agrupar perfiles, con resultados complementarios: KNN alcanza puntuaciones de similitud promedio en torno a 0.72 y mejor利用率 de habitaciones, mientras que los modelos de grafo ofrecen cohesión estructural, con métricas de clustering como Silhouette y Davies–Bouldin reportadas en un estudio aplicado[^1]. Complementariamente, la literatura de recomendación sugiere que combinar técnicas de contenido y colaboración (enfoques híbridos) mitiga problemas de cold-start y sparsity, y permite escalar con señales comportamentales para personalizar recomendaciones[^2][^3]. 

Las implicaciones prácticas son claras: 
- Los operadores de coliving deben construir un score de compatibilidad multi-señal (encuestas + comportamiento + señales contextuales) y gestionarlo en tiempo real para dinamismo del mercado y la demanda; 
- La selección de métricas debe equilibrar precisión técnica (p. ej., nDCG, Precision@k) con métricas de negocio (CTR, conversión, ocupación, tiempos de matching), así como factores de calidad no relacionados con la precisión (diversidad, novedad)[^4]; 
- El cumplimiento del Reglamento General de Protección de Datos (GDPR) no es opcional: requiere licitud, transparencia, minimización y seguridad, junto a flujos de consentimiento y DSAR robustos; 
- La escalabilidad técnica se logra con pipelines de retrieval/ranking, APIs de recomendación con latencia inferior a 20 ms y componentes de streaming y cache para concurrencia alta[^3][^5].

Este informe propone una arquitectura de referencia y un roadmap práctico de 90 días para ejecutar un MVP con scoring adaptativo, real-time scoring, experimentación A/B, y una gobernanza de datos alineada con GDPR. La hoja de ruta está respaldada por casos operativos (SpareRoom, iROOMit) y estándares técnicos y de negocio aplicables.

Información crítica aún limitada en la industria incluye: ausencia de datasets estándar y etiquetados para compatibilidad roommate (la mayoría de estudios usan datos sintéticos), detalles técnicos propietarios de algoritmos y pesos por plataforma, evidencia publicada sobre mejoras de negocio atribuibles al matching en coliving fuera de educación, y la relación precisa entre compatibilidad psicológica y outcomes en coliving a largo plazo. Abordamos estas lagunas con una propuesta de medición rigurosa, un esquema de datos mínimo viable y un plan de experimentación que permita acumular evidencia propia.

## 1. Introducción y alcance

Este informe busca elevar la compatibilidad roommate y la ocupación eficiente como pilares de negocio en coliving, integrando diseño de producto, ciencia de datos y cumplimiento regulatorio. Entiende por “matching roommate” el proceso de emparejar personas para compartir vivienda según afinidades y restricciones operativas; “compatibilidad” como la alineación en hábitos, valores y preferencias de convivencia; “afinidad” como la similitud multi-dimensional capturada por encuestas y señales de interacción; “score de compatibilidad” como una puntuación agregada que guía recomendaciones y decisiones de asignación; y “real-time matching” como la capacidad de actualizar candidatos y rankings en milisegundos a partir de eventos recientes.

El coliving compite en mercados con alta fricción: búsqueda, verificación, confianza, heterogeneidad de perfiles y estacionalidad. La institucionalización del shared rental en ciudades como Ámsterdam muestra un entorno regulado que favorece soluciones operativas con mayor control y escalabilidad[^6]. En 2022, medios generalistas reportaron un resurgimiento del coliving como respuesta al alza de costes de vivienda, con propuestas que van desde “dorms para adultos” hasta formatos híbridos[^7]. 

La investigación sobre roommate matching en educación superior ofrece metodologías transferibles: construcción de datasets (a menudo sintéticos), ingeniería de features, y evaluación con métricas de similitud y clustering[^8]. A partir de esta base, definimos el alcance de este informe: integrar fundamentos algorítmicos (similitud y grafos), técnicas modernas de recomendación (contenido, colaborativa, híbridas), diseño de onboarding y validación psicométrica, arquitectura técnica (APIs, real-time, observabilidad) y un marco de privacidad/GDPR, cerrando con casos prácticos y un plan de ejecución.

## 2. Fundamentos del matching roommate

Los factores de compatibilidad relevantes se agrupan en cinco dominios: valores (p. ej., responsabilidad, confidencialidad), hábitos de vida (limpieza, horarios de sueño, ruido), estilo de vida (socialización, estudio, frecuencia de visitas), ubicación (proximidad a trabajo/estudio, transporte) y economía (presupuesto, hábitos de gasto, puntualidad en pagos). La literatura de UX destaca que los usuarios necesitan explorar hábitos y evaluar confianza, y que los flujos deben reducir fricción y permitir preferencias explícitas en el onboarding[^9]. La psicología aplicada al matching sugiere que cuestionarios y porcentajes de compatibilidad, bien diseñados, pueden mejorar la señal inicial, aunque requieren calibración y revisión continua[^10].

Los modelos algorítmicos convergen en dos líneas: 
- Basados en similitud (vecindarios), que computan distancias o similitudes entre vectores de características y seleccionan los k vecinos más cercanos; y 
- Basados en grafos, que detectan comunidades y partitioning para equilibrar cohesión y capacidad. 

La estabilidad en matching (Gale–Shapley) es relevante cuando hay preferencias bilaterales y restricciones de mercado (two-sided), pero su aplicación directa al ámbito roommate requiere extensiones (p. ej., perfiles y matching estable con preferencias y rechazos), campo que la investigación teórica continúa explorando[^11]. En la práctica, los enfoques de similitud y grafos son los más aplicados en entornos de roommate, tanto off- como on-campus[^1][^8][^12].

### Tabla 1. Mapa de factores de compatibilidad y ejemplos

Para ilustrar el abanico de señales, la siguiente tabla organiza factores clave y ejemplos de preguntas/mediciones. Esta estructura sirve de base para el diseño de encuestas y la ingeniería de features.

| Categoría          | Factor                        | Ejemplo de pregunta/medición                                   |
|--------------------|-------------------------------|----------------------------------------------------------------|
| Valores            | Responsabilidad               | ¿Con qué frecuencia cancelas planes sin avisar? (Likert 1–5)  |
| Hábitos de vida    | Limpieza                      | ¿Cómo valoras el orden común? (1: muy relajado, 5: muy estricto) |
| Hábitos de vida    | Horario de sueño              | ¿Qué hora te acuestas y te levantas habitualmente?             |
| Hábitos de vida    | Ruido                         | ¿Te importa música/TV alta por la noche? (Sí/No/Contextual)   |
| Estilo de vida     | Socialización                 | ¿Con qué frecuencia tienes visitas/amigos en casa?            |
| Estilo de vida     | Estudio/trabajo remoto        | ¿Prefieres silencio o música suave al estudiar?                |
| Ubicación          | Proximidad a trabajo/estudio  | ¿Distancia máxima aceptable? (km o minutos)                    |
| Ubicación          | Transporte                    | ¿Acceso a metro/autobús requerido? (Sí/No)                     |
| Economía           | Presupuesto                   | ¿Rango de alquiler y gastos compartidos que consideras?        |
| Economía           | Hábitos de gasto/pagos        | ¿Prefieres dividir gastos semanal/mensual? ¿Qué herramienta usas? |

Como se observa en la Tabla 1, el diseño de preguntas debe evitar ambigüedad y sesgos de deseabilidad social, combinando escalas Likert, binarias y numéricas. En términos algorítmicos, cada factor se normaliza y pondera para contribuir al score de compatibilidad.

### 2.1 Factores de compatibilidad: definición y medición

La literatura de compatibilidad roommate en entornos universitarios ofrece listas y checklists útiles que cubren limpieza, ruido, horarios, expectativas de convivencia y sensibilidad a alergias[^13][^14][^15]. En estos entornos, las encuestas capturan demografía, hábitos y preferencias, y se utilizan como insumo para matching automatizado. La clave es traducir preguntas a features con buena discriminación y baja colinealidad, normalizadas para evitar que factores con mayor varianza dominen el score.

### Tabla 2. Categorías de factores y métricas asociadas

| Categoría       | Ejemplo de métrica                        | Observaciones de medición                             |
|-----------------|-------------------------------------------|-------------------------------------------------------|
| Limpieza        | Frecuencia de limpieza (horas/semana)     | Evitar subjetividad con descriptores concretos        |
| Ruido           | Umbral tolerable (dB conceptual)          | Capturar contextos (día/noche)                        |
| Sueño           | Hora de dormir/levantarse (ordinal)       | Transformar a rango y variabilidad                    |
| Socialización   | Días con visitas/semana (conteo)          | Diferenciar visitas cortas vs. estancias              |
| Estudio         | Preferencias de silencio (Likert)         | Cruzar con horarios del compañero                     |
| Ubicación       | Distancia (km) y tiempo (min)             | Geocodificación y buffer de tolerancia                |
| Economía        | Rango de alquiler y gasto mensual         | Escala normalizada; bin por capacidad de pago         |

El uso de checklists y cuestionarios bien estructurados reduce conflictos y mejora la experiencia de convivencia, especialmente cuando se combinan con verificación y soporte posterior a la asignación[^13][^14][^15].

### 2.2 Algoritmos de similitud y grafos para roommate matching

KNN (k-Nearest Neighbors) calcula la similitud por pares y agrupa en habitaciones hasta la capacidad definida; su principal ventaja es la simplicidad, interpretabilidad y buen rendimiento en escenarios incrementales (asignación progresiva de habitaciones). Los grafos de similitud permiten detección de comunidades (Louvain) y partitioning equilibrado (Spectral Clustering), especialmente útiles cuando se desea cohesión dentro de grupos grandes, aunque pueden requerir restricciones adicionales para respetar capacidades[^1].

El estudio on-campus reporta métricas comparativas útiles para elegir y configurar algoritmos[^1]:

### Tabla 3. Comparativa de rendimiento: KNN vs. Louvain+Spectral

| Métrica                         | KNN (Incremental)          | Louvain+Spectral (Híbrido)          |
|--------------------------------|----------------------------|-------------------------------------|
| Similitud promedio             | ~0.72                      | N/A                                 |
| Silhouette (cohesión)          | N/A                        | 0.0248                              |
| Davies–Bouldin (separación)    | N/A                        | 1.8446                              |
| Utilización de habitaciones    | ~72% con ocupación máxima  | ~61% con ocupación máxima           |

La Tabla 3 sugiere que, si el objetivo es maximizar utilización y similitud por habitación con un flujo incremental de admitidos, KNN es preferible; si el objetivo es cohesión comunitaria y balanceo posterior de grupos grandes, el enfoque híbrido añade valor. En práctica, muchos operadores combinan ambos: usar KNN para asignaciones iniciales y aplicar clustering de grafo para reequilibrar comunidades cuando cambian capacidades o preferencias.

## 3. Técnicas modernas de ML/AI para matching personal

Los sistemas de recomendación aplicados al matching roommate combinan tres enfoques: basado en contenido (CBF), filtrado colaborativo (CF) y modelos híbridos, además de deep learning para captar patrones complejos.

- CBF utiliza atributos de perfiles y listados (limpieza, horarios, presupuesto, ubicación) para recomendar roommates o habitaciones similares a las que el usuario ha mostrado preferencia. Es robusto al cold-start de nuevos usuarios o listados, y aporta explicabilidad (“te recomendamos por tus preferencias X, Y”)[^2][^16]. 
- CF se apoya en comportamiento: usuarios con interacciones similares (clics, mensajes, visitas) reciben recomendaciones cruzadas. Funciona bien en plataformas con histórico y densidad de eventos; puede ser basado en memoria (vecindarios) o en modelos (factorización, NN)[^17][^18][^19]. 
- Híbridos combinan señales CBF y CF, y se consideran el estándar práctico para superar deficiencias individuales, especialmente con enriquecimiento vectorial (embeddings) y señales en tiempo real[^2][^5][^20]. 
- Deep learning entra en dos frentes: modelos de ranking y aprendizaje de representaciones (embeddings) para capturar interacciones no lineales y contexto; y enfoques generativos/afenrichment para enriquecer perfiles con señales de texto o imagen[^5][^20].

Una extensión emergente es el aprendizaje por refuerzo (reinforcement learning) para ponderación adaptativa del score de compatibilidad, ajustando pesos según outcomes (éxito de arrendamiento, satisfacción), como describen implementaciones modernas de matching roommate con regresión logística y refuerzo para optimización continua[^21].

### Tabla 4. Matriz de técnicas: datos necesarios, fortalezas, limitaciones

| Técnica           | Datos necesarios                               | Fortalezas                                              | Limitaciones                                      |
|-------------------|-----------------------------------------------|---------------------------------------------------------|---------------------------------------------------|
| CBF               | Atributos de usuario/room, preferencias        | Cold-start, explicabilidad                              | Requiere calidad de atributos, puede ser miope    |
| CF (memoria)      | Interacciones (clics, mensajes, visitas)       | Sencillo, intuitivo                                     | Esparsidad, escalabilidad                         |
| CF (modelos)      | Interacciones + factores latentes              | Escala y generaliza, capta no linealidades              | Entrenamiento más complejo                        |
| Híbrido           | Atributos + interacciones                      | Supera cold-start y sparsity, robusto                   | Integración y orquestación más complejas          |
| Deep learning     | Grandes volúmenes de eventos y metadatos       | Ranking y representaciones potentes                     | Datos y MLOps exigentes                           |

Esta matriz orienta la selección según el estado de la plataforma: CBF para arranque, CF para escala con señales comportamentales e híbridos para equilibrio y personalización en tiempo real[^2][^5][^16][^17][^18][^19][^20].

### 3.1 Diseño del score de compatibilidad

Un score eficaz integra:
- Factores explícitos: encuestas normalizadas (limpieza, ruido, sueño, socialización, ubicación, economía);
- Factores implícitos: comportamiento in-app (vistas, tiempo en perfil, clics, mensajes, respuesta);
- Señales contextuales: distancia, disponibilidad temporal, tendencias de mercado.

El pipeline típico incluye ingesta, normalización, ponderación inicial, aprendizaje y despliegue del modelo, con aprendizaje por refuerzo para ajustar pesos hacia outcomes. Se recomienda mezclar un modelo liner (p. ej., regresión logística) con una capa de ranking que optimice nDCG o Precision@k según objetivos, reforzada por reglas de negocio (capacidad, exclusiones, diversidad)[^2][^4][^21].

## 4. Factores de afinidad: valores, hábitos, ubicación y lifestyle

Los valores y hábitos son predictores más robustos de convivencia que intereses superficiales. La literatura de UX subraya que los usuarios necesitan explorar hábitos reales y establecer confianza, más allá de fotos o descripciones generales[^9]. Las encuestas de compatibilidad deben medir limpieza, ruido, sueño, hábitos de estudio, expectativas de convivencia y sensibilidad a alergias; checklists y cuestionarios universitarios proveen ejemplos concretos transferibles a coliving[^13][^14][^15]. 

El diseño debe minimizar sesgos de deseabilidad social (respuestas “idealizadas”), equilibrar preguntas sobre hábitos vs. valores y considerar un módulo psicométrico ligero orientado a hábitos interpersonales (p. ej., comunicación, responsabilidad), evitando diagnósticos clínicos. Criterios de ubicación (zonas y transporte) y lifestyle (mascotas, vegetarianismo, trabajo remoto) se incorporan como filtros hard/soft y como features ponderadas.

### Tabla 5. Factores de afinidad: definición, métrica y peso inicial sugerido

| Factor              | Definición                                       | Métrica                          | Peso inicial sugerido |
|---------------------|---------------------------------------------------|----------------------------------|-----------------------|
| Limpieza            | Nivel de orden/limpieza esperado                  | Likert 1–5                       | 0.15                  |
| Ruido               | Tolerancia a ruido en diferentes momentos         | Binario + contexto (día/noche)   | 0.10                  |
| Sueño               | Horarios y regularidad                            | Ordinal (hora dormir/levantar)   | 0.15                  |
| Socialización       | Frecuencia de visitas/amigos                      | Conteo/semana                    | 0.10                  |
| Estudio             | Preferencias de silencio                          | Likert                           | 0.10                  |
| Ubicación           | Distancia y tiempo a puntos de interés            | km/min                           | 0.20                  |
| Economía            | Presupuesto y hábitos de gasto/pago               | Escala normalizada               | 0.20                  |

Estos pesos son un punto de partida: deben ajustarse con aprendizaje por refuerzo hacia outcomes (tiempos de matching, conversión y satisfacción reportada)[^21]. El objetivo es priorizar factores que maximicen éxito de convivencia y negocio.

## 5. Onboarding y encuestas de compatibilidad

Un onboarding eficaz equilibra datos y experiencia. Debe pedir lo esencial para iniciar匹配的 (preferencias, ubicación, presupuesto, hábitos clave), posponiendo preguntas secundarias a momentos de mayor motivación (p. ej., después del primer match o visita). La UX debe ofrecer feeds personalizados basados en respuestas, perfiles con mini-biografías y normas de la casa, y comunicación in-app con herramientas de verificación y seguridad[^9]. 

En validación psicométrica, cuestionarios breves tipo “Roommate IQ” pueden funcionar como módulo de hábitos y responsabilidad percibida, siempre con advertencias de alcance y sin diagnóstico clínico[^22]. Las pruebas de usabilidad de cuestionarios y flujos revelan problemas de comprensión y sesgos de respuesta; iteraciones con datos reales mejoran fiabilidad y poder predictivo[^23]. La calidad de datos se garantiza minimizando campos, usando validaciones y normalización, y aplicando principios GDPR (licitud, transparencia, minimización, limitación de finalidad).

### Tabla 6. Banco de preguntas recomendadas (ejemplos)

| Categoría   | Pregunta                                                  | Escala                | Uso algorítmico                      |
|-------------|------------------------------------------------------------|-----------------------|--------------------------------------|
| Limpieza    | ¿Con qué frecuencia limpias áreas comunes?                | Likert 1–5            | Feature normalizada                  |
| Ruido       | ¿Te importa música/TV alta después de las 22:00?          | Sí/No/Depende         | Contexto día/noche                   |
| Sueño       | ¿A qué hora te acuestas/levantas habitualmente?           | Ordinal (hora)        | Coincidencia de horarios             |
| Social      | ¿Cuántos días por semana tienes visitas?                  | Conteo                | Intensidad de convivencia            |
| Estudio     | ¿Prefieres silencio absoluto o música suave al estudiar?  | Likert                | Preferencia de entorno               |
| Ubicación   | ¿Distancia máxima a tu lugar de trabajo/estudio?          | km/min                | Filtro y ponderación                 |
| Economía    | ¿Rango de alquiler y gastos que consideras?               | Numérico (normalizado)| Capacidad de pago                    |

El banco debe evolucionar por A/B testing y feedback, manteniendo brevedad y claridad para no fatiga al usuario[^9][^13][^14][^15][^22][^23].

## 6. APIs de recomendación y sistemas de scoring

La arquitectura de referencia adopta el paradigma retrieval + ranking: 
- Retrieval genera candidatos en tiempo real a partir de índices (textuales y vectoriales), 
- Ranking prioriza candidatos con un modelo optimizado para métricas de negocio y técnicas, 
- Las reglas de negocio aplican restricciones (capacidad, diversidad, equidad) y controles operativos. 

APIs de recomendación como Algolia AI Recommendations ofrecen carruseles personalizados, related items y trending con latencia baja (<20 ms), escalabilidad a 30 mil millones de registros y disponibilidad del 99.999%[^3]. En paralelo, motores especializados como Shaped.ai facilitan pipelines de enriquecimiento y despliegue para recomendaciones en tiempo real, con prácticas de observabilidad y sincronización de datos casi en tiempo real[^5]. La integración GraphQL permite streaming de datos y subscripciones para actualizar feeds yscores sin fricción[^24][^25], y Redis contribuye con caching y búsqueda vectorial eficiente[^26][^27].

Un sistema de scoring roommate debe exponer endpoints REST/GraphQL que devuelvan scores con explicaciones, поддерживать paginación y filtros, y ofrecer telemetría de latencia y precisión en línea.

### Tabla 7. Comparativa de APIs: Algolia vs. Shaped.ai vs. solución propia

| Dimensión               | Algolia AI Recommendations                         | Shaped.ai                                         | Solución propia                                   |
|-------------------------|----------------------------------------------------|---------------------------------------------------|---------------------------------------------------|
| Funcionalidades         | Related, Frequently Bought Together, Looking Similar, Trending | Motor unificado de búsqueda y recomendación        | Flexible, depende de recursos y experiencia       |
| Latencia                | <10–20 ms                                          | En tiempo real                                    | Depende de diseño e infraestructura               |
| Escalabilidad           | 30B registros, 99.999% disponibilidad              | Diseño para recsys a escala                       | Requiere inversión en MLOps                       |
| Integración             | Rápida con índices y eventos                       | Pipelines de enriquecimiento, despliegue          | Completa (backend, infra, MLOps)                  |
| Explicabilidad          | Limitada nativa                                    | Depende de implementación                         | Definible (feature importance, reglas)            |
| Coste                   | SaaS (tiers)                                       | SaaS (tiers)                                      | CAPEX/OPEX (equipo + infra)                       |

La tabla sugiere usar APIs gestionadas para acelerar el time-to-market, y evolucionar a solución propia cuando el control, la explicabilidad fina y la optimización específica lo requieran[^3][^5][^24][^25][^26][^27].

### 6.1 Métricas y evaluación

La evaluación debe combinar métricas técnicas y de negocio. Técnicas: Precision@k, Recall@k, nDCG, MAP, MRR para medir la calidad del ranking; diversidad, cobertura, novedad y trustworthiness para calidad de la oferta; MAE/RMSE para predicción de scores. Negocio: CTR, adopción/conversión, tiempos de matching, utilización de habitaciones, retención y satisfacción post-mudanza. Las pruebas A/B en línea son imprescindibles para medir impacto real; las offline guían la iteración entre versiones[^4].

### Tabla 8. Mapa de métricas: técnica vs. negocio y cuando usarlas

| Tipo         | Métrica       | Cuándo usar                                          |
|--------------|---------------|------------------------------------------------------|
| Técnica      | Precision@k   | Si importa la exactitud en top-k                     |
| Técnica      | nDCG          | Si el orden y relevancia graduada importan           |
| Técnica      | MAP/MRR       | Si el primer resultado relevante es crítico          |
| Técnica      | Diversidad    | Para evitar homogéneos y ampliar oferta              |
| Técnica      | Novedad       | Para introducir opciones de cola larga               |
| Técnica      | Trustworthiness | Para confianza en recomendaciones                   |
| Negocio      | CTR           | Engagement inmediato con recomendaciones             |
| Negocio      | Conversión    | Éxito final (visitas, contratos)                     |
| Negocio      | Tiempos matching | Velocidad de asignación                         |
| Negocio      | Utilización   | Ocupación y eficiencia operativa                     |
| Negocio      | Satisfacción  | Calidad percibida post-mudanza                       |

El diseño de experimentación debe fijar KPIs por fase (p. ej., Precision@k y nDCG offline; CTR, conversión y tiempo de matching online), con umbrales de mejora y planes de rollback[^4].

## 7. Casos de estudio y lecciones

- SpareRoom. La plataforma mejoró su rendimiento y confiabilidad migrando a instancias C3D (Google Cloud) con 4ª Gen AMD EPYC para acelerar el matching roommate y ofrecer una experiencia más fluida; el case destaca el rol de la infraestructura en UX y velocidad de respuesta[^28][^29]. 
- iROOMit. Implementó IA para matching inteligente, análisis predictivo, detección de fraudes y automatización de soporte, reportando aumentos en emparejamientos exitosos (+50%), acuerdos de alquiler (+25%), consultas resueltas por chatbots (~60%) y retención (+20%)[^30]. 
- Coliving (Cohabs, The Social Hub, Flow, Colonies). Operadores exitosos muestran modelos asset-light, uso mixto (coworking + eventos), inversión de impacto y build-to-rent, con lecciones sobre escalabilidad y diversificación de ingresos[^31]. 

Estos casos ilustran tres palancas: infraestructura/performance para calidad de matching; IA aplicada para eficiencia y seguridad; y modelos de negocio que sincronizan producto, comunidad y financiera.

### Tabla 9. Resumen de casos: tácticas técnicas y aprendizajes

| Plataforma   | Tácticas técnicas                                  | Aprendizajes clave                                   |
|--------------|----------------------------------------------------|------------------------------------------------------|
| SpareRoom    | C3D VMs, optimización de compute                   | Performance mejora UX y velocidad de matching        |
| iROOMit      | IA para matching, predictive, fraud, chatbots      | +50% emparejamientos, +25% acuerdos, 60% consultas automatizadas |
| Operadores   | Asset-light, uso mixto, inversión de impacto       | Escalabilidad y diversificación de ingresos          |

El contexto de mercado (resurgimiento del coliving) refuerza la necesidad de diferenciación por experiencia y eficiencia[^7][^31].

## 8. Privacidad y protección de datos en matching (GDPR)

El GDPR establece principios clave: licitud, fairness y transparencia; limitación de finalidad; minimización de datos; precisión; limitación de almacenamiento; integridad y confidencialidad; y rendición de cuentas. Las plataformas de matching roommate deben implementar consentimiento claro, gestión de preferencias y mecanismos para ejercer derechos (acceso, rectificación, supresión, portabilidad), así como bases legales para el tratamiento y registros de actividades[^32][^33]. 

En operaciones con terceros, hay obligaciones específicas: mapeo de proveedores, cláusulas contractuales, responsabilidades compartidas y evaluación de transferencias internacionales. La gestión de brechas y DPIA (Data Protection Impact Assessment) es esencial para tratamientos de alto riesgo[^34][^35][^36]. Herramientas de cumplimiento (consent management, DSAR, anonimización, discovery y clasificación) facilitan la implementación; existen plataformas compatibles con flujos de onboarding y encuestas (p. ej., gestores de consentimiento y anonimización de datos sensibles)[^37][^33].

### Tabla 10. Checklist de cumplimiento GDPR para plataformas de matching

| Principio/obligación  | Implementación práctica                                      |
|-----------------------|--------------------------------------------------------------|
| Licitud y transparencia | Avisos claros, consentimiento granular, políticas de privacidad |
| Limitación de finalidad | Uso de datos solo para matching y servicios acordados         |
| Minimización de datos | Solicitar solo lo esencial; desactivar campos no requeridos   |
| Precisión             | Mecanismos de actualización y corrección                     |
| Limitación de almacenamiento | Políticas de retención y purga                               |
| Integridad y confidencialidad | Cifrado en tránsito y reposo; controles de acceso; auditoría     |
| Rendición de cuentas  | Registros de tratamiento, DPIA, evaluación continua           |
| DSAR                  | Flujos automatizados para acceso/rectificación/borrado        |
| Gestión de terceros   | Cláusulas, DPIA, evaluación de proveedores                    |
| Seguridad operativa   | Pruebas de seguridad automatizadas y monitoreo               |

La selección de herramientas debe considerar necesidades de negocio, presupuesto, calidad, despliegue (SaaS vs. on-premise), personalización, soporte y capacitación[^37][^33].

## 9. Arquitectura de referencia y plan de implementación

Una plataforma moderna de coliving con matching roommate en tiempo real requiere:

- Ingesta de eventos y datos (perfiles, encuestas, interacciones) y sincronización casi en tiempo real;
- Indexación (textual y vectorial) para retrieval rápido;
- Modelos de ranking y scoring con métricas en línea y explicaciones;
- Streaming/GraphQL para feeds y subscripciones de updates;
- Observabilidad end-to-end (latencia, precisión, errores, drift) y experimentación A/B;
- Controles de seguridad y cumplimiento (consentimiento, DSAR, auditoría, anonimización).

Las prácticas de recsys a escala recomiendan marcos consistentes de equipo, observabilidad, paso de batch a real-time, y equilibrio entre métricas offline y resultados de negocio[^5]. APIs de recomendación gestionadas pueden acelerar el arranque, integrándose en menos de 20 ms de latencia, con alta disponibilidad[^3]. La observabilidad y la experimentación continua son condiciones necesarias para aprender y ajustar pesos y reglas del score.

### Tabla 11. Hoja de ruta 90 días (MVP → escalado)

| Fase (días) | Hitos clave                                                                 | Entregables                                          | Métricas de salida                           |
|-------------|------------------------------------------------------------------------------|------------------------------------------------------|----------------------------------------------|
| 0–30        | Definir survey MVP; entrenar modelos base (CBF + reglas); integrar API       | Banco de preguntas; modelo inicial; índice; consent  | Latencia API <20 ms; Precision@k baseline    |
| 31–60       | Retrieval + ranking en tiempo real; GraphQL streaming; telemetría y alertas  | Endpoint de scores; dashboards; subs                 | CTR inicial; nDCG estable; error rate bajo   |
| 61–90       | A/B testing; RL para weights; feature store; auditoría GDPR y DSAR           | Experimentos; política de retención; flujo DSAR      | Conversión y tiempo matching; ocupación      |

El roadmap enfatiza velocidad y cumplimiento: primero MVP funcional y rápido, luego tiempo real con observabilidad, seguido de aprendizaje adaptativo y gobernanza.

## 10. Riesgos, sesgos y ética

Los riesgos típicos de matching roommate incluyen:
- Sesgos de preferencia y accesibilidad: sobre-representación de ciertos perfiles y sub-representación de otros; 
- Falta de diversidad en recomendaciones: homogèneidad que reduce opciones y satisfacción; 
- Cold-start y esparsidad: recomendaciones pobres para nuevos usuarios o listados; 
- Real-time drift: cambio de comportamiento que degrada modelos si no se monitorea.

Estrategias de mitigación: auditorías de equidad, diversificación forzada controlada, explicabilidad del score, y canales de feedback de usuarios para reportar problemas y ajustar pesos. La ética aplicada al matching requiere transparencia sobre bases de recomendación, posibilidad de opt-out de recomendación algorítmica y mecanismos de reclamación[^10]. Las pruebas de usabilidad y las evaluaciones psicométricas deben considerar validez y sesgos, sin sobreafirmar correlaciones psicológicas como deterministas.

### Tabla 12. Riesgos técnicos/éticos vs. mitigaciones

| Riesgo                          | Mitigación                                                |
|---------------------------------|-----------------------------------------------------------|
| Sesgos de preferencia           | Auditorías de equidad, diversidad controlada             |
| Falta de diversidad             | Reglas de diversidad y novedad en ranking                |
| Cold-start/esparsidad           | CBF y perfiles iniciales guiados                         |
| Real-time drift                 | Observabilidad, retraining programado                    |
| Explicabilidad insuficiente     | Feature importance, razones de recomendación             |
| Privacidad y confianza          | Consentimiento claro, DSAR, seguridad operativa           |
| Impacto psicológico             | Uso responsable de psicometría, advertencias de alcance   |

La literatura de citas online advierte sobre sobreconfianza en cuestionarios y la necesidad de diseñar algoritmos que capten preferencias reales, no solo declaradas[^10]. En roommate matching, esto se traduce en combinar encuestas con señales de interacción y outcomes.

## 11. Conclusiones y próximos pasos

Una plataforma de coliving con matching roommate competitivo debe:
- Construir un score multi-señal con pesos adaptativos y un pipeline retrieval+ranking en tiempo real;
- Diseñar un onboarding breve y validado que mida hábitos clave y valores, minimizando sesgos y respetando GDPR;
- Integrar una API de recomendación con latencia baja y escalabilidad, complementada por streaming y observabilidad;
- Operar bajo métricas equilibradas (técnicas y de negocio) y gobernanza de datos sólida.

Los próximos pasos recomendados son: 
1) ejecutar el MVP en 30 días con survey y API; 
2) desplegar real-time + telemetría en 60 días; 
3) activar A/B tests y RL para weights, y completar auditoría GDPR y DSAR en 90 días. 

La clave es sostener experimentación y aprendizaje continuo: medir outcomes de negocio (conversión, ocupación, tiempos, satisfacción), iterar pesos y reglas, y fortalecer la infraestructura y el cumplimiento a medida que la plataforma escala.

---

## Referencias

[^1]: Graph and Similarity-Based Approaches to On-Campus Roommate Matching (IJRASET, 2025). https://www.ijraset.com/best-journal/graph-and-similarity-based-approaches-to-on-campus-roommate-matching
[^2]: How to Build a Recommendation System Using ML (Uptech, 2025). https://www.uptech.team/blog/how-to-build-a-recommendation-system
[^3]: Algolia AI Recommendations (Product page). https://www.algolia.com/products/ai-recommendations
[^4]: Recommender Systems: Machine Learning Metrics and Business Metrics (Neptune.ai). https://neptune.ai/blog/recommender-systems-metrics
[^5]: Building Real-Time Recommendation Systems at Scale (Shaped.ai). https://www.shaped.ai/blog/building-real-time-recommendation-systems-at-scale
[^6]: Institutionalization of shared rental housing and commercial co-living (Amsterdam). https://www.tandfonline.com/doi/full/10.1080/02673037.2023.2176830
[^7]: As Housing Costs Soar, Co-Living Makes a Comeback (NYTimes, 2022). https://www.nytimes.com/2022/11/02/business/coliving-housing-dorms.html
[^8]: Roommate Allocation System with AI Integration (IJIRT). https://ijirt.org/publishedpaper/IJIRT169497_PAPER.pdf
[^9]: Find Your Roommates — Case Study (UX Planet). https://uxplanet.org/find-your-roommates-case-study-61f4f86e0bd9
[^10]: Finding Love on a First Data: Matching Algorithms in Online Dating (Harvard Data Science Review). https://hdsr.mitpress.mit.edu/pub/i4eb4e8b
[^11]: Profile-based optimal stable matchings in the Roommates problem (arXiv). https://arxiv.org/pdf/2110.02555
[^12]: Exploring Business Models of Co-living companies in the Housing Market (Sweden). http://www.diva-portal.org/smash/get/diva2:1882137/FULLTEXT01.pdf
[^13]: Roommate Compatibility Checklist (University of Toronto Student Life). https://studentlife.utoronto.ca/wp-content/uploads/Roommate-Compatibility-Checklist.pdf
[^14]: Roommate Matching Questionnaire (MHM Properties). https://www.mhmproperties.com/wp-content/uploads/2018/04/Roommate-Matching-Questionnaire.pdf
[^15]: Housing Registration Roommate Matching Questions (GWU, 2024). https://living.gwu.edu/sites/g/files/zaxdzs5701/files/2024-01/housing-registration-roommate-matching-questions_1.pdf
[^16]: Recommendation Engine: What is it? (IBM). https://www.ibm.com/think/topics/recommendation-engine
[^17]: Collaborative Filtering | Machine Learning - Google for Developers. https://developers.google.com/machine-learning/recommendation/collaborative/basics
[^18]: What is collaborative filtering? (IBM). https://www.ibm.com/think/topics/collaborative-filtering
[^19]: Collaborative Filtering in Machine Learning (GeeksforGeeks). https://www.geeksforgeeks.org/machine-learning/collaborative-filtering-ml/
[^20]: AI-Powered Recommendation Engines: A Complete Guide (Shaped.ai). https://www.shaped.ai/blog/ai-powered-recommendation-engines
[^21]: Digital Roommate Matching: The Science Behind Compatibility (MyRoomy Blog, 2025). https://findmyroomy.com/blogs/digital-roommate-matching-the-science-behind-compatibility/
[^22]: Roommate Test (Psychology Today). https://www.psychologytoday.com/us/tests/relationships/roommate-test
[^23]: Usability Test of Personality Type within a Roommate Matching Website (CSUSB). https://scholarworks.lib.csusb.edu/cgi/viewcontent.cgi?article=1253&context=jitim
[^24]: The next step for realtime data in GraphQL (Apollo GraphQL). https://www.apollographql.com/blog/the-next-step-for-realtime-data-in-graphql
[^25]: GraphQL: Performance. https://graphql.org/learn/performance/
[^26]: Using Redis for real-time RAG goes beyond a Vector Database (Redis). https://redis.io/blog/using-redis-for-real-time-rag-goes-beyond-a-vector-database/
[^27]: Scaling GraphQL with Redis Consumer Groups (Parabol). https://www.parabol.co/blog/scaling-graphql-with-redis-consumer-groups/
[^28]: SpareRoom Case Study (AMD). https://www.amd.com/en/resources/case-studies/spareroom.html
[^29]: How a roommate finder service accelerated performance of its user experience (CIO.com). https://moderninfrastructure.cio.com/get-more-out-of-cloud/how-a-roommate-finder-service-accelerated-performance-of-its-user-experience/
[^30]: Kal Merhi Of iROOMit: How We Leveraged AI To Take Our Company to the Next Level (Authority Magazine). https://medium.com/authority-magazine/kal-merhi-of-iroomit-how-we-leveraged-ai-to-take-our-company-to-the-next-level-03abed0b376e
[^31]: 7 Case Studies: Successful Coliving Ventures (Everything Coliving). https://www.everythingcoliving.com/blog/7-case-studies-successful-coliving-ventures-and-what-investors-can-learn
[^32]: A guide to GDPR data privacy requirements (GDPR.eu). https://gdpr.eu/data-privacy/
[^33]: What you must know about 'third parties' under the GDPR and CCPA (IAPP). https://iapp.org/news/a/what-you-must-know-about-third-parties-under-the-gdpr-ccpa
[^34]: Understanding & Achieving GDPR Compliance (Panorays). https://panorays.com/blog/understanding-achieving-gdpr-compliance/
[^35]: Automate Security Testing - Prevent Fraud on Roommate Platforms (Roomi Blog). https://blog2.roomiapp.com/us/lifestyle/automate-security-testing/
[^36]: StarRez: Room and Roommate Solution (GDPR compliance note). https://www.starrez.com/solutions/room-and-roommate-solution
[^37]: Top 12 Software Tools for GDPR Compliance in 2025 (GrowthDot). https://growthdot.com/gdpr-compliance-software-tools/
[^38]: SpareRoom App Concept — UX Case Study (Medium). https://medium.com/@sharikatayub/spareroom-app-concept-a-ux-case-study-c382fa4120
[^39]: Roomi: A UX Case Study (Bill Armonda). https://billarmonda.com/case-studies-1/roomi
[^40]: What is recommendation systems? Scaling of recommendation system (Tredence). https://www.tredence.com/blog/scaling-of-recommendation-system
[^41]: Beginner Tutorial: Recommender Systems in Python (DataCamp). https://www.datacamp.com/tutorial/recommender-systems-python
[^42]: Recommender Systems in Python 101 (Kaggle Notebook). https://www.kaggle.com/code/gspmoreira/recommender-systems-in-python-101

Nota sobre lagunas de información: Persiste la ausencia de datasets estándar etiquetados para compatibilidad roommate (muchos estudios usan datos sintéticos), falta de documentación pública detallada de pesos/arquitecturas por plataforma, evidencia cuantitativa pública sobre mejoras de negocio en coliving atribuibles a matching (más allá de educación), y cuantificación del impacto de privacidad-by-design en conversión/retención. Estas lagunas se abordan en este informe con un plan de medición, experimentación y gobernanza propuesto.