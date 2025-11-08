# Sistema de Diseño MoOn CRM - Especificación Completa

## 1. Dirección Visual y Filosofía

### Estilo: Glassmorphism (Modern Depth)
El sistema de diseño de MoOn CRM emplea glassmorphism como lenguaje visual principal, creando interfaces translúcidas que evocan modernidad, apertura y conexión - valores fundamentales del coliving inteligente.

**Inspiración:** macOS Monterey, Windows 11 Fluent Design, Linear, Vercel Dashboard

**Filosofía de Diseño:**
- **Transparencia como Metáfora:** Las superficies semitransparentes reflejan la transparencia y confianza en las relaciones de coliving
- **Profundidad Sutil:** Capas visuales que organizan información sin crear sobrecarga cognitiva
- **Modernidad Accesible:** Tecnología avanzada que se siente humana y cálida
- **Flexibilidad Multi-tenant:** Base neutra que permite personalización por marca cliente

## 2. Tokens de Diseño

### Paleta de Colores

#### Primarios (Violeta Suave)
- **Uso:** Elementos principales, CTAs, estados activos, branding core
- **Psicología:** Innovación, creatividad, premium sin ser intimidante
- **Aplicación:** 
  - `primary-500` (#8b5cf6): Botones principales, links activos
  - `primary-100` (#ebe5ff): Backgrounds destacados, hover states
  - `primary-700` (#6d28d9): Texto sobre fondos claros

#### Secundarios (Verde Azulado)
- **Uso:** Estados de éxito, elementos de apoyo, accents
- **Psicología:** Crecimiento, equilibrio, comunidad
- **Aplicación:**
  - `secondary-500` (#14b8a6): Success states, badges positivos
  - `secondary-100` (#ccfbf1): Backgrounds success, notificaciones

#### Neutrales Cálidos
- **Base:** Grises con 5% tint beige/terracota para humanizar
- **Uso:** Texto, borders, backgrounds base
- **Aplicación:**
  - `neutral-900` (#1c1917): Texto principal
  - `neutral-600` (#57534e): Texto secundario
  - `neutral-200` (#e7e5e4): Borders suaves
  - `neutral-50` (#fafaf9): Background páginas

#### Superficies Glass
- **glass-light** (rgba(255,255,255,0.15)): Overlays sutiles
- **glass-medium** (rgba(255,255,255,0.25)): Cards principales  
- **glass-heavy** (rgba(255,255,255,0.4)): Modals, navegación

#### Colores por Rol
- **Super Admin:** `#7c3aed` (Violeta oscuro) - Máxima autoridad
- **Admin:** `#8b5cf6` (Violeta principal) - Gestión completa
- **Agent:** `#14b8a6` (Teal) - Intermediación, ventas
- **Owner:** `#f59e0b` (Amber) - Propiedades, ingresos
- **Tenant:** `#3b82f6` (Blue) - Habitación, comunidad

### Tipografía

#### Jerarquía Principal
- **Display (48px+):** Títulos principales dashboard, hero sections
- **Heading 1 (36px):** Títulos de página
- **Heading 2 (24px):** Títulos de sección
- **Heading 3 (20px):** Subtítulos de componentes
- **Body Large (18px):** Texto destacado
- **Body (16px):** Texto base
- **Caption (14px):** Metadatos, labels
- **Small (12px):** Timestamps, helpers

#### Familias Tipográficas
- **Sans Principal:** Inter - Legibilidad moderna, humanista
- **Monospace:** JetBrains Mono - Códigos, datos técnicos

### Espaciado (Sistema 4pt)
Base 4px con preferencia por múltiplos de 8px:
- **Micro:** 4px, 8px - Padding interno componentes
- **Pequeño:** 12px, 16px - Gaps entre elementos relacionados
- **Medio:** 24px, 32px - Separación secciones
- **Grande:** 48px, 64px - Espaciado layout principal
- **Extra Grande:** 96px, 128px - Separación major sections

### Efectos Glassmorphism

#### Blur & Transparencia
- **backdrop-blur-sm** (4px): Overlays sutiles
- **backdrop-blur-md** (12px): Cards, navigation
- **backdrop-blur-lg** (20px): Modals, popovers  
- **backdrop-blur-xl** (40px): Full-screen overlays

#### Sombras
- **glass-sm:** Elementos de UI pequeños
- **glass-md:** Cards principales, buttons elevated
- **glass-lg:** Modals, dropdown menus
- **glass-xl:** Overlays full-screen

### Animaciones
- **Duración Rápida:** 150ms - Micro-interacciones
- **Duración Normal:** 300ms - Transiciones estándar
- **Duración Lenta:** 500ms - Transiciones complejas
- **Easing:** ease-out (defecto), ease-in-out (elegancia)

## 3. Componentes Base

### 3.1 Buttons

#### Primary Button
**Estructura:**
- Height: 48px (desktop), 44px (mobile)
- Padding: 16px 24px
- Border radius: 12px
- Typography: Medium 16px

**Estados:**
```
Base: bg-primary-500, text-white, shadow-glass-md
Hover: bg-primary-600, backdrop-blur-lg, scale-105
Active: bg-primary-700, scale-100
Disabled: bg-neutral-200, text-neutral-400, opacity-60
Loading: bg-primary-500 + spinner blanco
```

#### Secondary Button  
**Estructura:**
- Same as Primary
- Base: bg-glass-medium, text-primary-700, border-primary-200
- Hover: bg-glass-heavy, backdrop-blur-lg

#### Ghost Button
**Estructura:**
- Same as Primary
- Base: bg-transparent, text-primary-600
- Hover: bg-glass-light, backdrop-blur-sm

### 3.2 Input Fields

#### Text Input
**Estructura:**
- Height: 48px
- Padding: 12px 16px
- Border radius: 8px
- Typography: Regular 16px

**Estados:**
```
Base: bg-glass-light, border-neutral-200, backdrop-blur-md
Focus: bg-glass-medium, border-primary-300, outline-primary-500
Error: border-error, bg-error/5
Success: border-success, bg-success/5
Disabled: bg-neutral-100, text-neutral-400
```

### 3.3 Cards

#### Property Card (Pattern Específico PropTech)
**Estructura:**
- Padding: 24px
- Border radius: 16px
- Background: bg-glass-medium + backdrop-blur-lg
- Shadow: glass-md

**Layout:**
```
[Property Image - 16:10 ratio]
[Property Title - heading-3]
[Location + Property Type - caption]
[Price Range - body-large + primary color]
[Amenities Tags - pill badges]
[Status Badge - role-based color]
```

#### Dashboard Widget Card
**Estructura:**
- Padding: 32px
- Border radius: 12px
- Background: bg-glass-light + backdrop-blur-md

### 3.4 Navigation

#### Sidebar Navigation
**Estructura:**
- Width: 280px (desktop), full-width drawer (mobile)
- Background: bg-glass-heavy + backdrop-blur-xl
- Border: border-neutral-200/50

**Elementos:**
- Logo area: 64px height
- Navigation items: 48px height, 12px border-radius
- Role indicator: badge con color de rol
- Collapse/expand: transform scale + opacity

#### Top Navigation
**Estructura:**
- Height: 72px
- Background: bg-glass-medium + backdrop-blur-lg
- Border bottom: border-neutral-200/30

### 3.5 Tables

#### Data Table (PropTech específico)
**Estructura:**
- Background: bg-glass-light
- Header: bg-neutral-50, text-neutral-700, weight-semibold
- Rows: hover bg-glass-light, border-neutral-200/50
- Cell padding: 16px 12px

**Columnas Típicas PropTech:**
- Property ID, Name, Type, Location, Price, Status, Owner, Tenant, Actions

### 3.6 Modals & Overlays

#### Modal
**Estructura:**
- Backdrop: bg-black/20 + backdrop-blur-sm
- Container: bg-glass-heavy + backdrop-blur-xl + shadow-glass-xl
- Max-width: 600px (desktop)
- Border radius: 20px
- Padding: 32px

## 4. Patrones UI Específicos PropTech

### 4.1 Property Matching Interface

#### Compatibility Score Visualization
**Componente:** Circular progress ring
- Base circle: stroke-neutral-200
- Progress: stroke-gradient (primary-secondary)
- Center: Percentage + "Match" label
- Size: 120px diameter

#### User Preference Grid
**Layout:** 3-column grid (desktop), 1-column (mobile)
- Cards: bg-glass-light + hover lift effect
- Icons: 24px, primary color
- Labels: caption typography

### 4.2 Dashboard por Rol

#### Super Admin Dashboard
**Layout Principal:**
- KPI Grid: 4 columns → 2 → 1 (responsive)
- Chart area: 8-column span
- Recent activity: 4-column sidebar

**Widgets Específicos:**
- Total revenue (large number + trend)
- Active properties count
- User growth chart
- System health indicators

#### Agent Dashboard  
**Layout Principal:**
- Active leads pipeline
- Commission tracking
- Property assignment grid
- Client communication center

#### Tenant Dashboard
**Layout Principal:**
- Rent payment status
- Maintenance requests
- Community events calendar
- Roommate communication

### 4.3 Financial Tracking Components

#### Payment Status Card
**Estados Visuales:**
- Paid: success color + checkmark icon
- Pending: warning color + clock icon  
- Overdue: error color + alert icon
- Partial: info color + partial progress bar

#### Revenue Chart (Multi-tenant)
**Customización por Cliente:**
- Primary color: Tenant's brand color
- Secondary: Complementary from tenant palette
- Background: Maintains glass aesthetic

## 5. Layout & Responsive

### 5.1 Breakpoints
- **Mobile:** 320px - 767px
- **Tablet:** 768px - 1023px  
- **Desktop:** 1024px - 1439px
- **Large:** 1440px+

### 5.2 Grid System
- **Container max-width:** 1440px
- **Columns:** 12 (desktop), 8 (tablet), 4 (mobile)
- **Gaps:** 24px (desktop), 16px (tablet/mobile)

### 5.3 Navigation Responsive
- **Desktop:** Persistent sidebar + top nav
- **Tablet:** Collapsible sidebar + top nav
- **Mobile:** Bottom tab navigation + hamburger menu

## 6. Personalización Multi-tenant

### 6.1 Tokens Customizables
Cada cliente puede personalizar:
- **Primary colors:** 9 shades automáticos desde 1 color base
- **Logo:** SVG adaptable a dark/light modes  
- **Typography:** Font family (lista permitida)
- **Border radius:** Global scaling factor

### 6.2 CSS Variables Structure
```css
:root {
  --brand-primary-50: var(--custom-primary-50, #f3f1ff);
  --brand-primary-500: var(--custom-primary-500, #8b5cf6);
  --brand-logo-url: var(--custom-logo-url, 'default-logo.svg');
}
```

### 6.3 Implementación
- Tenant settings panel para customización
- Real-time preview en configuración
- Validación automática de contraste WCAG
- Export de theme como CSS variables

## 7. Accesibilidad & Standards

### 7.1 Contraste WCAG
- **Text/Background:** Mínimo 4.5:1 (AA)
- **Large text:** Mínimo 3:1 (AA)
- **Interactive elements:** Mínimo 4.5:1

### 7.2 Touch Targets
- **Mínimo:** 44x44px (mobile)
- **Recomendado:** 48x48px+

### 7.3 Motion Accessibility
- Respeto a `prefers-reduced-motion`
- Animaciones esenciales vs decorativas
- Fallbacks sin movimiento

### 7.4 Keyboard Navigation
- Focus visible en todos los elementos interactivos
- Tab order lógico
- Shortcuts para acciones principales

## 8. Guías de Implementación

### 8.1 Estructura de Archivos
```
/design-system
├── tokens/design-tokens.json
├── components/[component-name].tsx
├── patterns/proptech-patterns.tsx  
├── themes/tenant-themes.css
└── guides/implementation.md
```

### 8.2 Tailwind Configuration
Importar tokens como CSS variables y definir clases utility personalizadas para efectos glassmorphism.

### 8.3 Shadcn Integration
Customizar Shadcn components con tokens MoOn y efectos glass usando className overrides.

---

**Versión:** 1.0.0  
**Autor:** MiniMax Agent  
**Fecha:** 2025-11-05