import { useEffect } from 'react'
import type { IndustryType } from '../types/database'

/**
 * Hook para aplicar el tema de industria dinámicamente
 * Actualiza las variables CSS del documento según la industria seleccionada
 */
export function useIndustryTheme(industry: IndustryType | null) {
  useEffect(() => {
    if (!industry) return

    // Remover todas las clases de tema previas
    const themeClasses = [
      'theme-real_estate',
      'theme-education', 
      'theme-ecommerce',
      'theme-healthcare',
      'theme-legal',
      'theme-services',
      'theme-fitness',
      'theme-hospitality'
    ]
    
    document.documentElement.classList.remove(...themeClasses)
    
    // Aplicar la clase de tema actual
    document.documentElement.classList.add(`theme-${industry}`)
    
    // También actualizar el color del meta tag para dispositivos móviles
    const metaThemeColor = document.querySelector('meta[name="theme-color"]')
    if (metaThemeColor) {
      const colors: Record<IndustryType, string> = {
        real_estate: '#8b5cf6',
        education: '#3b82f6',
        ecommerce: '#f97316',
        healthcare: '#10b981',
        legal: '#6366f1',
        services: '#ec4899',
        fitness: '#ef4444',
        hospitality: '#14b8a6',
        marketing_agency: '#f97316'
      }
      metaThemeColor.setAttribute('content', colors[industry])
    }
  }, [industry])
}

/**
 * Hook para obtener colores de la industria actual
 */
export function useIndustryColors(industry: IndustryType | null) {
  const defaultColors = {
    primary: '#8b5cf6',
    primaryLight: '#a78bfa',
    primaryDark: '#7c3aed',
    gradient: 'linear-gradient(135deg, #8b5cf6, #6366f1)'
  }

  if (!industry) return defaultColors

  const colorMap: Record<IndustryType, typeof defaultColors> = {
    real_estate: {
      primary: '#8b5cf6',
      primaryLight: '#a78bfa',
      primaryDark: '#7c3aed',
      gradient: 'linear-gradient(135deg, #8b5cf6, #6366f1)'
    },
    education: {
      primary: '#3b82f6',
      primaryLight: '#60a5fa',
      primaryDark: '#2563eb',
      gradient: 'linear-gradient(135deg, #3b82f6, #0ea5e9)'
    },
    ecommerce: {
      primary: '#f97316',
      primaryLight: '#fb923c',
      primaryDark: '#ea580c',
      gradient: 'linear-gradient(135deg, #f97316, #eab308)'
    },
    healthcare: {
      primary: '#10b981',
      primaryLight: '#34d399',
      primaryDark: '#059669',
      gradient: 'linear-gradient(135deg, #10b981, #14b8a6)'
    },
    legal: {
      primary: '#6366f1',
      primaryLight: '#818cf8',
      primaryDark: '#4f46e5',
      gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)'
    },
    services: {
      primary: '#ec4899',
      primaryLight: '#f472b6',
      primaryDark: '#db2777',
      gradient: 'linear-gradient(135deg, #ec4899, #f43f5e)'
    },
    fitness: {
      primary: '#ef4444',
      primaryLight: '#f87171',
      primaryDark: '#dc2626',
      gradient: 'linear-gradient(135deg, #ef4444, #f97316)'
    },
    hospitality: {
      primary: '#14b8a6',
      primaryLight: '#2dd4bf',
      primaryDark: '#0d9488',
      gradient: 'linear-gradient(135deg, #14b8a6, #06b6d4)'
    },
    marketing_agency: {
      primary: '#f97316',
      primaryLight: '#fb923c',
      primaryDark: '#ea580c',
      gradient: 'linear-gradient(135deg, #f97316, #ef4444)'
    }
  }

  return colorMap[industry]
}
