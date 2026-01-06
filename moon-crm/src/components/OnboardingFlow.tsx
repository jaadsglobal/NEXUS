import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Building2, 
  Users, 
  Palette, 
  Mail,
  Sparkles,
  Rocket,
  Smartphone,
  Upload,
  Contact
} from 'lucide-react'
import { useTenant } from '../contexts/TenantContext'
import { INDUSTRY_LIST, getIndustryConfig } from '../config/industries'
import { IndustryType, OnboardingStep } from '../types/database'
import { Button } from './ui/Button'
import { Input } from './ui/Input'

const STEPS: { id: OnboardingStep; title: string; icon: React.ReactNode }[] = [
  { id: 'industry', title: 'Tu Industria', icon: <Building2 className="w-5 h-5" /> },
  { id: 'company', title: 'Tu Empresa', icon: <Users className="w-5 h-5" /> },
  { id: 'customize', title: 'Personalizar', icon: <Palette className="w-5 h-5" /> },
  { id: 'team', title: 'Tu Equipo', icon: <Mail className="w-5 h-5" /> },
]

const COMPANY_SIZES = [
  { value: 'solo', label: 'Solo yo', icon: '👤' },
  { value: '2-5', label: '2-5 personas', icon: '👥' },
  { value: '6-20', label: '6-20 personas', icon: '🏢' },
  { value: '21-50', label: '21-50 personas', icon: '🏬' },
  { value: '50+', label: 'Más de 50', icon: '🌆' },
]

const GOALS = [
  { value: 'more_sales', label: 'Aumentar ventas', icon: '📈' },
  { value: 'organize', label: 'Organizar contactos', icon: '📋' },
  { value: 'automation', label: 'Automatizar procesos', icon: '🤖' },
  { value: 'team', label: 'Colaborar en equipo', icon: '🤝' },
  { value: 'analytics', label: 'Mejores reportes', icon: '📊' },
  { value: 'customer_service', label: 'Mejorar atención', icon: '💬' },
]

