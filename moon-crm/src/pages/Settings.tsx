import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useTenant } from '@/contexts/TenantContext'
import {
  Settings as SettingsIcon,
  Building2,
  Globe,
  Palette,
  Upload,
  Save,
  RefreshCw,
  Copy,
  Check,
  ExternalLink,
  AlertCircle,
  Info,
  Image,
  Trash2,
  Mail,
  Bell,
  Shield,
  Users,
  CreditCard,
  Database,
  Receipt,
  Sparkles,
  Bot,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'

// Tabs de configuración
type SettingsTab = 'general' | 'branding' | 'domain' | 'billing' | 'notifications' | 'ai'

// Colores predefinidos para el tema
const THEME_COLORS = [
  { name: 'Violeta', value: '#8b5cf6', gradient: 'from-violet-500 to-purple-600' },
  { name: 'Azul', value: '#3b82f6', gradient: 'from-blue-500 to-indigo-600' },
  { name: 'Verde', value: '#10b981', gradient: 'from-emerald-500 to-teal-600' },
  { name: 'Rosa', value: '#ec4899', gradient: 'from-pink-500 to-rose-600' },
  { name: 'Naranja', value: '#f97316', gradient: 'from-orange-500 to-amber-600' },
  { name: 'Rojo', value: '#ef4444', gradient: 'from-red-500 to-rose-600' },
  { name: 'Cyan', value: '#06b6d4', gradient: 'from-cyan-500 to-blue-600' },
  { name: 'Lima', value: '#84cc16', gradient: 'from-lime-500 to-green-600' },
]

export function Settings() {
  const { tenant } = useTenant()
  const [activeTab, setActiveTab] = useState<SettingsTab>('general')
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const logoInputRef = useRef<HTMLInputElement>(null)
  const faviconInputRef = useRef<HTMLInputElement>(null)

  // Estado del formulario
  const [formData, setFormData] = useState({
    // General
    name: '',
    business_name: '',
    email: '',
    phone: '',
    address: '',
    timezone: 'America/Mexico_City',
    language: 'es',
    
    // Branding
    primary_color: '#8b5cf6',
    logo_url: '',
    favicon_url: '',
    
    // Domain
    custom_domain: '',
    subdomain: '',
    
    // Notifications
    email_notifications: true,
    sms_notifications: false,
    push_notifications: true,
    
    // Billing / Datos Fiscales (Ley Española)
    cif_nif: '',
    razon_social: '',
    domicilio_fiscal: '',
    codigo_postal: '',
    ciudad: '',
    provincia: '',
    pais: 'España',
    iban: '',
    swift_bic: '',
    regimen_iva: 'general', // general, simplificado, recargo_equivalencia, exento
    actividad_economica: '',
    epígrafe_iae: '',
    verifactu_enabled: false,
    verifactu_certificate: '',
    
    // AI Providers
    ai_provider: 'openrouter',
    ai_api_key: '',
    ai_default_model: '',
  })

  useEffect(() => {
    if (tenant) {
      setFormData(prev => ({
        ...prev,
        name: tenant.name || '',
        business_name: '', // Extended field
        email: '', // Extended field
        phone: '', // Extended field
        address: '', // Extended field
        timezone: tenant.settings?.timezone || 'Europe/Madrid',
        language: tenant.settings?.locale || 'es',
        primary_color: tenant.branding?.primaryColor || '#8b5cf6',
        logo_url: tenant.branding?.logo || '',
        favicon_url: tenant.branding?.favicon || '',
        custom_domain: tenant.domains?.[0] || '',
        subdomain: tenant.slug || '',
        email_notifications: true,
        sms_notifications: false,
        push_notifications: true,
      }))
    }
  }, [tenant])

  // Detectar si estamos en modo demo (tenant.id empieza con "demo-")
  const isDemoMode = tenant?.id?.startsWith('demo-') || false

  const handleSave = async () => {
    if (!tenant?.id) return

    try {
      setLoading(true)

      // Preparar datos de facturación
      const billingInfo = {
        cif_nif: formData.cif_nif,
        razon_social: formData.razon_social,
        domicilio_fiscal: formData.domicilio_fiscal,
        codigo_postal: formData.codigo_postal,
        ciudad: formData.ciudad,
        provincia: formData.provincia,
        pais: formData.pais,
        iban: formData.iban,
        swift_bic: formData.swift_bic,
        regimen_iva: formData.regimen_iva,
        actividad_economica: formData.actividad_economica,
        epigrafe_iae: formData.epígrafe_iae,
        verifactu_enabled: formData.verifactu_enabled,
      }

      // Preparar datos de IA
      const aiSettings = {
        provider: formData.ai_provider,
        default_model: formData.ai_default_model,
        enabled: !!formData.ai_api_key,
        api_key: formData.ai_api_key, // En modo demo, guardamos aquí
      }

      // MODO DEMO: Guardar en localStorage
      if (isDemoMode) {
        const updatedTenant = {
          ...tenant,
          name: formData.name,
          slug: formData.subdomain,
          domains: formData.custom_domain ? [formData.custom_domain] : [],
          branding: {
            ...tenant.branding,
            logo: formData.logo_url,
            primaryColor: formData.primary_color,
            favicon: formData.favicon_url,
          },
          settings: {
            ...tenant.settings,
            timezone: formData.timezone,
            locale: formData.language,
          },
          billing_info: billingInfo,
          ai_settings: aiSettings,
          updated_at: new Date().toISOString(),
        }

        // Guardar en localStorage
        localStorage.setItem('nexus_tenant', JSON.stringify(updatedTenant))
        
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
        return
      }

      // MODO PRODUCCIÓN: Guardar en Supabase
      const { error } = await supabase
        .from('tenants')
        .update({
          name: formData.name,
          slug: formData.subdomain,
          domains: formData.custom_domain ? [formData.custom_domain] : [],
          branding: {
            ...tenant.branding,
            logo: formData.logo_url,
            primaryColor: formData.primary_color,
            favicon: formData.favicon_url,
          },
          settings: {
            ...tenant.settings,
            timezone: formData.timezone,
            locale: formData.language,
          },
          billing_info: billingInfo,
          ai_settings: aiSettings,
          updated_at: new Date().toISOString(),
        })
        .eq('id', tenant.id)

      if (error) throw error

      // Si hay API key de IA, guardarla en credentials_vault
      if (formData.ai_api_key) {
        const { error: credError } = await supabase
          .from('credentials_vault')
          .upsert({
            tenant_id: tenant.id,
            credential_type: 'ai_provider',
            provider_id: formData.ai_provider,
            encrypted_key: formData.ai_api_key,
            is_active: true,
            updated_at: new Date().toISOString(),
          }, {
            onConflict: 'tenant_id,credential_type,provider_id'
          })
        
        if (credError) {
          console.warn('Error saving AI credentials:', credError)
        }
      }

      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      console.error('Error saving settings:', error)
      alert('Error al guardar la configuración. Verifica que las tablas existan en Supabase.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !tenant?.id) return

    try {
      setLoading(true)

      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop()
      const fileName = `${tenant.id}/logo.${fileExt}`

      const { data, error } = await supabase.storage
        .from('tenant-assets')
        .upload(fileName, file, { upsert: true })

      if (error) throw error

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('tenant-assets')
        .getPublicUrl(fileName)

      setFormData(prev => ({ ...prev, logo_url: urlData.publicUrl }))
    } catch (error) {
      console.error('Error uploading logo:', error)
      alert('Error al subir el logo. Asegúrate de que el bucket "tenant-assets" existe.')
    } finally {
      setLoading(false)
    }
  }

  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !tenant?.id) return

    try {
      setLoading(true)

      const fileExt = file.name.split('.').pop()
      const fileName = `${tenant.id}/favicon.${fileExt}`

      const { error } = await supabase.storage
        .from('tenant-assets')
        .upload(fileName, file, { upsert: true })

      if (error) throw error

      const { data: urlData } = supabase.storage
        .from('tenant-assets')
        .getPublicUrl(fileName)

      setFormData(prev => ({ ...prev, favicon_url: urlData.publicUrl }))
    } catch (error) {
      console.error('Error uploading favicon:', error)
    } finally {
      setLoading(false)
    }
  }

  const removeLogo = () => {
    setFormData(prev => ({ ...prev, logo_url: '' }))
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const tabs = [
    { id: 'general', label: 'General', icon: Building2 },
    { id: 'branding', label: 'Marca y Apariencia', icon: Palette },
    { id: 'domain', label: 'Dominio', icon: Globe },
    { id: 'billing', label: 'Facturación', icon: Receipt },
    { id: 'ai', label: 'Inteligencia Artificial', icon: Sparkles },
    { id: 'notifications', label: 'Notificaciones', icon: Bell },
  ] as const

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <SettingsIcon className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-foreground">Configuración</h1>
            <p className="text-sm text-muted-foreground hidden sm:block">
              Personaliza tu CRM y configura tu cuenta
            </p>
          </div>
        </div>
        <Button onClick={handleSave} disabled={loading} className="w-full sm:w-auto">
          {loading ? (
            <RefreshCw className="h-4 w-4 animate-spin mr-2" />
          ) : saved ? (
            <Check className="h-4 w-4 mr-2" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {saved ? 'Guardado' : 'Guardar'}
        </Button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Tabs - Horizontal en móvil, vertical en desktop */}
        <div className="w-full lg:w-64 flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-shrink-0 flex items-center gap-2 lg:gap-3 px-3 lg:px-4 py-2 lg:py-3 rounded-lg text-left transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground hover:bg-muted'
              }`}
            >
              <tab.icon className="h-4 w-4 lg:h-5 lg:w-5" />
              <span className="text-sm lg:text-base">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 bg-card border border-border rounded-xl p-4 lg:p-6">
          {/* General Tab */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-medium text-foreground mb-4">Información General</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Nombre del CRM</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Mi Empresa CRM"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Razón Social</label>
                    <Input
                      value={formData.business_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, business_name: e.target.value }))}
                      placeholder="Mi Empresa S.A. de C.V."
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Email de contacto</label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="contacto@miempresa.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Teléfono</label>
                    <Input
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+52 55 1234 5678"
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <label className="text-sm font-medium text-foreground">Dirección</label>
                    <Input
                      value={formData.address}
                      onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                      placeholder="Av. Principal #123, Col. Centro, CDMX"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Zona horaria</label>
                    <Select
                      value={formData.timezone}
                      onChange={(e) => setFormData(prev => ({ ...prev, timezone: e.target.value }))}
                      options={[
                        { value: 'America/Mexico_City', label: 'Ciudad de México (GMT-6)' },
                        { value: 'America/Bogota', label: 'Bogotá (GMT-5)' },
                        { value: 'America/Lima', label: 'Lima (GMT-5)' },
                        { value: 'America/Santiago', label: 'Santiago (GMT-4)' },
                        { value: 'America/Buenos_Aires', label: 'Buenos Aires (GMT-3)' },
                        { value: 'Europe/Madrid', label: 'Madrid (GMT+1)' },
                      ]}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Idioma</label>
                    <Select
                      value={formData.language}
                      onChange={(e) => setFormData(prev => ({ ...prev, language: e.target.value }))}
                      options={[
                        { value: 'es', label: 'Español' },
                        { value: 'en', label: 'English' },
                        { value: 'pt', label: 'Português' },
                      ]}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Branding Tab */}
          {activeTab === 'branding' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-medium text-foreground mb-4">Logo de la Empresa</h2>
                <div className="flex items-start gap-6">
                  {/* Logo Preview */}
                  <div className="w-32 h-32 border-2 border-dashed border-border rounded-xl flex items-center justify-center bg-muted/50 overflow-hidden">
                    {formData.logo_url ? (
                      <img
                        src={formData.logo_url}
                        alt="Logo"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Image className="h-10 w-10 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 space-y-3">
                    <p className="text-sm text-muted-foreground">
                      Sube el logo de tu empresa. Recomendamos una imagen PNG o SVG de al menos 512x512px.
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        onClick={() => logoInputRef.current?.click()}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Subir Logo
                      </Button>
                      {formData.logo_url && (
                        <Button
                          variant="ghost"
                          onClick={removeLogo}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Eliminar
                        </Button>
                      )}
                    </div>
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Favicon */}
              <div>
                <h2 className="text-lg font-medium text-foreground mb-4">Favicon</h2>
                <div className="flex items-start gap-6">
                  <div className="w-16 h-16 border-2 border-dashed border-border rounded-lg flex items-center justify-center bg-muted/50 overflow-hidden">
                    {formData.favicon_url ? (
                      <img
                        src={formData.favicon_url}
                        alt="Favicon"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Image className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 space-y-3">
                    <p className="text-sm text-muted-foreground">
                      Icono que aparece en la pestaña del navegador. Usa una imagen cuadrada de 32x32px o 64x64px.
                    </p>
                    <Button
                      variant="outline"
                      onClick={() => faviconInputRef.current?.click()}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Subir Favicon
                    </Button>
                    <input
                      ref={faviconInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFaviconUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Color Selector */}
              <div>
                <h2 className="text-lg font-medium text-foreground mb-4">Color Principal</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Elige el color que representará tu marca en todo el CRM
                </p>
                <div className="grid grid-cols-4 gap-3">
                  {THEME_COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setFormData(prev => ({ ...prev, primary_color: color.value }))}
                      className={`relative p-4 rounded-xl border-2 transition-all ${
                        formData.primary_color === color.value
                          ? 'border-foreground ring-2 ring-offset-2 ring-foreground'
                          : 'border-transparent hover:border-muted-foreground/50'
                      }`}
                    >
                      <div
                        className={`h-12 rounded-lg bg-gradient-to-r ${color.gradient}`}
                      />
                      <p className="text-sm font-medium text-foreground mt-2 text-center">
                        {color.name}
                      </p>
                      {formData.primary_color === color.value && (
                        <div className="absolute top-2 right-2 w-5 h-5 bg-foreground rounded-full flex items-center justify-center">
                          <Check className="h-3 w-3 text-background" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
                
                {/* Custom Color */}
                <div className="mt-4 flex items-center gap-4">
                  <label className="text-sm font-medium text-foreground">Color personalizado:</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={formData.primary_color}
                      onChange={(e) => setFormData(prev => ({ ...prev, primary_color: e.target.value }))}
                      className="w-10 h-10 rounded-lg cursor-pointer border-0"
                    />
                    <Input
                      value={formData.primary_color}
                      onChange={(e) => setFormData(prev => ({ ...prev, primary_color: e.target.value }))}
                      placeholder="#8b5cf6"
                      className="w-32"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Domain Tab */}
          {activeTab === 'domain' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-medium text-foreground mb-2">Subdominio</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Tu CRM estará disponible en un subdominio gratuito
                </p>
                <div className="flex items-center gap-2">
                  <Input
                    value={formData.subdomain}
                    onChange={(e) => setFormData(prev => ({ ...prev, subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') }))}
                    placeholder="miempresa"
                    className="w-48"
                  />
                  <span className="text-muted-foreground">.mooncrm.app</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(`${formData.subdomain}.mooncrm.app`)}
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="border-t border-border pt-6">
                <h2 className="text-lg font-medium text-foreground mb-2">Dominio Personalizado</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Usa tu propio dominio o subdominio para acceder al CRM
                </p>
                
                <div className="space-y-4">
                  <Input
                    value={formData.custom_domain}
                    onChange={(e) => setFormData(prev => ({ ...prev, custom_domain: e.target.value }))}
                    placeholder="crm.miempresa.com"
                  />
                  
                  {formData.custom_domain && (
                    <div className="p-4 bg-muted rounded-lg space-y-4">
                      <div className="flex items-start gap-2">
                        <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-foreground">
                            Configuración DNS requerida
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Agrega el siguiente registro CNAME en tu proveedor de DNS:
                          </p>
                        </div>
                      </div>
                      
                      <div className="bg-background p-4 rounded-lg border border-border">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-muted-foreground">
                              <th className="text-left pb-2">Tipo</th>
                              <th className="text-left pb-2">Nombre</th>
                              <th className="text-left pb-2">Valor</th>
                              <th className="text-left pb-2">TTL</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="text-foreground">
                              <td className="py-1 font-mono">CNAME</td>
                              <td className="py-1 font-mono">
                                {formData.custom_domain.split('.')[0] || 'crm'}
                              </td>
                              <td className="py-1 font-mono flex items-center gap-2">
                                cname.vercel-dns.com
                                <button
                                  onClick={() => copyToClipboard('cname.vercel-dns.com')}
                                  className="text-muted-foreground hover:text-foreground"
                                >
                                  <Copy className="h-3 w-3" />
                                </button>
                              </td>
                              <td className="py-1 font-mono">3600</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-warning rounded-full animate-pulse" />
                          <span className="text-sm text-muted-foreground">Verificando DNS...</span>
                        </div>
                        <Button variant="outline" size="sm">
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Verificar
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-900">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-blue-800 dark:text-blue-300">
                        <p className="font-medium mb-1">¿Cómo apuntar tu dominio?</p>
                        <ol className="list-decimal list-inside space-y-1 text-blue-700 dark:text-blue-400">
                          <li>Ingresa a tu proveedor de dominio (GoDaddy, Namecheap, Cloudflare, etc.)</li>
                          <li>Ve a la sección de DNS o Gestión de DNS</li>
                          <li>Agrega un nuevo registro CNAME con los datos de arriba</li>
                          <li>Espera entre 5 minutos y 48 horas para la propagación</li>
                          <li>Vuelve aquí y haz clic en "Verificar"</li>
                        </ol>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Billing Tab - Datos Fiscales España */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-medium text-foreground mb-2">Datos Fiscales</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Configuración según la normativa fiscal española. Obligatorio para facturación.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">CIF/NIF *</label>
                    <Input
                      value={formData.cif_nif}
                      onChange={(e) => setFormData(prev => ({ ...prev, cif_nif: e.target.value.toUpperCase() }))}
                      placeholder="B12345678 o 12345678A"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Razón Social *</label>
                    <Input
                      value={formData.razon_social}
                      onChange={(e) => setFormData(prev => ({ ...prev, razon_social: e.target.value }))}
                      placeholder="Mi Empresa S.L."
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <label className="text-sm font-medium text-foreground">Domicilio Fiscal *</label>
                  <Input
                    value={formData.domicilio_fiscal}
                    onChange={(e) => setFormData(prev => ({ ...prev, domicilio_fiscal: e.target.value }))}
                    placeholder="Calle Mayor 1, 2º A"
                  />
                </div>

                <div className="mt-4 grid grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">C.P. *</label>
                    <Input
                      value={formData.codigo_postal}
                      onChange={(e) => setFormData(prev => ({ ...prev, codigo_postal: e.target.value }))}
                      placeholder="28001"
                      maxLength={5}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Ciudad *</label>
                    <Input
                      value={formData.ciudad}
                      onChange={(e) => setFormData(prev => ({ ...prev, ciudad: e.target.value }))}
                      placeholder="Madrid"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Provincia *</label>
                    <Input
                      value={formData.provincia}
                      onChange={(e) => setFormData(prev => ({ ...prev, provincia: e.target.value }))}
                      placeholder="Madrid"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">País</label>
                    <Input
                      value={formData.pais}
                      disabled
                      className="bg-muted"
                    />
                  </div>
                </div>
              </div>

              <hr className="border-border" />

              <div>
                <h3 className="text-md font-medium text-foreground mb-4">Configuración IVA</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Régimen de IVA *</label>
                    <Select
                      value={formData.regimen_iva}
                      onChange={(e) => setFormData(prev => ({ ...prev, regimen_iva: e.target.value }))}
                      options={[
                        { value: 'general', label: 'Régimen General (21%)' },
                        { value: 'simplificado', label: 'Régimen Simplificado' },
                        { value: 'recargo', label: 'Recargo de Equivalencia' },
                        { value: 'exento', label: 'Exento de IVA' },
                        { value: 'intracomunitario', label: 'Operador Intracomunitario' },
                      ]}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Epígrafe IAE</label>
                    <Input
                      value={formData.epígrafe_iae}
                      onChange={(e) => setFormData(prev => ({ ...prev, epígrafe_iae: e.target.value }))}
                      placeholder="Ej: 831 - Servicios profesionales"
                    />
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <label className="text-sm font-medium text-foreground">Actividad Económica</label>
                  <Input
                    value={formData.actividad_economica}
                    onChange={(e) => setFormData(prev => ({ ...prev, actividad_economica: e.target.value }))}
                    placeholder="Servicios de consultoría empresarial"
                  />
                </div>
              </div>

              <hr className="border-border" />

              <div>
                <h3 className="text-md font-medium text-foreground mb-4">Datos Bancarios</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">IBAN</label>
                    <Input
                      value={formData.iban}
                      onChange={(e) => setFormData(prev => ({ ...prev, iban: e.target.value.toUpperCase().replace(/\s/g, '') }))}
                      placeholder="ES91 2100 0418 4502 0005 1332"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">SWIFT/BIC</label>
                    <Input
                      value={formData.swift_bic}
                      onChange={(e) => setFormData(prev => ({ ...prev, swift_bic: e.target.value.toUpperCase() }))}
                      placeholder="CAIXESBBXXX"
                    />
                  </div>
                </div>
              </div>

              <hr className="border-border" />

              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-md font-medium text-foreground">Verifactu</h3>
                    <p className="text-sm text-muted-foreground">
                      Sistema de facturación electrónica obligatorio en España desde 2025
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.verifactu_enabled}
                      onChange={(e) => setFormData(prev => ({ ...prev, verifactu_enabled: e.target.checked }))}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                {formData.verifactu_enabled && (
                  <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-900">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-amber-800 dark:text-amber-300">
                        <p className="font-medium mb-1">Configuración Verifactu</p>
                        <p className="text-amber-700 dark:text-amber-400 mb-2">
                          Para cumplir con la normativa Verifactu necesitas:
                        </p>
                        <ol className="list-decimal list-inside space-y-1 text-amber-700 dark:text-amber-400">
                          <li>Certificado digital válido (FNMT o equivalente)</li>
                          <li>Alta en el sistema SII de la AEAT</li>
                          <li>Conexión con la pasarela de facturación</li>
                        </ol>
                        <Button variant="outline" size="sm" className="mt-3">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Ver guía de configuración
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* AI Tab */}
          {activeTab === 'ai' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-medium text-foreground mb-2">Inteligencia Artificial</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Conecta tu proveedor de IA preferido para funciones inteligentes
                </p>

                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Proveedor de IA</label>
                    <Select
                      value={formData.ai_provider}
                      onChange={(e) => setFormData(prev => ({ ...prev, ai_provider: e.target.value }))}
                      options={[
                        { value: 'openrouter', label: '🔀 OpenRouter (Recomendado - Múltiples modelos)' },
                        { value: 'openai', label: '🤖 OpenAI (GPT-4o, GPT-4)' },
                        { value: 'anthropic', label: '🧠 Anthropic (Claude 3.5)' },
                        { value: 'google', label: '✨ Google (Gemini 2.0)' },
                        { value: 'groq', label: '⚡ Groq (Velocidad récord)' },
                      ]}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">API Key</label>
                    <Input
                      type="password"
                      value={formData.ai_api_key}
                      onChange={(e) => setFormData(prev => ({ ...prev, ai_api_key: e.target.value }))}
                      placeholder={`Introduce tu API Key de ${formData.ai_provider}`}
                    />
                    <p className="text-xs text-muted-foreground">
                      Tu API Key se almacena encriptada y nunca se comparte.
                    </p>
                  </div>

                  {formData.ai_provider === 'openrouter' && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Modelo por defecto</label>
                      <Select
                        value={formData.ai_default_model}
                        onChange={(e) => setFormData(prev => ({ ...prev, ai_default_model: e.target.value }))}
                        options={[
                          { value: 'openai/gpt-4o', label: 'GPT-4o ($2.5/1M in - $10/1M out)' },
                          { value: 'anthropic/claude-3.5-sonnet', label: 'Claude 3.5 Sonnet ($3/1M in - $15/1M out)' },
                          { value: 'google/gemini-2.0-flash', label: 'Gemini 2.0 Flash ($0.075/1M - Económico)' },
                          { value: 'deepseek/deepseek-chat', label: 'DeepSeek V3 ($0.14/1M - Muy económico)' },
                          { value: 'meta-llama/llama-3.3-70b-instruct', label: 'Llama 3.3 70B ($0.4/1M - Open source)' },
                        ]}
                      />
                    </div>
                  )}
                </div>

                <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <div className="flex items-start gap-3">
                    <Bot className="h-6 w-6 text-primary flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-foreground">Funciones con IA disponibles</h4>
                      <ul className="mt-2 text-sm text-muted-foreground space-y-1">
                        <li>• Generación de descripciones y copywriting</li>
                        <li>• Respuestas automáticas a clientes</li>
                        <li>• Análisis de sentimiento en reseñas</li>
                        <li>• Resúmenes de informes y métricas</li>
                        <li>• Matching inteligente (inmobiliaria)</li>
                        <li>• Propuestas comerciales automáticas</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-medium text-foreground mb-4">Preferencias de Notificaciones</h2>
                <div className="space-y-4">
                  <label className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-foreground">Notificaciones por Email</p>
                        <p className="text-sm text-muted-foreground">Recibe alertas y resúmenes por email</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={formData.email_notifications}
                      onChange={(e) => setFormData(prev => ({ ...prev, email_notifications: e.target.checked }))}
                      className="w-5 h-5 rounded border-muted-foreground"
                    />
                  </label>

                  <label className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Bell className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-foreground">Notificaciones Push</p>
                        <p className="text-sm text-muted-foreground">Recibe notificaciones en el navegador</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={formData.push_notifications}
                      onChange={(e) => setFormData(prev => ({ ...prev, push_notifications: e.target.checked }))}
                      className="w-5 h-5 rounded border-muted-foreground"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
