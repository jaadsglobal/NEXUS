# Patrones UI PropTech - MoOn CRM

## Patrones de Interfaz Específicos para Real Estate y Coliving

### 1. Property Management Patterns

#### 1.1 Property Grid Layout
**Uso:** Listado principal de propiedades, búsqueda y filtrado

```typescript
interface PropertyGridProps {
  properties: Property[]
  view: 'grid' | 'list' | 'map'
  filters: PropertyFilters
  onPropertySelect: (id: string) => void
}
```

**Layout Responsive:**
- Desktop: 4 columnas → 3 columnas → 2 columnas
- Tablet: 2 columnas → 1 columna
- Mobile: 1 columna siempre

**Elementos Visuales:**
- **Imagen Principal:** Aspect ratio 16:10, overlay con estado de disponibilidad
- **Badge de Estado:** Top-right, colores semánticos (available, occupied, maintenance)
- **Price Range:** Prominente, primary color, formato moneda local
- **Quick Actions:** Hover overlay con Ver, Editar, Contactar

#### 1.2 Property Detail Layout
**Estructura de 2 Columnas:**

**Columna Izquierda (60%):**
- Gallery carousel con thumbnails
- Virtual tour embed
- Floor plan viewer
- 360° photos

**Columna Derecha (40%):**
- Property info card
- Pricing details
- Availability calendar
- Contact form
- Similar properties

#### 1.3 Property Status Timeline
**Componente:** VerticalTimeline

```css
.property-timeline {
  @apply relative pl-8;
}

.timeline-item {
  @apply relative pb-8 last:pb-0;
}

.timeline-dot {
  @apply absolute left-0 w-3 h-3 rounded-full
         bg-primary-500 border-2 border-white
         shadow-glass-sm -ml-6 mt-1.5;
}

.timeline-line {
  @apply absolute left-0 top-6 bottom-0 w-px
         bg-neutral-200 -ml-5.5;
}
```

### 2. User Matching Patterns

#### 2.1 Compatibility Dashboard
**Layout Grid Principal:**
```
[User Profile Card] [Compatibility Scores] [Shared Preferences]
[Lifestyle Match]   [Budget Alignment]    [Communication Style]
[Deal Breakers]     [Common Interests]    [Action Buttons]
```

#### 2.2 Swipe Interface (Mobile)
**Implementación Tipo Tinder para Matching:**

```typescript
interface MatchingSwipeProps {
  potentialMatches: User[]
  onSwipeLeft: (userId: string) => void  // Reject
  onSwipeRight: (userId: string) => void // Like
  onSuperLike: (userId: string) => void
}
```

**Gestures:**
- Swipe Right → Like (green accent)
- Swipe Left → Pass (red accent)  
- Swipe Up → Super Like (gold accent)
- Tap → View detailed profile

#### 2.3 Compatibility Score Visualization
**Circular Progress con Desglose:**

```css
.compatibility-breakdown {
  @apply grid grid-cols-2 gap-4 mt-6;
}

.score-item {
  @apply flex items-center justify-between
         p-3 bg-glass-light rounded-lg;
}

.score-bar {
  @apply flex-1 mx-3 h-2 bg-neutral-200 rounded-full overflow-hidden;
}

.score-fill {
  @apply h-full bg-gradient-to-r from-primary-500 to-secondary-500
         transition-all duration-1000;
}
```

### 3. Financial Management Patterns

#### 3.1 Rent Payment Dashboard
**Layout por Rol:**

**Tenant View:**
- Payment status card (prominent)
- Payment history timeline
- Next payment countdown
- Payment methods management

**Owner View:**
- Revenue summary cards
- Tenant payment statuses grid
- Late payment alerts
- Revenue trends chart

#### 3.2 Payment Status Cards
```typescript
interface PaymentCardProps {
  payment: {
    amount: number
    dueDate: Date
    status: 'paid' | 'pending' | 'overdue' | 'partial'
    tenant: User
    property: Property
  }
  actions?: PaymentAction[]
}
```

