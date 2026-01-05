import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useTenant } from '@/contexts/TenantContext'
import {
  Settings,
  CreditCard,
  MessageSquare,
  ShieldCheck,
  BarChart,
  Zap,
  Sparkles,
  Shield,
  Check,
  X,
  ExternalLink,
  Plus,
  RefreshCw,
  AlertCircle,
  ChevronRight,
  Eye,
  EyeOff,
  Copy,
  Trash2,
} from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import {
  INTEGRATION_CATEGORIES,
  INTEGRATION_PROVIDERS,
  getProvidersByCategory,
  getProviderById,
  INTEGRATION_STATUS_CONFIG,
  type IntegrationProvider,
  type IntegrationCategory,
  type IntegrationStatus,
} from '@/config/integrationsConfig'

// Tipos
interface TenantIntegration {
  id: string
  tenant_id: string
  provider_id: string
  category: IntegrationCategory
  is_enabled: boolean
  status: IntegrationStatus
  settings: Record<string, unknown>
  webhook_url: string | null
  last_sync_at: string | null
  last_error: string | null
  error_count: number
  created_at: string
  updated_at: string
}

// Iconos por categoría
const categoryIcons: Record<IntegrationCategory, React.ReactNode> = {
  payments: <CreditCard className="h-5 w-5" />,
  communication: <MessageSquare className="h-5 w-5" />,
  verification: <ShieldCheck className="h-5 w-5" />,
  analytics: <BarChart className="h-5 w-5" />,
  utilities: <Zap className="h-5 w-5" />,
  services: <Sparkles className="h-5 w-5" />,
  insurance: <Shield className="h-5 w-5" />,
}

