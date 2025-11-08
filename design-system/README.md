# 🎨 Sistema de Diseño MoOn CRM

## Descripción General

Sistema de diseño completo para MoOn CRM - plataforma SaaS PropTech especializada en coliving inteligente. Implementa **Glassmorphism** como lenguaje visual principal, optimizado para multi-tenancy y 4 roles de usuario.

### 🎯 Características Principales

- **🌟 Glassmorphism Moderno:** Superficies translúcidas con efectos blur y profundidad sutil
- **🏢 Multi-tenant Ready:** Personalización de branding por cliente (colores, logos, dominios)
- **👥 4 Roles de Usuario:** Super Admin, Admin, Agent, Owner, Tenant con UI diferenciado
- **🏡 PropTech Específico:** Componentes y patrones para real estate y coliving
- **📱 Responsive First:** Mobile-first con breakpoints optimizados
- **♿ Accesible:** WCAG AA compliance, soporte para motion reduction
- **🌍 i18n Ready:** Preparado para internacionalización

## 📁 Estructura del Sistema

```
design-system/
├── tokens/
│   └── design-tokens.json          # Tokens W3C compliant (154 líneas)
├── design-system-specification.md  # Especificación completa (362 líneas)
├── components/
│   └── component-library.md        # Guía de componentes (502 líneas)
├── patterns/
│   └── proptech-patterns.md        # Patrones UI PropTech (525 líneas)
├── guides/
│   └── implementation-guide.md     # Guía implementación (676 líneas)
└── tailwind.config.js              # Config Tailwind (293 líneas)
```

**Total:** 2,012 líneas de documentación completa

## 🎨 Identidad Visual

### Paleta de Colores

#### Primarios (Violeta Suave)
```css
--primary-500: #8b5cf6  /* Botones principales, CTAs */
--primary-100: #ebe5ff  /* Backgrounds destacados */
--primary-700: #6d28d9  /* Texto sobre fondos claros */
```

#### Secundarios (Verde Azulado)
```css
--secondary-500: #14b8a6  /* Estados éxito, badges */
--secondary-100: #ccfbf1  /* Backgrounds success */
```

#### Superficies Glass
```css
--glass-light: rgba(255,255,255,0.15)   /* Overlays sutiles */
--glass-medium: rgba(255,255,255,0.25)  /* Cards principales */
--glass-heavy: rgba(255,255,255,0.4)    /* Modals, navegación */
```

#### Colores por Rol
- **Super Admin:** `#7c3aed` (Violeta oscuro)
- **Admin:** `#8b5cf6` (Violeta principal)  
- **Agent:** `#14b8a6` (Teal)
- **Owner:** `#f59e0b` (Amber)
- **Tenant:** `#3b82f6` (Blue)

### Tipografía

- **Principal:** Inter (legibilidad moderna, humanista)
- **Monospace:** JetBrains Mono (códigos, datos técnicos)
- **Jerarquía:** 8 niveles (12px → 48px+)
- **Line Height:** 1.25 (tight) → 1.75 (relaxed)

### Espaciado (Sistema 4pt)

Base 4px con preferencia por múltiplos de 8px:
- **Micro:** 4px, 8px
- **Pequeño:** 12px, 16px  
- **Medio:** 24px, 32px
- **Grande:** 48px, 64px
- **Extra Grande:** 96px, 128px

## 🧩 Componentes Principales

### Base Components
- **Button:** 4 variants (primary, secondary, ghost, glass) + loading states
- **Input:** Glass effects, validation states, role-based styling
- **Card:** Hover effects, glassmorphism backgrounds
- **Navigation:** Sidebar + TopNav con backdrop blur

### PropTech Específicos
- **PropertyCard:** Grid/list layouts, status badges, amenities
- **MatchingInterface:** Compatibility scores, swipe gestures
- **PaymentStatus:** Role-based colors, timeline visualization
- **DashboardWidgets:** KPI cards, charts, activity feeds

### Layout Patterns
- **Responsive Grid:** Auto-fit columns con min-width
- **Dashboard Layout:** Sidebar + content + widgets
- **Multi-tenant Theming:** CSS variables dinámicas

## 🛠 Stack Tecnológico

### Core
- **React** + **TypeScript** + **Vite**
- **TailwindCSS** + **Shadcn/ui**
- **Framer Motion** (animaciones)
- **Lucide React** (iconografía)

### Complementarios
- **Radix UI** (primitivos accesibles)
- **Recharts** (visualización datos)
- **Date-fns** (manejo fechas)
- **Clsx + Tailwind Merge** (utility classes)

## 📱 Responsive Breakpoints

```css
xs: 475px   /* Móviles pequeños */
sm: 640px   /* Móviles */
md: 768px   /* Tablets */
lg: 1024px  /* Desktop */
xl: 1280px  /* Desktop grande */
2xl: 1536px /* Ultra wide */
```

### Adaptaciones por Dispositivo
- **Mobile:** Bottom navigation + drawer sidebar
- **Tablet:** Collapsible sidebar + touch-optimized
- **Desktop:** Persistent sidebar + hover states

