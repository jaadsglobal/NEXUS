import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Lead } from '@/types/database'
import { UserPlus, Phone, Mail, Calendar, TrendingUp, Plus, Edit2, Trash2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'

interface LeadFormData {
  first_name: string
  last_name: string
  email: string
  phone: string
  source: string
  status: string
  budget_min: number | null
  budget_max: number | null
  move_in_date: string
  notes: string
  score: number
}

export function Leads() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [formData, setFormData] = useState<LeadFormData>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    source: 'website',
    status: 'new',
    budget_min: null,
    budget_max: null,
    move_in_date: '',
    notes: '',
    score: 0
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    loadLeads()
  }, [filter])

  const loadLeads = async () => {
    try {
      setLoading(true)
      let query = supabase.from('leads').select('*')

      if (filter !== 'all') {
        query = query.eq('status', filter)
      }

      const { data, error } = await query.order('created_at', { ascending: false })

      if (error) throw error
      setLeads(data || [])
    } catch (error) {
      console.error('Error loading leads:', error)
    } finally {
      setLoading(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.first_name.trim()) newErrors.first_name = 'El nombre es requerido'
    if (!formData.last_name.trim()) newErrors.last_name = 'El apellido es requerido'
    if (!formData.email.trim()) newErrors.email = 'El email es requerido'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email inválido'
    }
    if (!formData.phone.trim()) newErrors.phone = 'El teléfono es requerido'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      if (editingLead) {
        // Update
        const { error } = await supabase
          .from('leads')
          .update(formData)
          .eq('id', editingLead.id)

        if (error) throw error
      } else {
        // Create
        const { error } = await supabase
          .from('leads')
          .insert([formData])

        if (error) throw error
      }

      await loadLeads()
      handleCloseModal()
    } catch (error: any) {
      console.error('Error saving lead:', error)
      alert('Error al guardar el lead: ' + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este lead?')) return

    try {
      const { error } = await supabase
        .from('leads')
        .delete()
        .eq('id', id)

      if (error) throw error
      await loadLeads()
    } catch (error: any) {
      console.error('Error deleting lead:', error)
      alert('Error al eliminar: ' + error.message)
    }
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const { error} = await supabase
        .from('leads')
        .update({ status: newStatus })
        .eq('id', id)

      if (error) throw error
      await loadLeads()
    } catch (error: any) {
      console.error('Error updating status:', error)
      alert('Error al actualizar estado: ' + error.message)
    }
  }

  const handleOpenModal = (lead?: Lead) => {
    if (lead) {
      setEditingLead(lead)
      setFormData({
        first_name: lead.first_name,
        last_name: lead.last_name,
        email: lead.email,
        phone: lead.phone || '',
        source: lead.source || 'website',
        status: lead.status,
        budget_min: lead.budget_min,
        budget_max: lead.budget_max,
        move_in_date: lead.move_in_date || '',
        notes: lead.notes || '',
        score: lead.score || 0
      })
    } else {
      setEditingLead(null)
      setFormData({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        source: 'website',
        status: 'new',
        budget_min: null,
        budget_max: null,
        move_in_date: '',
        notes: '',
        score: 0
      })
    }
    setErrors({})
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingLead(null)
    setErrors({})
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      new: 'bg-info/10 text-info border-info/20',
      contacted: 'bg-primary-100 text-primary-600 border-primary-200',
      qualified: 'bg-secondary-100 text-secondary-600 border-secondary-200',
      touring: 'bg-purple-100 text-purple-600 border-purple-200',
      negotiating: 'bg-warning/10 text-warning border-warning/20',
      won: 'bg-success/10 text-success border-success/20',
      lost: 'bg-neutral-100 text-neutral-600 border-neutral-200',
    }
    return colors[status] || colors.new
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success'
    if (score >= 60) return 'text-secondary-600'
    if (score >= 40) return 'text-warning'
    return 'text-neutral-500'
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Leads</h1>
          <p className="text-neutral-600 mt-1">Gestiona tu pipeline de prospectos</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-5 h-5" />
          Nuevo Lead
        </Button>
      </div>

      {/* Filters */}
      <div className="glass-medium p-4 rounded-xl shadow-glass-sm border border-white/30">
        <div className="flex gap-2 flex-wrap">
          {[
            { value: 'all', label: 'Todos' },
            { value: 'new', label: 'Nuevos' },
            { value: 'contacted', label: 'Contactados' },
            { value: 'qualified', label: 'Calificados' },
            { value: 'touring', label: 'En Tour' },
            { value: 'won', label: 'Ganados' },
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

      {/* Leads Table */}
      {leads.length === 0 ? (
        <div className="glass-medium p-12 rounded-2xl shadow-glass-md border border-white/30 text-center">
          <UserPlus className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">
            No hay leads
          </h3>
          <p className="text-neutral-600 mb-4">
            Comienza agregando tu primer prospecto
          </p>
          <Button onClick={() => handleOpenModal()}>
            <Plus className="w-5 h-5" />
            Crear Primer Lead
          </Button>
        </div>
      ) : (
        <div className="glass-medium rounded-2xl shadow-glass-md border border-white/30 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/50 border-b border-white/30">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                    Lead
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                    Contacto
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                    Score
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                    Presupuesto
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/20">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-white/30 transition-colors duration-200">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-neutral-900">{lead.first_name} {lead.last_name}</p>
                        <p className="text-sm text-neutral-600">
                          Fuente: {lead.source}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-neutral-700">
                          <Mail className="w-4 h-4" />
                          <span>{lead.email}</span>
                        </div>
                        {lead.phone && (
                          <div className="flex items-center gap-2 text-sm text-neutral-700">
                            <Phone className="w-4 h-4" />
                            <span>{lead.phone}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                        className={`px-3 py-1.5 text-sm font-semibold rounded-full border cursor-pointer ${getStatusColor(lead.status)}`}
                      >
                        <option value="new">Nuevo</option>
                        <option value="contacted">Contactado</option>
                        <option value="qualified">Calificado</option>
                        <option value="touring">En Tour</option>
                        <option value="negotiating">Negociando</option>
                        <option value="won">Ganado</option>
                        <option value="lost">Perdido</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <TrendingUp className={`w-4 h-4 ${getScoreColor(lead.score || 0)}`} />
                        <span className={`font-bold ${getScoreColor(lead.score || 0)}`}>
                          {lead.score || 0}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {lead.budget_min && lead.budget_max ? (
                        <span className="text-sm text-neutral-700">
                          ${lead.budget_min.toLocaleString()} - ${lead.budget_max.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-sm text-neutral-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenModal(lead)}
                          className="p-2 hover:glass-light rounded-lg transition-all duration-300"
                        >
                          <Edit2 className="w-4 h-4 text-primary-600" />
                        </button>
                        <button
                          onClick={() => handleDelete(lead.id)}
                          className="p-2 hover:glass-light rounded-lg transition-all duration-300"
                        >
                          <Trash2 className="w-4 h-4 text-error" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingLead ? 'Editar Lead' : 'Nuevo Lead'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Nombre"
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              error={errors.first_name}
              required
            />

            <Input
              label="Apellido"
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              error={errors.last_name}
              required
            />

            <Input
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              error={errors.email}
              required
            />

            <Input
              label="Teléfono"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              error={errors.phone}
              required
            />

            <Select
              label="Fuente"
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              options={[
                { value: 'website', label: 'Sitio Web' },
                { value: 'referral', label: 'Referido' },
                { value: 'social_media', label: 'Redes Sociales' },
                { value: 'advertisement', label: 'Publicidad' },
                { value: 'walk_in', label: 'Llegada Directa' },
                { value: 'other', label: 'Otro' }
              ]}
              required
            />

            <Select
              label="Estado"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              options={[
                { value: 'new', label: 'Nuevo' },
                { value: 'contacted', label: 'Contactado' },
                { value: 'qualified', label: 'Calificado' },
                { value: 'touring', label: 'En Tour' },
                { value: 'negotiating', label: 'Negociando' },
                { value: 'won', label: 'Ganado' },
                { value: 'lost', label: 'Perdido' }
              ]}
              required
            />

            <Input
              label="Presupuesto mínimo"
              type="number"
              min="0"
              value={formData.budget_min || ''}
              onChange={(e) => setFormData({ ...formData, budget_min: e.target.value ? parseFloat(e.target.value) : null })}
            />

            <Input
              label="Presupuesto máximo"
              type="number"
              min="0"
              value={formData.budget_max || ''}
              onChange={(e) => setFormData({ ...formData, budget_max: e.target.value ? parseFloat(e.target.value) : null })}
            />

            <Input
              label="Fecha preferida de mudanza"
              type="date"
              value={formData.move_in_date}
              onChange={(e) => setFormData({ ...formData, move_in_date: e.target.value })}
            />

            <Input
              label="Score"
              type="number"
              min="0"
              max="100"
              value={formData.score}
              onChange={(e) => setFormData({ ...formData, score: parseInt(e.target.value) || 0 })}
              helperText="0-100"
            />

            <div className="md:col-span-2">
              <Textarea
                label="Notas"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Notas sobre el prospecto..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {editingLead ? 'Guardar Cambios' : 'Crear Lead'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