export function Integrations() {
  const { tenant } = useTenant()
  const [integrations, setIntegrations] = useState<TenantIntegration[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<IntegrationCategory | 'all'>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedProvider, setSelectedProvider] = useState<IntegrationProvider | null>(null)
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSyncing, setIsSyncing] = useState<string | null>(null)

  useEffect(() => {
    if (tenant?.id) {
      loadIntegrations()
    }
  }, [tenant?.id])

  const loadIntegrations = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('tenant_integrations')
        .select('*')
        .eq('tenant_id', tenant?.id)
        .order('category', { ascending: true })

      if (error) throw error
      setIntegrations(data || [])
    } catch (error) {
      console.error('Error loading integrations:', error)
    } finally {
      setLoading(false)
    }
  }

  const getIntegrationByProvider = (providerId: string): TenantIntegration | undefined => {
    return integrations.find((i) => i.provider_id === providerId)
  }

  const openConfigModal = (provider: IntegrationProvider) => {
    setSelectedProvider(provider)
    const existing = getIntegrationByProvider(provider.id)
    
    // Pre-fill form with existing settings
    const initialData: Record<string, string> = {}
    provider.requiredFields.forEach((field) => {
      initialData[field.name] = (existing?.settings?.[field.name] as string) || ''
    })
    provider.optionalFields?.forEach((field) => {
      initialData[field.name] = (existing?.settings?.[field.name] as string) || ''
    })
    
    setFormData(initialData)
    setShowSecrets({})
    setIsModalOpen(true)
  }

  const handleSaveIntegration = async () => {
    if (!selectedProvider || !tenant?.id) return

    try {
      setIsSubmitting(true)

      // Validate required fields
      const missingFields = selectedProvider.requiredFields
        .filter((f) => f.required && !formData[f.name])
        .map((f) => f.label)

      if (missingFields.length > 0) {
        alert(`Campos requeridos: ${missingFields.join(', ')}`)
        return
      }

      const existing = getIntegrationByProvider(selectedProvider.id)
      
      // Prepare settings (excluding sensitive fields from regular settings)
      const settings: Record<string, unknown> = {}
      const sensitiveFields = ['secret_key', 'api_key', 'auth_token', 'client_secret', 'webhook_secret']
      
      Object.entries(formData).forEach(([key, value]) => {
        if (!sensitiveFields.includes(key) && value) {
          settings[key] = value
        }
      })

      // For credentials, in production you'd encrypt and store separately
      // Here we store in settings for simplicity (in production use vault)
      const credentials: Record<string, unknown> = {}
      Object.entries(formData).forEach(([key, value]) => {
        if (sensitiveFields.includes(key) && value) {
          credentials[key] = value
        }
      })

      if (existing) {
        // Update existing
        const { error } = await supabase
          .from('tenant_integrations')
          .update({
            settings: { ...settings, ...credentials }, // In prod, encrypt credentials
            is_enabled: true,
            status: 'active',
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id)

        if (error) throw error
      } else {
        // Create new
        const { error } = await supabase.from('tenant_integrations').insert({
          tenant_id: tenant.id,
          provider_id: selectedProvider.id,
          category: selectedProvider.category,
          is_enabled: true,
          status: 'active',
          settings: { ...settings, ...credentials },
          webhook_url: `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/integration-webhook?provider=${selectedProvider.id}&tenant_id=${tenant.id}`,
        })

        if (error) throw error
      }

      await loadIntegrations()
      setIsModalOpen(false)
      setSelectedProvider(null)
    } catch (error) {
      console.error('Error saving integration:', error)
      alert('Error al guardar la integración')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDisableIntegration = async (integration: TenantIntegration) => {
    if (!confirm('¿Estás seguro de desactivar esta integración?')) return

    try {
      const { error } = await supabase
        .from('tenant_integrations')
        .update({
          is_enabled: false,
          status: 'inactive',
          updated_at: new Date().toISOString(),
        })
        .eq('id', integration.id)

      if (error) throw error
      await loadIntegrations()
    } catch (error) {
      console.error('Error disabling integration:', error)
    }
  }

  const handleDeleteIntegration = async (integration: TenantIntegration) => {
    if (!confirm('¿Estás seguro de eliminar esta integración? Esta acción no se puede deshacer.')) return

    try {
      const { error } = await supabase
        .from('tenant_integrations')
        .delete()
        .eq('id', integration.id)

      if (error) throw error
      await loadIntegrations()
    } catch (error) {
      console.error('Error deleting integration:', error)
    }
  }

  const handleSync = async (integration: TenantIntegration) => {
    try {
      setIsSyncing(integration.id)
      
      // Call sync function (you'd implement this edge function)
      const { error } = await supabase.functions.invoke('sync-integration', {
        body: {
          integration_id: integration.id,
          provider_id: integration.provider_id,
        },
      })

      if (error) throw error
      await loadIntegrations()
    } catch (error) {
      console.error('Error syncing:', error)
    } finally {
      setIsSyncing(null)
    }
  }

  const copyWebhookUrl = async (url: string) => {
    await navigator.clipboard.writeText(url)
    alert('URL copiada al portapapeles')
  }

  const filteredProviders = selectedCategory === 'all'
    ? INTEGRATION_PROVIDERS
    : getProvidersByCategory(selectedCategory)

  const getStatusBadge = (status: IntegrationStatus) => {
    const config = INTEGRATION_STATUS_CONFIG[status]
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium border ${config.color}`}>
        {config.label}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Settings className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Integraciones</h1>
            <p className="text-sm text-muted-foreground">
              Conecta servicios externos para potenciar tu CRM
            </p>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            selectedCategory === 'all'
              ? 'bg-primary text-primary-foreground'
              : 'bg-card text-foreground hover:bg-muted'
          }`}
        >
          Todas
        </button>
        {INTEGRATION_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
              selectedCategory === cat.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-card text-foreground hover:bg-muted'
            }`}
          >
            {categoryIcons[cat.id]}
            {cat.name}
          </button>
        ))}
      </div>

      {/* Active Integrations */}
      {integrations.filter((i) => i.is_enabled).length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-medium text-foreground">Integraciones Activas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {integrations
              .filter((i) => i.is_enabled)
              .filter((i) => selectedCategory === 'all' || i.category === selectedCategory)
              .map((integration) => {
                const provider = getProviderById(integration.provider_id)
                if (!provider) return null

                return (
                  <div
                    key={integration.id}
                    className="bg-card border border-border rounded-xl p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          {categoryIcons[provider.category]}
                        </div>
                        <div>
                          <h3 className="font-medium text-foreground">{provider.name}</h3>
                          <p className="text-xs text-muted-foreground">
                            {INTEGRATION_CATEGORIES.find((c) => c.id === provider.category)?.name}
                          </p>
                        </div>
                      </div>
                      {getStatusBadge(integration.status)}
                    </div>

                    {/* Last Sync */}
                    {integration.last_sync_at && (
                      <p className="text-xs text-muted-foreground">
                        Última sincronización:{' '}
                        {new Date(integration.last_sync_at).toLocaleString('es-ES')}
                      </p>
                    )}

                    {/* Error Message */}
                    {integration.last_error && (
                      <div className="flex items-start gap-2 p-2 bg-destructive/10 rounded-lg">
                        <AlertCircle className="h-4 w-4 text-destructive flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-destructive">{integration.last_error}</p>
                      </div>
                    )}

                    {/* Webhook URL */}
                    {integration.webhook_url && (
                      <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                        <code className="text-xs text-muted-foreground truncate flex-1">
                          {integration.webhook_url}
                        </code>
                        <button
                          onClick={() => copyWebhookUrl(integration.webhook_url!)}
                          className="p-1 hover:bg-background rounded"
                        >
                          <Copy className="h-3 w-3 text-muted-foreground" />
                        </button>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-2 border-t border-border">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openConfigModal(provider)}
                      >
                        Configurar
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSync(integration)}
                        disabled={isSyncing === integration.id}
                      >
                        <RefreshCw
                          className={`h-4 w-4 ${isSyncing === integration.id ? 'animate-spin' : ''}`}
                        />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDisableIntegration(integration)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
          </div>
        </div>
      )}

      {/* Available Integrations */}
      <div className="space-y-4">
        <h2 className="text-lg font-medium text-foreground">Integraciones Disponibles</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProviders
            .filter((p) => !integrations.find((i) => i.provider_id === p.id && i.is_enabled))
            .map((provider) => (
              <div
                key={provider.id}
                className="bg-card border border-border rounded-xl p-4 space-y-3 hover:border-primary/50 transition-colors cursor-pointer"
                onClick={() => openConfigModal(provider)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-muted rounded-lg">
                      {categoryIcons[provider.category]}
                    </div>
                    <div>
                      <h3 className="font-medium text-foreground flex items-center gap-2">
                        {provider.name}
                        {provider.isPrimary && (
                          <span className="px-1.5 py-0.5 bg-primary/10 text-primary text-xs rounded">
                            Recomendado
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {INTEGRATION_CATEGORIES.find((c) => c.id === provider.category)?.name}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>

                <p className="text-sm text-muted-foreground line-clamp-2">
                  {provider.description}
                </p>

                {/* Features */}
                <div className="flex flex-wrap gap-1">
                  {provider.features.slice(0, 3).map((feature, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-muted text-muted-foreground text-xs rounded"
                    >
                      {feature}
                    </span>
                  ))}
                  {provider.features.length > 3 && (
                    <span className="px-2 py-0.5 text-muted-foreground text-xs">
                      +{provider.features.length - 3} más
                    </span>
                  )}
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Configuration Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedProvider(null)
        }}
        title={selectedProvider ? `Configurar ${selectedProvider.name}` : 'Configurar Integración'}
        size="lg"
      >
        {selectedProvider && (
          <div className="space-y-6">
            {/* Provider Info */}
            <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
              <div className="p-3 bg-background rounded-lg">
                {categoryIcons[selectedProvider.category]}
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-foreground">{selectedProvider.name}</h3>
                <p className="text-sm text-muted-foreground">{selectedProvider.description}</p>
                <div className="flex items-center gap-4 mt-2">
                  <a
                    href={selectedProvider.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline flex items-center gap-1"
                  >
                    Documentación
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={selectedProvider.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline flex items-center gap-1"
                  >
                    Sitio web
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Required Fields */}
            <div className="space-y-4">
              <h4 className="font-medium text-foreground">Campos requeridos</h4>
              {selectedProvider.requiredFields.map((field) => (
                <div key={field.name} className="space-y-1">
                  <label className="text-sm font-medium text-foreground">
                    {field.label}
                    {field.required && <span className="text-destructive ml-1">*</span>}
                  </label>
                  {field.type === 'select' && field.options ? (
                    <Select
                      value={formData[field.name] || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, [field.name]: e.target.value }))
                      }
                      options={field.options}
                    />
                  ) : (
                    <div className="relative">
                      <Input
                        type={
                          field.type === 'password' && !showSecrets[field.name]
                            ? 'password'
                            : 'text'
                        }
                        value={formData[field.name] || ''}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, [field.name]: e.target.value }))
                        }
                        placeholder={field.placeholder}
                      />
                      {field.type === 'password' && (
                        <button
                          type="button"
                          onClick={() =>
                            setShowSecrets((prev) => ({
                              ...prev,
                              [field.name]: !prev[field.name],
                            }))
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showSecrets[field.name] ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      )}
                    </div>
                  )}
                  {field.helpText && (
                    <p className="text-xs text-muted-foreground">{field.helpText}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Optional Fields */}
            {selectedProvider.optionalFields && selectedProvider.optionalFields.length > 0 && (
              <div className="space-y-4">
                <h4 className="font-medium text-foreground">Campos opcionales</h4>
                {selectedProvider.optionalFields.map((field) => (
                  <div key={field.name} className="space-y-1">
                    <label className="text-sm font-medium text-foreground">{field.label}</label>
                    <div className="relative">
                      <Input
                        type={
                          field.type === 'password' && !showSecrets[field.name]
                            ? 'password'
                            : 'text'
                        }
                        value={formData[field.name] || ''}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, [field.name]: e.target.value }))
                        }
                        placeholder={field.placeholder}
                      />
                      {field.type === 'password' && (
                        <button
                          type="button"
                          onClick={() =>
                            setShowSecrets((prev) => ({
                              ...prev,
                              [field.name]: !prev[field.name],
                            }))
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showSecrets[field.name] ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      )}
                    </div>
                    {field.helpText && (
                      <p className="text-xs text-muted-foreground">{field.helpText}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Webhook Events */}
            {selectedProvider.webhookEvents && selectedProvider.webhookEvents.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-foreground">Eventos de Webhook</h4>
                <div className="grid grid-cols-2 gap-2">
                  {selectedProvider.webhookEvents.map((event) => (
                    <div
                      key={event.name}
                      className="p-2 bg-muted rounded-lg"
                      title={event.description}
                    >
                      <code className="text-xs text-foreground">{event.name}</code>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-border">
              {getIntegrationByProvider(selectedProvider.id) && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    const existing = getIntegrationByProvider(selectedProvider.id)
                    if (existing) {
                      handleDeleteIntegration(existing)
                      setIsModalOpen(false)
                    }
                  }}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Eliminar
                </Button>
              )}
              <div className="flex items-center gap-2 ml-auto">
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleSaveIntegration} disabled={isSubmitting}>
                  {isSubmitting ? (
                    <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Check className="h-4 w-4 mr-2" />
                  )}
                  {getIntegrationByProvider(selectedProvider.id) ? 'Actualizar' : 'Conectar'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
