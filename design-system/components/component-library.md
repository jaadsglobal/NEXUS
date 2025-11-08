# Guía de Componentes MoOn CRM

## Componentes Base

### Button Component

#### Variants & Props
```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost' | 'danger'
  size: 'sm' | 'md' | 'lg'
  role?: 'super-admin' | 'admin' | 'agent' | 'owner' | 'tenant'
  loading?: boolean
  disabled?: boolean
  children: React.ReactNode
  onClick?: () => void
}
```

#### CSS Classes (Tailwind)
```css
/* Base Button */
.btn-base {
  @apply inline-flex items-center justify-center 
         font-medium transition-all duration-300 
         focus:outline-none focus:ring-2 focus:ring-offset-2;
}

/* Primary Button */
.btn-primary {
  @apply bg-primary-500 text-white shadow-glass-md
         hover:bg-primary-600 hover:shadow-glass-lg hover:scale-105
         active:bg-primary-700 active:scale-100
         disabled:bg-neutral-200 disabled:text-neutral-400 disabled:opacity-60;
}

/* Glass Effect Utilities */
.glass-light { @apply bg-white/15 backdrop-blur-sm; }
.glass-medium { @apply bg-white/25 backdrop-blur-md; }
.glass-heavy { @apply bg-white/40 backdrop-blur-lg; }
```

### Input Component

#### Advanced Input with Glassmorphism
```typescript
interface InputProps {
  type: 'text' | 'email' | 'password' | 'number'
  label?: string
  placeholder?: string
  error?: string
  success?: string
  icon?: React.ReactNode
  value: string
  onChange: (value: string) => void
}
```

#### Styling States
```css
.input-base {
  @apply w-full h-12 px-4 py-3 rounded-lg
         bg-glass-light backdrop-blur-md
         border border-neutral-200
         text-neutral-900 placeholder-neutral-400
         transition-all duration-300;
}

.input-focus {
  @apply bg-glass-medium border-primary-300 
         ring-2 ring-primary-500/20;
}

.input-error {
  @apply border-red-300 bg-red-50/50 
         ring-2 ring-red-500/20;
}
```

## Componentes PropTech Específicos

### PropertyCard Component

#### Estructura y Props
```typescript
interface PropertyCardProps {
  property: {
    id: string
    title: string
    location: string
    type: 'apartment' | 'house' | 'room' | 'studio'
    priceRange: { min: number; max: number }
    images: string[]
    amenities: string[]
    status: 'available' | 'occupied' | 'maintenance'
    tenant?: User
    owner: User
  }
  variant: 'grid' | 'list' | 'detailed'
  onSelect?: (propertyId: string) => void
}
```

#### Layout Patterns
```css
/* Grid Variant - Masonry Layout */
.property-grid {
  @apply grid gap-6;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
}

.property-card {
  @apply bg-glass-medium backdrop-blur-lg
         rounded-xl p-6 shadow-glass-md
         hover:shadow-glass-lg hover:-translate-y-1
         transition-all duration-300;
}

.property-image {
  @apply w-full h-48 rounded-lg object-cover
         mb-4;
  aspect-ratio: 16/10;
}

.property-status-badge {
  @apply absolute top-3 right-3 px-3 py-1
         text-xs font-medium rounded-full;
}

.status-available { @apply bg-green-100 text-green-800; }
.status-occupied { @apply bg-blue-100 text-blue-800; }
.status-maintenance { @apply bg-orange-100 text-orange-800; }
```

### MatchingInterface Component

#### Compatibility Visualization
```typescript
interface MatchingInterfaceProps {
  user1: User
  user2: User
  compatibility: {
    overall: number // 0-100
    lifestyle: number
    budget: number
    cleanliness: number
    socialLevel: number
  }
  onMatch?: () => void
  onReject?: () => void
}
```

#### Circular Progress Ring
```css
.compatibility-ring {
  @apply relative w-32 h-32;
}

.progress-circle {
  @apply w-full h-full transform -rotate-90;
}

.progress-track {
  @apply fill-none stroke-neutral-200;
  stroke-width: 8;
}

.progress-fill {
  @apply fill-none stroke-current transition-all duration-1000;
  stroke-width: 8;
  stroke-linecap: round;
  stroke-dasharray: calc(2 * 3.14159 * 58); /* radius 58px */
  stroke-dashoffset: calc(2 * 3.14159 * 58 * (1 - var(--progress)));
}

.compatibility-score {
  @apply absolute inset-0 flex items-center justify-center
         text-2xl font-bold text-primary-600;
}
```

### UserRoleBadge Component

#### Role-based Styling
```typescript
interface UserRoleBadgeProps {
  role: 'super-admin' | 'admin' | 'agent' | 'owner' | 'tenant'
  size: 'sm' | 'md' | 'lg'
  variant: 'solid' | 'outline' | 'soft'
}
```

```css
.role-badge-base {
  @apply inline-flex items-center px-2.5 py-0.5
         text-xs font-medium rounded-full;
}

/* Role Colors */
.role-super-admin { @apply bg-purple-100 text-purple-800; }
.role-admin { @apply bg-violet-100 text-violet-800; }
.role-agent { @apply bg-teal-100 text-teal-800; }
.role-owner { @apply bg-amber-100 text-amber-800; }
.role-tenant { @apply bg-blue-100 text-blue-800; }
```

### DashboardWidget Component

#### Flexible Widget Container
```typescript
interface DashboardWidgetProps {
  title: string
  subtitle?: string
  action?: React.ReactNode
  loading?: boolean
  error?: string
  className?: string
  children: React.ReactNode
}
```

