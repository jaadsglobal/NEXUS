import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Deal } from '@/types/database'
import { FileText, DollarSign, Plus, Edit2, Trash2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'

interface DealFormData {
  title: string
  value: number
  stage: string
  probability: number
  description: string
  currency: string
}

export function Deals() {
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null)
  const [formData, setFormData] = useState<DealFormData>({
    title: '',
    value: 0,
    stage: 'open',
    probability: 50,
    description: '',
    currency: 'MXN'
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    loadDeals()
  }, [filter])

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
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      if (editingDeal) {
        const { error } = await supabase
          .from('deals')
          .update(formData)
          .eq('id', editingDeal.id)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('deals')
          .insert([formData])
        if (error) throw error
      }
      await loadDeals()
      handleCloseModal()
    } catch (error: any) {
      console.error('Error saving deal:', error)
      alert('Error al guardar: ' + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este deal?')) return
    try {
      const { error } = await supabase.from('deals').delete().eq('id', id)
      if (error) throw error
      await loadDeals()
    } catch (error: any) {
      alert('Error al eliminar: ' + error.message)
    }
  }

  const handleOpenModal = (deal?: Deal) => {
    if (deal) {
      setEditingDeal(deal)
      setFormData({
        title: deal.title,
        value: deal.value,
        stage: deal.stage,
        probability: deal.probability,
        description: deal.description || '',
        currency: deal.currency
      })
    } else {
      setEditingDeal(null)
      setFormData({
        title: '',
        value: 0,
        stage: 'open',
        probability: 50,
        description: '',
        currency: 'MXN'
      })
    }
    setErrors({})
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingDeal(null)
    setErrors({})
  }

  const getStageColor = (stage: string) => {
    const colors: Record<string, string> = {
      open: 'bg-info/10 text-info border-info/20',
      negotiation: 'bg-warning/10 text-warning border-warning/20',
      contract: 'bg-primary-100 text-primary-600 border-primary-200',
      closed_won: 'bg-success/10 text-success border-success/20',
      closed_lost: 'bg-neutral-100 text-neutral-600 border-neutral-200',
    }
    return colors[stage] || colors.open
  }

  const getStageLabel = (stage: string) => {
    const labels: Record<string, string> = {
      open: 'Abierto',
      negotiation: 'Negociación',
      contract: 'En Contrato',
      closed_won: 'Ganado',
      closed_lost: 'Perdido'
    }
    return labels[stage] || stage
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Contratos</h1>
          <p className="text-neutral-600 mt-1">Gestiona tus deals y oportunidades</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-5 h-5" />
          Nuevo Deal
        </Button>
      </div>

      <div className="glass-medium p-4 rounded-xl shadow-glass-sm border border-white/30">
        <div className="flex gap-2 flex-wrap">
          {[
            { value: 'all', label: 'Todos' },
            { value: 'open', label: 'Abiertos' },
            { value: 'negotiation', label: 'Negociación' },
            { value: 'contract', label: 'En Contrato' },
            { value: 'closed_won', label: 'Ganados' },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => setFilter(option.value)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                filter === option.value
                  ? 'bg-primary-500 text-white shadow-glass-sm'
                  : 'text-neutral-700 hover:glass-light'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {deals.length === 0 ? (
        <div className="glass-medium p-12 rounded-2xl shadow-glass-md border border-white/30 text-center">
          <FileText className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">No hay deals</h3>
          <p className="text-neutral-600 mb-4">Comienza creando tu primer deal</p>
          <Button onClick={() => handleOpenModal()}>
            <Plus className="w-5 h-5" />
            Crear Primer Deal
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {deals.map((deal) => (
            <div key={deal.id} className="glass-medium p-6 rounded-2xl shadow-glass-md border border-white/30 hover:shadow-glass-lg transition-all duration-300 group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-neutral-900 mb-1">{deal.title}</h3>
                  <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full border ${getStageColor(deal.stage)}`}>
                    {getStageLabel(deal.stage)}
                  </span>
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
                <div className="flex items-center gap-2 text-lg font-bold text-primary-600">
                  <DollarSign className="w-5 h-5" />
                  <span>${deal.value.toLocaleString()}</span>
                </div>
                <div className="text-sm text-neutral-600">
                  Probabilidad: {deal.probability}%
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingDeal ? 'Editar Deal' : 'Nuevo Deal'} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Título"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            error={errors.title}
            required
          />

          <Input
            label="Valor"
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
            onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
            options={[
              { value: 'open', label: 'Abierto' },
              { value: 'negotiation', label: 'Negociación' },
              { value: 'contract', label: 'En Contrato' },
              { value: 'closed_won', label: 'Cerrado Ganado' },
              { value: 'closed_lost', label: 'Cerrado Perdido' }
            ]}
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

          <Textarea
            label="Descripción"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={handleCloseModal}>Cancelar</Button>
            <Button type="submit" isLoading={isSubmitting}>
              {editingDeal ? 'Guardar Cambios' : 'Crear Deal'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
