import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTenant } from '@/contexts/TenantContext'
import { INDUSTRIES, getIndustryConfig } from '@/config/industries'
import { IndustryType } from '@/types/database'
import {
  Building2,
  BookOpen,
  ShoppingCart,
  Heart,
  Scale,
  Briefcase,
  Dumbbell,
  Hotel,
  ChevronDown,
  Check,
  Sparkles,
  X,
  Rocket
} from 'lucide-react'

const INDUSTRY_ICONS: Record<IndustryType, React.ElementType> = {
  real_estate: Building2,
  education: BookOpen,
  ecommerce: ShoppingCart,
  healthcare: Heart,
  legal: Scale,
  services: Briefcase,
  fitness: Dumbbell,
  hospitality: Hotel,
  marketing_agency: Rocket,
}

interface IndustrySwitcherProps {
  variant?: 'dropdown' | 'modal' | 'inline'
  onSelect?: (industry: IndustryType) => void
}

export function IndustrySwitcher({ variant = 'dropdown', onSelect }: IndustrySwitcherProps) {
  const { industry, setIndustry, tenant } = useTenant()
  const [isOpen, setIsOpen] = useState(false)
  const currentConfig = getIndustryConfig(industry)

  const handleSelect = (newIndustry: IndustryType) => {
    setIndustry(newIndustry)
    setIsOpen(false)
    onSelect?.(newIndustry)
  }

  const industries = Object.values(INDUSTRIES)

  if (variant === 'inline') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {industries.map((config) => {
          const Icon = INDUSTRY_ICONS[config.id]
          const isSelected = config.id === industry
          return (
            <motion.button
              key={config.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelect(config.id)}
              className={`relative p-6 rounded-2xl border-2 text-left transition-all duration-200 ${
                isSelected
                  ? 'border-primary-500 bg-primary-50 shadow-lg'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
              }`}
            >
              {isSelected && (
                <div className="absolute top-3 right-3">
                  <div 
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white"
                    style={{ backgroundColor: config.color }}
                  >
                    <Check className="w-4 h-4" />
                  </div>
                </div>
              )}
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                style={{ 
                  backgroundColor: `${config.color}20`,
                  color: config.color 
                }}
              >
                <Icon className="w-6 h-6" />
              </div>
              <div className="text-2xl mb-2">{config.icon}</div>
              <h3 className="font-semibold text-gray-900 text-lg">{config.name}</h3>
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">{config.description}</p>
              <div className="mt-4 flex flex-wrap gap-1">
                {config.modules.slice(0, 3).map((mod) => (
                  <span 
                    key={mod.id}
                    className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full"
                  >
                    {mod.name}
                  </span>
                ))}
                {config.modules.length > 3 && (
                  <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                    +{config.modules.length - 3}
                  </span>
                )}
              </div>
            </motion.button>
          )
        })}
      </div>
    )
  }

  if (variant === 'modal') {
    return (
      <>
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-200"
        >
          <Sparkles className="w-4 h-4" />
          <span className="font-medium">Cambiar Industria</span>
        </button>

        <AnimatePresence>
          {isOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                onClick={() => setIsOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[900px] md:max-h-[80vh] bg-white rounded-3xl shadow-2xl z-50 overflow-hidden"
              >
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Selector de Industria</h2>
                    <p className="text-gray-500 mt-1">Elige el sector para ver su configuración CRM personalizada</p>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {industries.map((config) => {
                      const Icon = INDUSTRY_ICONS[config.id]
                      const isSelected = config.id === industry
                      return (
                        <motion.button
                          key={config.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleSelect(config.id)}
                          className={`relative p-5 rounded-2xl border-2 text-left transition-all duration-200 ${
                            isSelected
                              ? 'border-primary-500 bg-primary-50 shadow-lg'
                              : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                          }`}
                        >
                          {isSelected && (
                            <div className="absolute top-3 right-3">
                              <div 
                                className="w-6 h-6 rounded-full flex items-center justify-center text-white"
                                style={{ backgroundColor: config.color }}
                              >
                                <Check className="w-4 h-4" />
                              </div>
                            </div>
                          )}
                          <div className="flex items-center gap-3 mb-3">
                            <div 
                              className="w-10 h-10 rounded-xl flex items-center justify-center"
                              style={{ 
                                backgroundColor: `${config.color}20`,
                                color: config.color 
                              }}
                            >
                              <Icon className="w-5 h-5" />
                            </div>
                            <span className="text-2xl">{config.icon}</span>
                          </div>
                          <h3 className="font-semibold text-gray-900">{config.name}</h3>
                          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{config.description}</p>
                        </motion.button>
                      )
                    })}
                  </div>
                </div>
                <div className="p-6 border-t border-gray-100 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">
                      <span className="font-medium text-gray-900">Industria actual:</span> {currentConfig.name} {currentConfig.icon}
                    </p>
                    <button
                      onClick={() => setIsOpen(false)}
                      className="px-6 py-2 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors font-medium"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </>
    )
  }

  // Default: dropdown variant
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded-xl transition-colors"
      >
        <div 
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm"
          style={{ backgroundColor: currentConfig.color }}
        >
          {currentConfig.icon}
        </div>
        <span className="font-medium text-gray-900 hidden sm:block">{currentConfig.name}</span>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden"
            >
              <div className="p-3 border-b border-gray-100">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Cambiar industria
                </p>
              </div>
              <div className="max-h-80 overflow-y-auto p-2">
                {industries.map((config) => {
                  const Icon = INDUSTRY_ICONS[config.id]
                  const isSelected = config.id === industry
                  return (
                    <button
                      key={config.id}
                      onClick={() => handleSelect(config.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-200 ${
                        isSelected
                          ? 'bg-primary-50 text-primary-700'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ 
                          backgroundColor: `${config.color}20`,
                          color: config.color 
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{config.name}</span>
                          <span>{config.icon}</span>
                        </div>
                        <p className="text-xs text-gray-500 truncate">{config.description}</p>
                      </div>
                      {isSelected && (
                        <Check className="w-5 h-5 text-primary-500 flex-shrink-0" />
                      )}
                    </button>
                  )
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
