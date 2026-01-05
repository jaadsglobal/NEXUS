import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Deal } from '@/types/database'
import { useTenant } from '@/contexts/TenantContext'
import { getDealConfig, getDealStageColor } from '@/config/dealConfig'
import { FileText, DollarSign, Plus, Edit2, Trash2, Calendar, TrendingUp } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { motion } from 'framer-motion'

interface DealFormData {
  title: string
  value: number
  stage: string
  probability: number
  description: string
  currency: string
  [key: string]: string | number | null | undefined
}

export function Deals() {
  const { industry, terminology } = useTenant()
  const dealConfig = getDealConfig(industry)
  
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null)
  
  const getInitialFormData = (): DealFormData => {
    const base: DealFormData = {
      title: '',
      value: 0,
      stage: dealConfig.stages[0]?.value || 'open',
      probability: dealConfig.stages[0]?.probability || 50,
      description: '',
      currency: 'MXN'
    }
    dealConfig.fields.forEach(field => {
      base[field.name] = field.type === 'number' ? null : ''
    })
    return base
  }

  const [formData, setFormData] = useState<DealFormData>(getInitialFormData())
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    loadDeals()
  }, [filter])

  useEffect(() => {
    setFormData(getInitialFormData())
  }, [industry])

  const loadDeals = async () => {
    try {
      setLoading(true)
      let query = supabase.from('deals').select('*')
      if (filter !== 'all') {
        query = query.eq('stage', filter)
      }
      const { data, error } = await query.order('created_at', { ascending: false })
      if (error) throw error
      setDeals(data || [])
    } catch (error) {
      console.error('Error loading deals:', error)
    } finally {
      setLoading(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!formData.title.trim()) newErrors.title = 'El título es requerido'
    if (formData.value <= 0) newErrors.value = 'El valor debe ser mayor a 0'
    dealConfig.fields.filter(f => f.required).forEach(field => {
      if (!formData[field.name]) {
        newErrors[field.name] = `${field.label} es requerido`
      }
    })
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return
    setIsSubmitting(true)
    try {
      if (editingDeal) {
        const { error } = await supabase.from('deals').update(formData).eq('id', editingDeal.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('deals').insert([formData])
        if (error) throw error
      }
      await loadDeals()
      handleCloseModal()
    } catch (error: any) {
      console.error('Error saving deal:', error)
      alert(`Error al guardar ${terminology.deal}: ` + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm(`¿Estás seguro de eliminar este ${terminology.deal}?`)) return
    try {
      const { error } = await supabase.from('deals').delete().eq('id', id)
      if (error) throw error
      await loadDeals()
    } catch (error: any) {
      alert('Error al eliminar: ' + error.message)
    }
  }

  const handleStageChange = async (id: string, newStage: string) => {
    try {
      const stageConfig = dealConfig.stages.find(s => s.value === newStage)
      const { error } = await supabase.from('deals').update({ 
        stage: newStage,
        probability: stageConfig?.probability || 50
      }).eq('id', id)
      if (error) throw error
      await loadDeals()
    } catch (error: any) {
      alert('Error al actualizar: ' + error.message)
    }
  }

  const handleOpenModal = (deal?: Deal) => {
    if (deal) {
      setEditingDeal(deal)
      const data = getInitialFormData()
      Object.keys(data).forEach(key => {
        if (deal[key as keyof Deal] !== undefined) {
          data[key] = deal[key as keyof Deal] as any
        }
      })
      setFormData(data)
    } else {
      setEditingDeal(null)
      setFormData(getInitialFormData())
    }
    setErrors({})
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingDeal(null)
    setErrors({})
  }

  const renderDynamicField = (field: typeof dealConfig.fields[0]) => {
    switch (field.type) {
      case 'select':
        return (
          <Select
            key={field.name}
            label={field.label}
            value={formData[field.name]?.toString() || ''}
            onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
            options={field.options || []}
            required={field.required}
          />
        )
      case 'textarea':
        return (
          <div key={field.name} className="md:col-span-2">
            <Textarea
              label={field.label}
              value={formData[field.name]?.toString() || ''}
              onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
            />
          </div>
        )
      case 'number':
        return (
          <Input
            key={field.name}
            label={field.label}
            type="number"
            value={formData[field.name] || ''}
            onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value ? parseFloat(e.target.value) : null })}
            required={field.required}
          />
        )
      case 'date':
        return (
          <Input
            key={field.name}
            label={field.label}
            type="date"
            value={formData[field.name]?.toString() || ''}
            onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
            required={field.required}
          />
        )
      default:
        return (
          <Input
            key={field.name}
            label={field.label}
            type="text"
            value={formData[field.name]?.toString() || ''}
            onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
            required={field.required}
          />
        )
    }
  }

  // Renderizar campo adicional en la tarjeta
  const renderCardField = (deal: Deal, fieldName: string) => {
    const value = (deal as any)[fieldName]
    if (!value) return null
    
    const field = dealConfig.fields.find(f => f.name === fieldName)
    if (!field) return null

    if (field.type === 'date') {
      return (
        <div className="flex items-center gap-2 text-sm text-neutral-600">
          <Calendar className="w-4 h-4" />
          <span>{field.label}: {new Date(value).toLocaleDateString()}</span>
        </div>
      )
    }
    
    if (field.type === 'number' && fieldName.includes('progress')) {
      return (
        <div className="mt-2">
          <div className="flex justify-between text-xs text-neutral-500 mb-1">
            <span>Progreso</span>
            <span>{value}%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all"
              style={{ width: `${value}%` }}
            />
          </div>
        </div>
      )
    }

    return (
      <div className="text-sm text-neutral-600">
        <span className="font-medium">{field.label}:</span> {value}
      </div>
    )
  }

  // Calcular estadísticas
  // Consideramos "cerrado/ganado" los deals en las últimas etapas positivas (probabilidad >= 90%)
  const stats = {
    total: deals.length,
    totalValue: deals.reduce((sum, d) => sum + d.value, 0),
    avgValue: deals.length ? deals.reduce((sum, d) => sum + d.value, 0) / deals.length : 0,
    wonValue: deals.filter(d => {
      const stageConfig = dealConfig.stages.find(s => s.value === d.stage)
      return stageConfig && stageConfig.probability >= 90
    }).reduce((sum, d) => sum + d.value, 0),
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">{terminology.deals}</h1>
          <p className="text-neutral-600 mt-1">Gestiona tus {terminology.deals.toLowerCase()}</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-5 h-5" />
          Nuevo {terminology.deal}
        </Button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-light p-4 rounded-xl border border-white/30">
          <p className="text-sm text-neutral-500">Total {terminology.deals}</p>
          <p className="text-2xl font-bold text-neutral-900">{stats.total}</p>
        </div>
        <div className="glass-light p-4 rounded-xl border border-white/30">
          <p className="text-sm text-neutral-500">Valor Total</p>
          <p className="text-2xl font-bold text-primary-600">${stats.totalValue.toLocaleString()}</p>
        </div>
        <div className="glass-light p-4 rounded-xl border border-white/30">
          <p className="text-sm text-neutral-500">Valor Promedio</p>
          <p className="text-2xl font-bold text-neutral-900">${stats.avgValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
        </div>
        <div className="glass-light p-4 rounded-xl border border-white/30">
          <p className="text-sm text-neutral-500">Valor Cerrado</p>
          <p className="text-2xl font-bold text-success">${stats.wonValue.toLocaleString()}</p>
        </div>
      </div>

      {/* Filters - Dinámicos por industria */}
      <div className="glass-medium p-4 rounded-xl shadow-glass-sm border border-white/30">
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${filter === 'all' ? 'bg-primary-500 text-white shadow-glass-sm' : 'text-neutral-700 hover:glass-light'}`}>Todos</button>
          {dealConfig.stages.slice(0, 5).map((stage) => (
            <button key={stage.value} onClick={() => setFilter(stage.value)} className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${filter === stage.value ? 'bg-primary-500 text-white shadow-glass-sm' : 'text-neutral-700 hover:glass-light'}`}>{stage.label}</button>
          ))}
        </div>
      </div>

      {/* Deals Grid */}
      {deals.length === 0 ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-medium p-12 rounded-2xl shadow-glass-md border border-white/30 text-center">
          <FileText className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">No hay {terminology.deals.toLowerCase()}</h3>
          <p className="text-neutral-600 mb-4">Comienza creando tu primer {terminology.deal.toLowerCase()}</p>
          <Button onClick={() => handleOpenModal()}><Plus className="w-5 h-5" />Crear Primer {terminology.deal}</Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {deals.map((deal, index) => (
            <motion.div 
              key={deal.id} 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="glass-medium p-6 rounded-2xl shadow-glass-md border border-white/30 hover:shadow-glass-lg transition-all duration-300 group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-neutral-900 mb-2">{deal.title}</h3>
                  <select 
                    value={deal.stage}
                    onChange={(e) => handleStageChange(deal.id, e.target.value)}
                    className={`px-3 py-1 text-xs font-semibold rounded-full border cursor-pointer ${getDealStageColor(industry, deal.stage)}`}
                  >
                    {dealConfig.stages.map((stage) => (
                      <option key={stage.value} value={stage.value}>{stage.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <button onClick={() => handleOpenModal(deal)} className="p-2 hover:glass-light rounded-lg transition-all duration-300">
                    <Edit2 className="w-4 h-4 text-primary-600" />
                  </button>
                  <button onClick={() => handleDelete(deal.id)} className="p-2 hover:glass-light rounded-lg transition-all duration-300">
                    <Trash2 className="w-4 h-4 text-error" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xl font-bold text-primary-600">
                  <DollarSign className="w-5 h-5" />
                  <span>${deal.value.toLocaleString()}</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm text-neutral-600">
                  <TrendingUp className="w-4 h-4" />
                  <span>Probabilidad: {deal.probability}%</span>
                </div>

                {/* Campos dinámicos de la industria */}
                {dealConfig.fields.filter(f => f.showInTable).map(field => renderCardField(deal, field.name))}

                {deal.description && (
                  <p className="text-sm text-neutral-500 line-clamp-2 mt-2">{deal.description}</p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal - Dinámico por industria */}
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingDeal ? `Editar ${terminology.deal}` : `Nuevo ${terminology.deal}`} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Título" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} error={errors.title} required />
            
            <Input 
              label={dealConfig.valueLabel} 
              type="number" 
              min="0" 
              step="0.01" 
              value={formData.value} 
              onChange={(e) => setFormData({ ...formData, value: parseFloat(e.target.value) || 0 })} 
              error={errors.value} 
              required 
            />

            <Select
              label="Etapa"
              value={formData.stage}
              onChange={(e) => {
                const stage = dealConfig.stages.find(s => s.value === e.target.value)
                setFormData({ ...formData, stage: e.target.value, probability: stage?.probability || 50 })
              }}
              options={dealConfig.stages.map(s => ({ value: s.value, label: s.label }))}
              required
            />

            <Input
              label="Probabilidad (%)"
              type="number"
              min="0"
              max="100"
              value={formData.probability}
              onChange={(e) => setFormData({ ...formData, probability: parseInt(e.target.value) || 0 })}
            />

            {/* Campos dinámicos de la industria */}
            {dealConfig.fields.filter(f => f.showInForm).map(renderDynamicField)}

            <div className="md:col-span-2">
              <Textarea
                label="Descripción"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder={`Detalles del ${terminology.deal.toLowerCase()}...`}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={handleCloseModal}>Cancelar</Button>
            <Button type="submit" isLoading={isSubmitting}>
              {editingDeal ? 'Guardar Cambios' : `Crear ${terminology.deal}`}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