**Estados Visuales:**
```css
.payment-card-paid {
  @apply border-l-4 border-green-500 bg-green-50/50;
}

.payment-card-pending {
  @apply border-l-4 border-yellow-500 bg-yellow-50/50;
}

.payment-card-overdue {
  @apply border-l-4 border-red-500 bg-red-50/50
         animate-pulse;
}

.payment-card-partial {
  @apply border-l-4 border-blue-500 bg-blue-50/50;
}
```

#### 3.3 Financial Charts
**Revenue Trend con Multi-tenant Theming:**

```css
.revenue-chart {
  @apply bg-glass-light backdrop-blur-md rounded-xl p-6;
}

/* Colores dinámicos basados en tenant theme */
.chart-primary-line {
  stroke: var(--tenant-primary-500, #8b5cf6);
}

.chart-secondary-line {
  stroke: var(--tenant-secondary-500, #14b8a6);
}

.chart-grid {
  stroke: var(--neutral-200);
  stroke-dasharray: 2,2;
}
```

### 4. Communication Patterns

#### 4.1 Chat Interface
**Glassmorphism Chat Design:**

```css
.chat-container {
  @apply flex flex-col h-full bg-glass-light backdrop-blur-md
         rounded-xl border border-white/20;
}

.chat-header {
  @apply p-4 border-b border-white/20 bg-glass-medium;
}

.chat-messages {
  @apply flex-1 overflow-y-auto p-4 space-y-3;
}

.message-sent {
  @apply ml-auto max-w-xs bg-primary-500 text-white
         rounded-2xl rounded-br-md px-4 py-2;
}

.message-received {
  @apply mr-auto max-w-xs bg-glass-medium backdrop-blur-sm
         rounded-2xl rounded-bl-md px-4 py-2;
}

.chat-input {
  @apply p-4 border-t border-white/20 bg-glass-medium;
}
```

#### 4.2 Notification Center
**Toast Notifications con Glassmorphism:**

```css
.notification-toast {
  @apply fixed top-4 right-4 max-w-sm
         bg-glass-heavy backdrop-blur-xl
         rounded-xl shadow-glass-xl
         border border-white/20 p-4
         animate-slide-in-right;
}

.notification-success {
  @apply border-l-4 border-green-500;
}

.notification-warning {
  @apply border-l-4 border-yellow-500;
}

.notification-error {
  @apply border-l-4 border-red-500;
}

@keyframes slide-in-right {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
```

### 5. Dashboard Layout Patterns

#### 5.1 KPI Cards Grid
**Responsive Grid para Métricas:**

```css
.kpi-grid {
  @apply grid gap-6;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
}

.kpi-card {
  @apply bg-glass-light backdrop-blur-md rounded-xl p-6
         shadow-glass-sm border border-white/20
         hover:shadow-glass-md transition-all duration-300;
}

.kpi-value {
  @apply text-3xl font-bold text-neutral-900;
}

.kpi-change {
  @apply text-sm font-medium;
}

.kpi-positive { @apply text-green-600; }
.kpi-negative { @apply text-red-600; }
.kpi-neutral { @apply text-neutral-600; }
```

#### 5.2 Activity Feed
**Timeline de Actividades Recientes:**

```css
.activity-feed {
  @apply space-y-4;
}

.activity-item {
  @apply flex items-start space-x-3 p-4
         bg-glass-light rounded-lg
         hover:bg-glass-medium transition-colors duration-200;
}

.activity-icon {
  @apply flex-shrink-0 w-8 h-8 rounded-full
         bg-primary-100 text-primary-600
         flex items-center justify-center;
}

.activity-content {
  @apply flex-1 min-w-0;
}

.activity-time {
  @apply text-xs text-neutral-500;
}
```

### 6. Search & Filter Patterns

#### 6.1 Advanced Property Search
**Multi-step Filter Interface:**

```typescript
interface PropertySearchProps {
  filters: {
    location: string[]
    priceRange: [number, number]
    propertyType: PropertyType[]
    amenities: string[]
    availability: DateRange
  }
  onFiltersChange: (filters: PropertyFilters) => void
  onSearch: () => void
}
```

**Layout Horizontal (Moderno):**
```css
.search-filters {
  @apply flex items-center space-x-4 p-6
         bg-glass-medium backdrop-blur-lg
         rounded-xl border border-white/20
         overflow-x-auto;
}

.filter-group {
  @apply flex-shrink-0 min-w-0;
}

.filter-dropdown {
  @apply bg-glass-light backdrop-blur-sm
         border border-white/20 rounded-lg p-2
         min-w-[120px];
}
```

