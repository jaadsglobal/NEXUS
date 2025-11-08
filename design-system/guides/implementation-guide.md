# Guía de Implementación - Sistema de Diseño MoOn CRM

## 1. Configuración Inicial del Proyecto

### 1.1 Instalación de Dependencias

```bash
# Dependencias principales
npm install react react-dom typescript
npm install tailwindcss postcss autoprefixer
npm install @tailwindcss/forms @tailwindcss/typography @tailwindcss/aspect-ratio
npm install clsx tailwind-merge

# Shadcn/ui setup
npx shadcn-ui@latest init

# Dependencias adicionales para MoOn CRM
npm install lucide-react framer-motion
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu
npm install @radix-ui/react-select @radix-ui/react-toast
npm install recharts date-fns
```

### 1.2 Configuración de Tailwind CSS

1. **Copiar configuración personalizada:**
   ```bash
   cp design-system/tailwind.config.js ./tailwind.config.js
   ```

2. **Configurar PostCSS (postcss.config.js):**
   ```javascript
   module.exports = {
     plugins: {
       tailwindcss: {},
       autoprefixer: {},
     },
   }
   ```

3. **Configurar CSS principal (src/globals.css):**
   ```css
   @tailwind base;
   @tailwind components;
   @tailwind utilities;

   /* Glassmorphism Base Styles */
   @layer base {
     :root {
       /* Design Tokens as CSS Variables */
       --primary-50: #f3f1ff;
       --primary-500: #8b5cf6;
       --primary-700: #6d28d9;
       
       --secondary-500: #14b8a6;
       
       --neutral-50: #fafaf9;
       --neutral-900: #1c1917;
       
       /* Multi-tenant customizable variables */
       --tenant-primary-500: var(--primary-500);
       --tenant-secondary-500: var(--secondary-500);
       --tenant-logo-url: '';
     }
     
     * {
       @apply border-border;
     }
     
     body {
       @apply bg-background text-foreground;
       font-feature-settings: "rlig" 1, "calt" 1;
     }
   }

   /* Component Layer */
   @layer components {
     /* Button variants */
     .btn-primary {
       @apply bg-primary-500 text-white shadow-glass-md
              hover:bg-primary-600 hover:shadow-glass-lg hover:scale-105
              active:bg-primary-700 active:scale-100
              disabled:bg-neutral-200 disabled:text-neutral-400 disabled:opacity-60
              transition-all duration-300;
     }
     
     .btn-glass {
       @apply bg-glass-medium backdrop-blur-md border border-white/20
              hover:bg-glass-heavy hover:backdrop-blur-lg
              active:scale-95 transition-all duration-300;
     }
     
     /* Input variants */
     .input-glass {
       @apply bg-glass-light backdrop-blur-md border border-white/20
              focus:bg-glass-medium focus:border-primary-300
              focus:ring-2 focus:ring-primary-500/20
              transition-all duration-300;
     }
     
     /* Card variants */
     .card-glass {
       @apply bg-glass-medium backdrop-blur-lg border border-white/20
              shadow-glass-md rounded-xl;
     }
     
     /* Property card specific */
     .property-card {
       @apply card-glass p-6 hover:shadow-glass-lg hover:-translate-y-1
              transition-all duration-300;
     }
   }
   ```

## 2. Estructura de Archivos Recomendada

```
src/
├── components/
│   ├── ui/                    # Componentes base de Shadcn/ui customizados
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   └── ...
│   ├── proptech/              # Componentes específicos PropTech
│   │   ├── property-card.tsx
│   │   ├── matching-interface.tsx
│   │   ├── payment-status.tsx
│   │   └── ...
│   ├── layout/                # Componentes de layout
│   │   ├── sidebar.tsx
│   │   ├── top-nav.tsx
│   │   └── dashboard-layout.tsx
│   └── charts/                # Componentes de visualización
│       ├── revenue-chart.tsx
│       └── occupancy-chart.tsx
├── lib/
│   ├── utils.ts              # Utilidades (clsx, cn function)
│   ├── design-tokens.ts      # Tokens importados como constantes
│   └── tenant-theme.ts       # Lógica de temas multi-tenant
├── hooks/
│   ├── use-tenant-theme.ts   # Hook para temas personalizados
│   └── use-glassmorphism.ts  # Hook para efectos glass
├── styles/
│   ├── globals.css           # Estilos globales
│   └── components.css        # Estilos de componentes específicos
└── types/
    ├── ui.ts                 # Tipos de UI
    ├── property.ts           # Tipos PropTech
    └── tenant.ts             # Tipos multi-tenant
```