## 🎭 Multi-tenant Customization

### Tokens Personalizables
```css
:root {
  /* Defaults del sistema */
  --primary-500: #8b5cf6;
  --secondary-500: #14b8a6;
  
  /* Variables customizables por tenant */
  --tenant-primary-500: var(--custom-primary-500, var(--primary-500));
  --tenant-logo-url: var(--custom-logo-url, '');
}
```

### Implementación
1. **API Endpoint:** `/api/tenants/{id}/theme`
2. **React Hook:** `useTenantTheme(tenantId)`
3. **CSS Variables:** Aplicación dinámica al DOM
4. **Preview:** Tiempo real en panel de configuración

## ♿ Accesibilidad & Standards

### WCAG Compliance
- **Contraste:** Mínimo 4.5:1 (AA), preferible 7:1 (AAA)
- **Touch Targets:** Mínimo 44x44px móvil
- **Keyboard Navigation:** Tab order lógico + focus visible
- **Motion:** Respeto a `prefers-reduced-motion`

### Standards Web
- **Semantic HTML:** Estructura accesible
- **ARIA Labels:** Screen reader support
- **Focus Management:** Modal traps + skip links
- **Color Independence:** No solo color para información

## 🚀 Quick Start

### 1. Instalación
```bash
npx create-react-app moon-crm --template typescript
cd moon-crm
npm install tailwindcss @tailwindcss/forms clsx tailwind-merge
npx shadcn-ui@latest init
```

### 2. Configuración
```bash
# Copiar archivos del sistema de diseño
cp design-system/tailwind.config.js ./
cp design-system/tokens/design-tokens.json ./src/lib/
```

### 3. CSS Base
```css
/* src/styles/globals.css */
@tailwind base;
@tailwind components; 
@tailwind utilities;

@layer components {
  .btn-primary {
    @apply bg-primary-500 text-white shadow-glass-md
           hover:bg-primary-600 hover:scale-105
           transition-all duration-300;
  }
}
```

### 4. Primer Componente
```tsx
import { Button } from '@/components/ui/button'

export function App() {
  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="glass-medium backdrop-blur-lg p-8 rounded-xl">
        <h1 className="text-2xl font-bold text-neutral-900 mb-4">
          MoOn CRM Dashboard
        </h1>
        <Button variant="primary" size="lg">
          Comenzar
        </Button>
      </div>
    </div>
  )
}
```

## 📚 Documentación Completa

### Core Files
1. **[Design Tokens](tokens/design-tokens.json)** - Valores W3C format
2. **[Especificación](design-system-specification.md)** - Filosofía y tokens
3. **[Componentes](components/component-library.md)** - Guía implementación
4. **[Patrones PropTech](patterns/proptech-patterns.md)** - UI específicos
5. **[Implementación](guides/implementation-guide.md)** - Setup completo

### Key Concepts
- **Glassmorphism:** Translucidez + blur + profundidad sutil
- **PropTech UI:** Patterns para real estate (properties, matching, payments)
- **Multi-tenant:** Personalización de marca por cliente
- **4 Roles:** Interfaces diferenciadas por tipo de usuario

## 🎯 Use Cases Principales

### Dashboard Administrativo
- KPI cards con glassmorphism
- Charts responsive con theming
- Activity timeline
- Quick actions con role-based colors

### Gestión de Propiedades  
- Property grid con filtros avanzados
- Detailed property view con gallery
- Status management con badges
- Map integration con glassmorphism overlays

### Sistema de Matching
- Compatibility visualization
- User profile cards
- Swipe interface (mobile)
- Algorithm analytics dashboard

### Gestión Financiera
- Payment status tracking
- Revenue charts por tenant
- Multi-currency support
- Commission calculations

## 🔧 Mantenimiento y Updates

### Versionado
- **Major:** Cambios breaking en API de componentes
- **Minor:** Nuevos componentes o patrones
- **Patch:** Bug fixes y mejoras visuales

### Actualización de Tokens
1. Modificar `design-tokens.json`
2. Regenerar CSS variables
3. Validar contraste WCAG
4. Actualizar documentación

### Testing
- **Visual Regression:** Chromatic/Storybook
- **Accessibility:** axe-core automated tests
- **Cross-browser:** BrowserStack matrix
- **Performance:** Lighthouse CI

---

## 📊 Métricas del Sistema

| Métrica | Valor |
|---------|-------|
| **Archivos de documentación** | 6 archivos principales |
| **Líneas de especificación** | 2,012 líneas totales |
| **Componentes base** | 15+ componentes |
| **Tokens de diseño** | 80+ valores |
| **Patrones PropTech** | 25+ patrones específicos |
| **Breakpoints responsive** | 6 breakpoints |
| **Roles soportados** | 4 roles + super admin |

---

**Creado por:** MiniMax Agent  
**Versión:** 1.0.0  
**Fecha:** 2025-11-05  
**Licencia:** MIT

**Para soporte técnico o consultas de implementación, contactar al equipo de desarrollo.**