#### 6.2 Smart Search Suggestions
**Autocomplete con Glassmorphism:**

```css
.search-suggestions {
  @apply absolute top-full left-0 right-0 mt-2
         bg-glass-heavy backdrop-blur-xl
         rounded-lg shadow-glass-lg
         border border-white/20
         max-h-60 overflow-y-auto;
}

.suggestion-item {
  @apply px-4 py-3 hover:bg-glass-light
         cursor-pointer transition-colors duration-200
         border-b border-white/10 last:border-b-0;
}

.suggestion-highlight {
  @apply font-medium text-primary-600;
}
```

### 7. Mobile-Specific Patterns

#### 7.1 Bottom Sheet Navigation
**Navegación Principal Móvil:**

```css
.bottom-nav {
  @apply fixed bottom-0 left-0 right-0
         bg-glass-heavy backdrop-blur-xl
         border-t border-white/20
         pb-safe-area-inset-bottom;
}

.bottom-nav-item {
  @apply flex-1 flex flex-col items-center
         py-2 px-1 min-h-[48px]
         active:bg-glass-light;
}

.bottom-nav-icon {
  @apply w-6 h-6 mb-1;
}

.bottom-nav-label {
  @apply text-xs font-medium;
}

.bottom-nav-active {
  @apply text-primary-600;
}
```

#### 7.2 Pull-to-Refresh
**Interacción Nativa Móvil:**

```css
.pull-refresh-container {
  @apply relative overflow-hidden;
}

.pull-refresh-indicator {
  @apply absolute top-0 left-1/2 transform -translate-x-1/2
         bg-glass-heavy backdrop-blur-lg
         rounded-full p-3 shadow-glass-md
         transition-all duration-300;
}

.refreshing {
  @apply animate-spin;
}
```

### 8. Multi-tenant Customization Patterns

#### 8.1 Brand Theme Switcher
**Preview de Customización en Tiempo Real:**

```css
.theme-preview {
  @apply bg-glass-light backdrop-blur-md
         rounded-xl p-6 border border-white/20;
}

.theme-controls {
  @apply grid grid-cols-2 md:grid-cols-4 gap-4 mb-6;
}

.color-picker {
  @apply w-12 h-12 rounded-lg border-2 border-white
         shadow-glass-sm cursor-pointer
         hover:scale-110 transition-transform duration-200;
}

.theme-preview-mockup {
  @apply bg-white rounded-lg p-4 shadow-inner;
}
```

#### 8.2 White-label Logo Integration
**Adaptive Logo System:**

```css
.tenant-logo {
  @apply max-h-8 w-auto;
  filter: var(--logo-filter, none);
}

/* Dark mode adaptation */
@media (prefers-color-scheme: dark) {
  .tenant-logo {
    filter: var(--logo-filter-dark, brightness(0) invert(1));
  }
}

.logo-placeholder {
  @apply w-32 h-8 bg-gradient-to-r from-primary-500 to-secondary-500
         rounded flex items-center justify-center
         text-white text-xs font-medium;
}
```

### 9. Data Visualization Patterns

#### 9.1 Property Performance Dashboard
**Charts Específicos PropTech:**

- **Occupancy Rate:** Donut chart con center label
- **Revenue Trends:** Line chart con gradient fill
- **Property Types Distribution:** Horizontal bar chart
- **Geographic Performance:** Heatmap integration

#### 9.2 Matching Analytics
**Visualización de Algoritmo de Matching:**

```css
.matching-funnel {
  @apply flex items-center justify-between
         bg-glass-light rounded-xl p-6;
}

.funnel-stage {
  @apply flex flex-col items-center text-center;
}

.funnel-number {
  @apply text-2xl font-bold text-primary-600 mb-2;
}

.funnel-label {
  @apply text-sm text-neutral-600;
}

.funnel-arrow {
  @apply text-neutral-400 text-xl mx-4;
}
```

---

**Nota de Implementación:** Todos estos patrones deben mantener consistencia con el sistema de tokens de diseño y soportar la personalización multi-tenant através de CSS variables.