## 3. Implementación de Componentes Base

### 3.1 Button Component Customizado

```typescript
// src/components/ui/button.tsx
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "btn-primary",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        glass: "btn-glass",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        sm: "h-9 rounded-md px-3",
        md: "h-10 px-4 py-2",
        lg: "h-11 rounded-md px-8",
        xl: "h-12 rounded-lg px-8",
      },
      role: {
        "super-admin": "role-badge-super-admin",
        "admin": "role-badge-admin", 
        "agent": "role-badge-agent",
        "owner": "role-badge-owner",
        "tenant": "role-badge-tenant",
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, role, asChild = false, loading, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, role, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {children}
      </Comp>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
```

### 3.2 Property Card Component

```typescript
// src/components/proptech/property-card.tsx
import React from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MapPin, Users, Calendar, Euro } from 'lucide-react'
import { cn } from '@/lib/utils'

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
    availableFrom?: Date
  }
  variant?: 'grid' | 'list'
  onSelect?: (propertyId: string) => void
  className?: string
}

export function PropertyCard({ property, variant = 'grid', onSelect, className }: PropertyCardProps) {
  const statusColors = {
    available: 'bg-green-100 text-green-800',
    occupied: 'bg-blue-100 text-blue-800', 
    maintenance: 'bg-orange-100 text-orange-800',
  }
  
  const typeLabels = {
    apartment: 'Apartamento',
    house: 'Casa',
    room: 'Habitación',
    studio: 'Estudio',
  }
  
  return (
    <Card className={cn(
      'property-card cursor-pointer',
      variant === 'list' && 'flex flex-row',
      className
    )} onClick={() => onSelect?.(property.id)}>
      <div className={cn(
        'relative',
        variant === 'list' ? 'w-48 flex-shrink-0' : 'w-full'
      )}>
        <img
          src={property.images[0]}
          alt={property.title}
          className="w-full h-48 object-cover rounded-t-xl"
        />
        <Badge 
          className={cn(
            'absolute top-3 right-3',
            statusColors[property.status]
          )}
        >
          {property.status === 'available' ? 'Disponible' : 
           property.status === 'occupied' ? 'Ocupado' : 'Mantenimiento'}
        </Badge>
      </div>
      
      <CardContent className="p-6 flex-1">
        <div className="space-y-3">
          <div>
            <h3 className="text-lg font-semibold text-neutral-900">{property.title}</h3>
            <div className="flex items-center text-sm text-neutral-600 mt-1">
              <MapPin className="w-4 h-4 mr-1" />
              {property.location}
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <Badge variant="outline">{typeLabels[property.type]}</Badge>
            <div className="text-right">
              <div className="text-xl font-bold text-primary-600">
                €{property.priceRange.min} - €{property.priceRange.max}
              </div>
              <div className="text-sm text-neutral-500">/mes</div>
            </div>
          </div>
          
          {property.availableFrom && (
            <div className="flex items-center text-sm text-neutral-600">
              <Calendar className="w-4 h-4 mr-2" />
              Disponible desde {property.availableFrom.toLocaleDateString()}
            </div>
          )}
          
          <div className="flex flex-wrap gap-2">
            {property.amenities.slice(0, 3).map((amenity) => (
              <Badge key={amenity} variant="secondary" className="text-xs">
                {amenity}
              </Badge>
            ))}
            {property.amenities.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{property.amenities.length - 3} más
              </Badge>
            )}
          </div>
          
          <div className="flex gap-2 pt-2">
            <Button variant="primary" size="sm" className="flex-1">
              Ver Detalles
            </Button>
            <Button variant="glass" size="sm">
              Contactar
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
```

## 4. Hooks Personalizados

### 4.1 Hook para Temas Multi-tenant