export const OnboardingFlow: React.FC = () => {
  const { onboarding, updateOnboarding, setOnboardingStep, completeOnboarding } = useTenant()
  const [isLoading, setIsLoading] = useState(false)
  const [teamEmail, setTeamEmail] = useState('')
  const [syncContactsStatus, setSyncContactsStatus] = useState<'idle' | 'requesting' | 'granted' | 'denied'>('idle')
  const [importedContacts, setImportedContacts] = useState<number>(0)

  const currentStepIndex = STEPS.findIndex(s => s.id === onboarding.currentStep)
  const progress = ((currentStepIndex + 1) / STEPS.length) * 100

  const handleNext = async () => {
    const nextIndex = currentStepIndex + 1
    if (nextIndex < STEPS.length) {
      setOnboardingStep(STEPS[nextIndex].id)
    } else {
      setIsLoading(true)
      try {
        await completeOnboarding()
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setIsLoading(false)
      }
    }
  }

  const handleBack = () => {
    const prevIndex = currentStepIndex - 1
    if (prevIndex >= 0) {
      setOnboardingStep(STEPS[prevIndex].id)
    }
  }

  const canProceed = () => {
    switch (onboarding.currentStep) {
      case 'industry':
        return !!onboarding.industry
      case 'company':
        return !!onboarding.companyName && !!onboarding.companySize
      case 'customize':
        return true
      case 'team':
        return true
      default:
        return false
    }
  }

  const addTeamEmail = () => {
    if (teamEmail && !onboarding.teamEmails?.includes(teamEmail)) {
      updateOnboarding({ 
        teamEmails: [...(onboarding.teamEmails || []), teamEmail] 
      })
      setTeamEmail('')
    }
  }

  const removeTeamEmail = (email: string) => {
    updateOnboarding({ 
      teamEmails: onboarding.teamEmails?.filter(e => e !== email) 
    })
  }

  // Función para solicitar permisos de contactos (Contact Picker API)
  const handleSyncContacts = async () => {
    setSyncContactsStatus('requesting')
    
    try {
      // Verificar si la API está disponible (solo en móviles con soporte)
      if ('contacts' in navigator && 'ContactsManager' in window) {
        const props = ['name', 'email', 'tel']
        const opts = { multiple: true }
        
        // @ts-ignore - API experimental
        const contacts = await navigator.contacts.select(props, opts)
        
        if (contacts && contacts.length > 0) {
          setImportedContacts(contacts.length)
          setSyncContactsStatus('granted')
          
          // Guardar contactos importados
          const importedEmails = contacts
            .filter((c: any) => c.email && c.email.length > 0)
            .map((c: any) => c.email[0])
          
          updateOnboarding({ 
            importedContacts: contacts.length,
            teamEmails: [...(onboarding.teamEmails || []), ...importedEmails]
          })
        }
      } else {
        // Fallback: mostrar input de archivo para vCard
        setSyncContactsStatus('denied')
        // En desktop mostramos opción de subir archivo
      }
    } catch (error) {
      console.error('Error syncing contacts:', error)
      setSyncContactsStatus('denied')
    }
  }

  // Función para importar contactos desde archivo
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      // Parsear CSV o vCard básico
      const lines = content.split('\n')
      const emails: string[] = []
      
      lines.forEach(line => {
        // Buscar emails en el contenido
        const emailMatch = line.match(/[\w.-]+@[\w.-]+\.\w+/)
        if (emailMatch) {
          emails.push(emailMatch[0])
        }
      })

      if (emails.length > 0) {
        setImportedContacts(emails.length)
        setSyncContactsStatus('granted')
        updateOnboarding({ 
          teamEmails: [...(onboarding.teamEmails || []), ...emails.slice(0, 10)]
        })
      }
    }
    reader.readAsText(file)
  }

  const selectedIndustryConfig = onboarding.industry 
    ? getIndustryConfig(onboarding.industry) 
    : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-4xl"
      >
        {/* Card */}
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl border border-white/20 shadow-2xl overflow-hidden">
          {/* Progress Bar */}
          <div className="h-1 bg-white/10">
            <motion.div
              className="h-full bg-gradient-to-r from-violet-500 to-purple-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          {/* Steps Indicator */}
          <div className="flex justify-between px-8 pt-8">
            {STEPS.map((step, index) => (
              <div
                key={step.id}
                className={`flex items-center gap-2 ${
                  index <= currentStepIndex ? 'text-white' : 'text-white/40'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                    index < currentStepIndex
                      ? 'bg-green-500'
                      : index === currentStepIndex
                      ? 'bg-gradient-to-r from-violet-500 to-purple-500'
                      : 'bg-white/10'
                  }`}
                >
                  {index < currentStepIndex ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    step.icon
                  )}
                </div>
                <span className="hidden sm:block text-sm font-medium">{step.title}</span>
              </div>
            ))}
          </div>

          {/* Content */}
          <div className="p-8 min-h-[500px]">
            <AnimatePresence mode="wait">
              {/* Step 1: Industry Selection */}
              {onboarding.currentStep === 'industry' && (
                <motion.div
                  key="industry"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-white mb-2">
                      ¿En qué industria trabajas?
                    </h2>
                    <p className="text-white/60">
                      Personalizaremos todo para tu sector
                    </p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {INDUSTRY_LIST.map((industry) => (
                      <motion.button
                        key={industry.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => updateOnboarding({ industry: industry.id })}
                        className={`relative p-6 rounded-2xl border-2 transition-all duration-300 text-left group ${
                          onboarding.industry === industry.id
                            ? 'border-white bg-white/20'
                            : 'border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10'
                        }`}
                      >
                        <span className="text-4xl mb-3 block">{industry.icon}</span>
                        <h3 className="font-semibold text-white mb-1">{industry.name}</h3>
                        <p className="text-xs text-white/50 line-clamp-2">{industry.description}</p>
                        
                        {onboarding.industry === industry.id && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute top-3 right-3 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
                          >
                            <Check className="w-4 h-4 text-white" />
                          </motion.div>
                        )}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 2: Company Info */}
              {onboarding.currentStep === 'company' && (
                <motion.div
                  key="company"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-white mb-2">
                      Cuéntanos sobre tu empresa
                    </h2>
                    <p className="text-white/60">
                      Esto nos ayuda a configurar tu espacio de trabajo
                    </p>
                  </div>

                  <div className="max-w-md mx-auto space-y-6">
                    <div>
                      <label className="block text-white/80 text-sm font-medium mb-2">
                        Nombre de tu empresa
                      </label>
                      <input
                        type="text"
                        value={onboarding.companyName || ''}
                        onChange={(e) => updateOnboarding({ companyName: e.target.value })}
                        placeholder="Ej: Mi Empresa S.A."
                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-white/80 text-sm font-medium mb-3">
                        Tamaño de tu equipo
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {COMPANY_SIZES.map((size) => (
                          <button
                            key={size.value}
                            onClick={() => updateOnboarding({ companySize: size.value })}
                            className={`p-4 rounded-xl border-2 transition-all ${
                              onboarding.companySize === size.value
                                ? 'border-white bg-white/20'
                                : 'border-white/10 bg-white/5 hover:border-white/30'
                            }`}
                          >
                            <span className="text-2xl mb-1 block">{size.icon}</span>
                            <span className="text-white text-sm">{size.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-white/80 text-sm font-medium mb-3">
                        ¿Qué quieres lograr? (opcional)
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {GOALS.map((goal) => (
                          <button
                            key={goal.value}
                            onClick={() => {
                              const current = onboarding.goals || []
                              const updated = current.includes(goal.value)
                                ? current.filter(g => g !== goal.value)
                                : [...current, goal.value]
                              updateOnboarding({ goals: updated })
                            }}
                            className={`p-3 rounded-lg border text-left transition-all flex items-center gap-2 ${
                              onboarding.goals?.includes(goal.value)
                                ? 'border-purple-500 bg-purple-500/20'
                                : 'border-white/10 bg-white/5 hover:border-white/30'
                            }`}
                          >
                            <span>{goal.icon}</span>
                            <span className="text-white text-sm">{goal.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Customize */}
              {onboarding.currentStep === 'customize' && (
                <motion.div
                  key="customize"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-white mb-2">
                      Personaliza tu CRM
                    </h2>
                    <p className="text-white/60">
                      Elige los colores de tu marca
                    </p>
                  </div>

                  <div className="max-w-md mx-auto space-y-8">
                    <div>
                      <label className="block text-white/80 text-sm font-medium mb-4">
                        Color principal
                      </label>
                      <div className="flex flex-wrap gap-3 justify-center">
                        {[
                          '#8b5cf6', '#6366f1', '#3b82f6', '#0ea5e9',
                          '#14b8a6', '#10b981', '#22c55e', '#84cc16',
                          '#eab308', '#f59e0b', '#f97316', '#ef4444',
                          '#ec4899', '#d946ef', '#a855f7', '#6b7280'
                        ].map((color) => (
                          <button
                            key={color}
                            onClick={() => updateOnboarding({ brandColor: color })}
                            className={`w-12 h-12 rounded-full transition-transform hover:scale-110 ${
                              onboarding.brandColor === color ? 'ring-4 ring-white ring-offset-2 ring-offset-transparent scale-110' : ''
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Preview Card */}
                    <div className="mt-8">
                      <label className="block text-white/80 text-sm font-medium mb-4 text-center">
                        Vista previa
                      </label>
                      <div 
                        className="p-6 rounded-2xl border border-white/20"
                        style={{ 
                          background: `linear-gradient(135deg, ${onboarding.brandColor || selectedIndustryConfig?.color || '#8b5cf6'}20, transparent)` 
                        }}
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <div 
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold"
                            style={{ backgroundColor: onboarding.brandColor || selectedIndustryConfig?.color || '#8b5cf6' }}
                          >
                            {onboarding.companyName?.charAt(0) || 'M'}
                          </div>
                          <div>
                            <h4 className="text-white font-semibold">{onboarding.companyName || 'Tu Empresa'}</h4>
                            <p className="text-white/50 text-sm">{selectedIndustryConfig?.name}</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="h-2 rounded-full bg-white/10 w-3/4" />
                          <div className="h-2 rounded-full bg-white/10 w-1/2" />
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 4: Team */}
              {onboarding.currentStep === 'team' && (
                <motion.div
                  key="team"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-white mb-2">
                      Invita a tu equipo
                    </h2>
                    <p className="text-white/60">
                      Puedes invitar ahora o hacerlo después
                    </p>
                  </div>

                  <div className="max-w-md mx-auto space-y-6">
                    <div className="flex gap-2">
                      <input
                        type="email"
                        value={teamEmail}
                        onChange={(e) => setTeamEmail(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addTeamEmail()}
                        placeholder="correo@ejemplo.com"
                        className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                      <button
                        onClick={addTeamEmail}
                        className="px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-xl transition-colors"
                      >
                        Agregar
                      </button>
                    </div>

                    {/* Email List */}
                    <div className="space-y-2">
                      {onboarding.teamEmails?.map((email) => (
                        <div
                          key={email}
                          className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
                        >
                          <span className="text-white text-sm truncate">{email}</span>
                          <button
                            onClick={() => removeTeamEmail(email)}
                            className="text-white/50 hover:text-red-400 ml-2"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Sincronizar Contactos - Sección Opcional */}
                    <div className="mt-6 p-4 bg-white/5 rounded-xl border border-white/10">
                      <div className="flex items-center gap-3 mb-3">
                        <Smartphone className="w-5 h-5 text-purple-400" />
                        <h4 className="text-white font-medium">Importar contactos</h4>
                        <span className="text-xs text-white/40 bg-white/10 px-2 py-0.5 rounded-full">
                          Opcional
                        </span>
                      </div>
                      <p className="text-white/50 text-sm mb-4">
                        Importa contactos desde tu dispositivo o un archivo CSV
                      </p>
                      
                      {syncContactsStatus === 'idle' && (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <button
                            onClick={handleSyncContacts}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-lg transition-colors text-sm"
                          >
                            <Contact className="w-4 h-4" />
                            <span className="hidden sm:inline">Desde dispositivo</span>
                            <span className="sm:hidden">Dispositivo</span>
                          </button>
                          <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white/70 rounded-lg transition-colors cursor-pointer text-sm">
                            <Upload className="w-4 h-4" />
                            <span className="hidden sm:inline">Subir archivo</span>
                            <span className="sm:hidden">Archivo</span>
                            <input
                              type="file"
                              accept=".csv,.vcf,.txt"
                              onChange={handleFileImport}
                              className="hidden"
                            />
                          </label>
                        </div>
                      )}
                      
                      {syncContactsStatus === 'requesting' && (
                        <div className="flex items-center justify-center gap-2 py-3 text-white/60">
                          <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                          <span className="text-sm">Solicitando permisos...</span>
                        </div>
                      )}
                      
                      {syncContactsStatus === 'granted' && importedContacts > 0 && (
                        <div className="flex items-center gap-2 py-2 text-green-400">
                          <Check className="w-5 h-5" />
                          <span className="text-sm">
                            ¡{importedContacts} contactos importados!
                          </span>
                        </div>
                      )}
                      
                      {syncContactsStatus === 'denied' && (
                        <div className="text-center py-2">
                          <p className="text-white/50 text-sm mb-2">
                            API de contactos no disponible en este navegador
                          </p>
                          <label className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white/70 rounded-lg transition-colors cursor-pointer text-sm">
                            <Upload className="w-4 h-4" />
                            Subir archivo CSV/vCard
                            <input
                              type="file"
                              accept=".csv,.vcf,.txt"
                              onChange={handleFileImport}
                              className="hidden"
                            />
                          </label>
                        </div>
                      )}
                    </div>

                    {/* Summary */}
                    <div className="mt-8 p-6 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-2xl border border-white/10">
                      <div className="flex items-center gap-3 mb-4">
                        <Sparkles className="w-6 h-6 text-yellow-400" />
                        <h3 className="text-white font-semibold">¡Todo listo!</h3>
                      </div>
                      <ul className="space-y-2 text-white/70 text-sm">
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-green-400" />
                          Industria: {selectedIndustryConfig?.name}
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-green-400" />
                          Empresa: {onboarding.companyName}
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-green-400" />
                          Equipo: {onboarding.companySize}
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-green-400" />
                          14 días de prueba gratis
                        </li>
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="px-8 pb-8 flex justify-between">
            <button
              onClick={handleBack}
              disabled={currentStepIndex === 0}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all ${
                currentStepIndex === 0
                  ? 'opacity-0 pointer-events-none'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              Atrás
            </button>

            <button
              onClick={handleNext}
              disabled={!canProceed() || isLoading}
              className={`flex items-center gap-2 px-8 py-3 rounded-xl font-medium transition-all ${
                canProceed()
                  ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white hover:from-violet-600 hover:to-purple-600'
                  : 'bg-white/10 text-white/40 cursor-not-allowed'
              }`}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creando...
                </>
              ) : currentStepIndex === STEPS.length - 1 ? (
                <>
                  <Rocket className="w-4 h-4" />
                  ¡Empezar!
                </>
              ) : (
                <>
                  Continuar
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
