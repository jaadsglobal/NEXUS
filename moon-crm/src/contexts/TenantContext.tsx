import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { IndustryType, OnboardingState, Tenant } from '../types/database'
import { getIndustryConfig, INDUSTRIES } from '../config/industries'

// Storage keys for demo mode
const STORAGE_KEYS = {
  ONBOARDING: 'nexus_onboarding',
  TENANT: 'nexus_tenant',
}

interface TenantContextType {
  tenant: Tenant | null
  industry: IndustryType
  terminology: typeof INDUSTRIES.real_estate.terminology
  modules: typeof INDUSTRIES.real_estate.modules
  isLoading: boolean
  onboarding: OnboardingState
  setOnboardingStep: (step: OnboardingState['currentStep']) => void
  updateOnboarding: (data: Partial<OnboardingState>) => void
  completeOnboarding: () => Promise<void>
  refreshTenant: () => Promise<void>
  resetDemo: () => void
  setIndustry: (industry: IndustryType) => void
}

const defaultOnboarding: OnboardingState = {
  currentStep: 'industry',
  completed: false,
}

const TenantContext = createContext<TenantContextType | undefined>(undefined)

// Cargar datos guardados del localStorage
const loadFromStorage = <T,>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key)
    if (stored) {
      return JSON.parse(stored) as T
    }
  } catch (e) {
    console.warn('Error loading from storage:', e)
  }
  return defaultValue
}

// Guardar datos en localStorage
const saveToStorage = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.warn('Error saving to storage:', e)
  }
}

export const TenantProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Cargar estado inicial del localStorage (modo demo)
  const [tenant, setTenant] = useState<Tenant | null>(() => 
    loadFromStorage(STORAGE_KEYS.TENANT, null)
  )
  const [isLoading, setIsLoading] = useState(false)
  const [onboarding, setOnboarding] = useState<OnboardingState>(() => 
    loadFromStorage(STORAGE_KEYS.ONBOARDING, defaultOnboarding)
  )

  const industry = tenant?.industry || onboarding.industry || 'real_estate'
  const config = getIndustryConfig(industry)

  // Guardar cambios en localStorage automáticamente
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.ONBOARDING, onboarding)
  }, [onboarding])

  useEffect(() => {
    if (tenant) {
      saveToStorage(STORAGE_KEYS.TENANT, tenant)
    }
  }, [tenant])

  const refreshTenant = async () => {
    // En modo demo, solo recargamos del storage
    const storedTenant = loadFromStorage<Tenant | null>(STORAGE_KEYS.TENANT, null)
    if (storedTenant) {
      setTenant(storedTenant)
    }
  }

  const setOnboardingStep = (step: OnboardingState['currentStep']) => {
    setOnboarding(prev => ({ ...prev, currentStep: step }))
  }

  const updateOnboarding = (data: Partial<OnboardingState>) => {
    setOnboarding(prev => ({ ...prev, ...data }))
  }

  const completeOnboarding = async () => {
    if (!onboarding.industry || !onboarding.companyName) return

    try {
      // Crear tenant en modo demo (localStorage)
      const slug = onboarding.companyName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')

      const demoTenant: Tenant = {
        id: `demo-${Date.now()}`,
        name: onboarding.companyName,
        slug: `${slug}-${Date.now()}`,
        industry: onboarding.industry,
        domains: [],
        branding: {
          primaryColor: onboarding.brandColor || getIndustryConfig(onboarding.industry).color,
          logo: null,
          favicon: null,
        },
        settings: {
          plan: 'starter',
          features: {},
          limits: { seats: 3, properties: 25, leads_monthly: 50, storage_gb: 5 },
          locale: 'es',
          timezone: 'America/Mexico_City',
          currency: 'USD',
          date_format: 'DD/MM/YYYY',
        },
        onboarding_completed: true,
        is_active: true,
        trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      setTenant(demoTenant)
      setOnboarding(prev => ({ ...prev, completed: true, currentStep: 'complete' }))

      // Guardar inmediatamente
      saveToStorage(STORAGE_KEYS.TENANT, demoTenant)
      saveToStorage(STORAGE_KEYS.ONBOARDING, { ...onboarding, completed: true, currentStep: 'complete' })

      console.log('✅ Onboarding completado en modo demo:', demoTenant)
    } catch (error) {
      console.error('Error completing onboarding:', error)
      throw error
    }
  }

  // Función para resetear el demo
  const resetDemo = () => {
    localStorage.removeItem(STORAGE_KEYS.ONBOARDING)
    localStorage.removeItem(STORAGE_KEYS.TENANT)
    setTenant(null)
    setOnboarding(defaultOnboarding)
  }

  // Función para cambiar la industria
  const setIndustry = (newIndustry: IndustryType) => {
    if (tenant) {
      const updatedTenant = {
        ...tenant,
        industry: newIndustry,
        branding: {
          ...tenant.branding,
          primaryColor: getIndustryConfig(newIndustry).color,
        },
      }
      setTenant(updatedTenant)
      saveToStorage(STORAGE_KEYS.TENANT, updatedTenant)
    } else {
      setOnboarding(prev => ({ ...prev, industry: newIndustry }))
    }
  }

  return (
    <TenantContext.Provider
      value={{
        tenant,
        industry,
        terminology: config.terminology,
        modules: config.modules,
        isLoading,
        onboarding,
        setOnboardingStep,
        updateOnboarding,
        completeOnboarding,
        refreshTenant,
        resetDemo,
        setIndustry,
      }}
    >
      {children}
    </TenantContext.Provider>
  )
}

export const useTenant = () => {
  const context = useContext(TenantContext)
  if (context === undefined) {
    throw new Error('useTenant must be used within a TenantProvider')
  }
  return context
}