```typescript
// src/hooks/use-tenant-theme.ts
import { useEffect, useState } from 'react'

interface TenantTheme {
  primaryColor: string
  secondaryColor: string
  logoUrl?: string
  fontFamily?: string
}

interface UseTenantThemeReturn {
  theme: TenantTheme
  updateTheme: (newTheme: Partial<TenantTheme>) => void
  resetTheme: () => void
}

const defaultTheme: TenantTheme = {
  primaryColor: '#8b5cf6',
  secondaryColor: '#14b8a6',
}

export function useTenantTheme(tenantId?: string): UseTenantThemeReturn {
  const [theme, setTheme] = useState<TenantTheme>(defaultTheme)
  
  useEffect(() => {
    if (tenantId) {
      // Cargar tema personalizado del tenant desde API
      loadTenantTheme(tenantId).then(setTheme)
    } else {
      setTheme(defaultTheme)
    }
  }, [tenantId])
  
  useEffect(() => {
    // Aplicar CSS variables al DOM
    const root = document.documentElement
    root.style.setProperty('--tenant-primary-500', theme.primaryColor)
    root.style.setProperty('--tenant-secondary-500', theme.secondaryColor)
    
    if (theme.logoUrl) {
      root.style.setProperty('--tenant-logo-url', `url(${theme.logoUrl})`)
    }
    
    if (theme.fontFamily) {
      root.style.setProperty('--tenant-font-family', theme.fontFamily)
    }
  }, [theme])
  
  const updateTheme = (newTheme: Partial<TenantTheme>) => {
    setTheme(current => ({ ...current, ...newTheme }))
    
    // Persistir cambios en API
    if (tenantId) {
      saveTenantTheme(tenantId, { ...theme, ...newTheme })
    }
  }
  
  const resetTheme = () => {
    setTheme(defaultTheme)
  }
  
  return { theme, updateTheme, resetTheme }
}

async function loadTenantTheme(tenantId: string): Promise<TenantTheme> {
  // Implementar llamada a API
  const response = await fetch(`/api/tenants/${tenantId}/theme`)
  return response.json()
}

async function saveTenantTheme(tenantId: string, theme: TenantTheme): Promise<void> {
  // Implementar guardado en API
  await fetch(`/api/tenants/${tenantId}/theme`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(theme),
  })
}
```

### 4.2 Hook para Efectos Glassmorphism

```typescript
// src/hooks/use-glassmorphism.ts
import { useState, useEffect } from 'react'

interface GlassmorphismConfig {
  blur: 'sm' | 'md' | 'lg' | 'xl'
  opacity: 'light' | 'medium' | 'heavy'
  animated: boolean
}

export function useGlassmorphism(config: GlassmorphismConfig) {
  const [isHovered, setIsHovered] = useState(false)
  const [isActive, setIsActive] = useState(false)
  
  const getGlassClasses = () => {
    const base = `glass-${config.opacity} backdrop-blur-${config.blur}`
    const hover = config.animated ? 'glass-hover' : ''
    const active = config.animated ? 'glass-active' : ''
    
    return `${base} ${hover} ${active}`.trim()
  }
  
  const glassmorphismProps = {
    className: getGlassClasses(),
    onMouseEnter: () => setIsHovered(true),
    onMouseLeave: () => setIsHovered(false),
    onMouseDown: () => setIsActive(true),
    onMouseUp: () => setIsActive(false),
  }
  
  return {
    glassmorphismProps,
    isHovered,
    isActive,
  }
}
```

## 5. Configuración de Shadcn/ui

### 5.1 Customización de components.json

```json
{
  "style": "default",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "src/styles/globals.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils"
  }
}
```

### 5.2 Utilidad cn personalizada

```typescript
// src/lib/utils.ts
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Utilidades específicas para glassmorphism
export function glassVariant(variant: 'light' | 'medium' | 'heavy') {
  return {
    light: 'glass-light',
    medium: 'glass-medium', 
    heavy: 'glass-heavy',
  }[variant]
}

export function roleColor(role: string) {
  const colors = {
    'super-admin': 'text-purple-600 bg-purple-100',
    'admin': 'text-violet-600 bg-violet-100',
    'agent': 'text-teal-600 bg-teal-100',
    'owner': 'text-amber-600 bg-amber-100',
    'tenant': 'text-blue-600 bg-blue-100',
  }
  return colors[role as keyof typeof colors] || 'text-neutral-600 bg-neutral-100'
}
```