```css
.dashboard-widget {
  @apply bg-glass-light backdrop-blur-md
         rounded-xl p-6 shadow-glass-sm
         border border-white/20;
}

.widget-header {
  @apply flex items-center justify-between mb-4;
}

.widget-title {
  @apply text-lg font-semibold text-neutral-900;
}

.widget-subtitle {
  @apply text-sm text-neutral-600;
}

.widget-loading {
  @apply animate-pulse bg-neutral-200 rounded;
}
```

## Navigation Components

### Sidebar Component

#### Responsive Sidebar with Glassmorphism
```typescript
interface SidebarProps {
  isCollapsed: boolean
  onToggle: () => void
  user: User
  currentPath: string
  navigation: NavigationItem[]
}
```

```css
.sidebar {
  @apply fixed left-0 top-0 h-full w-72
         bg-glass-heavy backdrop-blur-xl
         border-r border-white/20
         transition-all duration-300;
}

.sidebar-collapsed {
  @apply w-16;
}

.sidebar-nav-item {
  @apply flex items-center px-4 py-3 mx-2
         text-neutral-700 hover:text-primary-600
         hover:bg-glass-light rounded-lg
         transition-all duration-200;
}

.sidebar-nav-item-active {
  @apply bg-primary-100 text-primary-700
         border-r-2 border-primary-500;
}
```

### TopNavigation Component

```css
.top-nav {
  @apply h-18 bg-glass-medium backdrop-blur-lg
         border-b border-white/20 px-6
         flex items-center justify-between;
}

.nav-search {
  @apply flex-1 max-w-md mx-8;
}

.nav-actions {
  @apply flex items-center space-x-4;
}

.notification-badge {
  @apply absolute -top-1 -right-1 w-3 h-3
         bg-red-500 rounded-full
         animate-pulse;
}
```

## Form Components

### PropertyForm Component

#### Advanced Form with Validation
```typescript
interface PropertyFormProps {
  initialData?: Partial<Property>
  onSubmit: (data: Property) => void
  onCancel: () => void
  loading?: boolean
}
```

```css
.form-section {
  @apply bg-glass-light backdrop-blur-sm
         rounded-lg p-6 mb-6
         border border-white/20;
}

.form-grid {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6;
}

.form-group {
  @apply space-y-2;
}

.form-label {
  @apply block text-sm font-medium text-neutral-700;
}

.form-help {
  @apply text-xs text-neutral-500;
}

.form-error {
  @apply text-xs text-red-600 mt-1;
}
```

## Data Display Components

### DataTable Component

#### Enhanced Table with Sorting and Filtering
```typescript
interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  loading?: boolean
  pagination?: PaginationConfig
  filters?: FilterConfig[]
  onSort?: (column: string, direction: 'asc' | 'desc') => void
}
```

```css
.data-table {
  @apply bg-glass-light backdrop-blur-sm
         rounded-lg overflow-hidden
         border border-white/20;
}

.table-header {
  @apply bg-neutral-50/80 backdrop-blur-sm;
}

.table-header-cell {
  @apply px-6 py-4 text-left text-xs font-medium
         text-neutral-700 uppercase tracking-wider
         cursor-pointer hover:bg-neutral-100/50;
}

.table-row {
  @apply hover:bg-glass-light/50 transition-colors duration-200;
}

.table-cell {
  @apply px-6 py-4 whitespace-nowrap text-sm text-neutral-900;
}
```

### ChartContainer Component

#### Glassmorphism Chart Wrapper
```css
.chart-container {
  @apply bg-glass-light backdrop-blur-md
         rounded-xl p-6 shadow-glass-sm
         border border-white/20;
}

.chart-header {
  @apply flex items-center justify-between mb-6;
}

.chart-title {
  @apply text-lg font-semibold text-neutral-900;
}

.chart-filters {
  @apply flex items-center space-x-2;
}

.chart-wrapper {
  @apply relative min-h-[300px];
}
```

## Modal & Overlay Components

### Modal Component

```css
.modal-backdrop {
  @apply fixed inset-0 bg-black/20 backdrop-blur-sm
         flex items-center justify-center p-4
         z-50;
}

.modal-container {
  @apply bg-glass-heavy backdrop-blur-xl
         rounded-2xl shadow-glass-xl
         w-full max-w-md p-6
         animate-modal-in;
}

.modal-header {
  @apply flex items-center justify-between mb-4;
}

.modal-title {
  @apply text-xl font-semibold text-neutral-900;
}

.modal-close {
  @apply p-2 hover:bg-glass-light rounded-lg
         transition-colors duration-200;
}

@keyframes modal-in {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(-10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}
```

## Animation Utilities

### Glassmorphism Transitions
```css
.glass-hover {
  @apply transition-all duration-300
         hover:shadow-glass-lg hover:-translate-y-1
         hover:bg-white/30;
}

.glass-active {
  @apply active:scale-95 active:shadow-glass-sm;
}

.glass-focus {
  @apply focus:ring-2 focus:ring-primary-500/20
         focus:border-primary-300;
}
```

### Loading States
```css
.skeleton {
  @apply animate-pulse bg-gradient-to-r 
         from-neutral-200 via-neutral-100 to-neutral-200
         bg-size-200 bg-pos-0;
  animation: skeleton-loading 1.5s ease-in-out infinite;
}

@keyframes skeleton-loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

---

**Nota:** Todos los componentes deben implementar soporte para temas multi-tenant usando CSS variables para colores primarios y secundarios.