## 6. Testing y Validación

### 6.1 Tests de Componentes

```typescript
// src/components/__tests__/property-card.test.tsx
import { render, screen } from '@testing-library/react'
import { PropertyCard } from '../proptech/property-card'

const mockProperty = {
  id: '1',
  title: 'Apartamento Moderno',
  location: 'Madrid Centro',
  type: 'apartment' as const,
  priceRange: { min: 800, max: 1200 },
  images: ['https://example.com/image.jpg'],
  amenities: ['WiFi', 'Cocina', 'Terraza'],
  status: 'available' as const,
}

describe('PropertyCard', () => {
  it('renders property information correctly', () => {
    render(<PropertyCard property={mockProperty} />)
    
    expect(screen.getByText('Apartamento Moderno')).toBeInTheDocument()
    expect(screen.getByText('Madrid Centro')).toBeInTheDocument()
    expect(screen.getByText('€800 - €1200')).toBeInTheDocument()
    expect(screen.getByText('Disponible')).toBeInTheDocument()
  })
  
  it('applies glassmorphism styles', () => {
    const { container } = render(<PropertyCard property={mockProperty} />)
    const card = container.querySelector('.property-card')
    
    expect(card).toHaveClass('glass-medium')
    expect(card).toHaveClass('backdrop-blur-lg')
  })
})
```

### 6.2 Validación de Accesibilidad

```typescript
// src/utils/accessibility.ts
export function validateContrast(foreground: string, background: string): boolean {
  // Implementar cálculo de contraste WCAG
  const ratio = calculateContrastRatio(foreground, background)
  return ratio >= 4.5 // WCAG AA standard
}

export function validateTouchTarget(element: HTMLElement): boolean {
  const rect = element.getBoundingClientRect()
  return rect.width >= 44 && rect.height >= 44
}
```

## 7. Deployment y Optimización

### 7.1 Configuración de Build

```javascript
// next.config.js (si usas Next.js)
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizeCss: true,
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  webpack: (config) => {
    // Optimizar bundle size de glassmorphism
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, 'src'),
    }
    return config
  },
}

module.exports = nextConfig
```

### 7.2 Performance Optimization

```typescript
// src/lib/performance.ts
import { lazy, Suspense } from 'react'

// Lazy loading de componentes pesados
export const PropertyMap = lazy(() => import('@/components/proptech/property-map'))
export const ChartDashboard = lazy(() => import('@/components/charts/dashboard'))

// Wrapper con suspense y glassmorphism loading
export function LazyGlassComponent({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={
      <div className="glass-medium backdrop-blur-lg rounded-xl p-6 animate-pulse">
        <div className="skeleton h-32 w-full rounded"></div>
      </div>
    }>
      {children}
    </Suspense>
  )
}
```

## 8. Checklist de Implementación

### ✅ Setup Base
- [ ] Configurar Tailwind con config personalizada
- [ ] Instalar y configurar Shadcn/ui
- [ ] Implementar CSS variables para multi-tenant
- [ ] Configurar estructura de archivos

### ✅ Componentes Core
- [ ] Button con variants glassmorphism
- [ ] Input con efectos glass
- [ ] Card con hover effects
- [ ] Navigation con backdrop blur

### ✅ Componentes PropTech
- [ ] PropertyCard con todos los estados
- [ ] MatchingInterface con progress rings
- [ ] PaymentStatus con role colors
- [ ] DashboardWidgets responsivos

### ✅ Multi-tenant
- [ ] Hook useTenantTheme funcional
- [ ] CSS variables dinámicas
- [ ] API endpoints para temas
- [ ] Preview en tiempo real

### ✅ Testing & QA
- [ ] Tests unitarios de componentes
- [ ] Validación de contraste WCAG
- [ ] Tests de responsive design
- [ ] Performance audit

### ✅ Production Ready
- [ ] Bundle optimization
- [ ] Lazy loading implementado
- [ ] Error boundaries
- [ ] Analytics y monitoring

---

**Versión:** 1.0.0  
**Última actualización:** 2025-11-05