import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Lead, IndustryType } from '@/types/database'
import { useTenant } from '@/contexts/TenantContext'
import { getLeadConfig, getLeadStageColor } from '@/config/leadConfig'
import { UserPlus, Phone, Mail, TrendingUp, Plus, Edit2, Trash2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { motion } from 'framer-motion'

interface LeadFormData {
  first_name: string
  last_name: string
  email: string
  phone: string
  source: string
  status: string
  notes: string
  score: number
  [key: string]: string | number | null | undefined
}

export function Leads() {
  const { industry, terminology } = useTenant()
  const leadConfig = getLeadConfig(industry)
  
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  
  const getInitialFormData = (): LeadFormData => {
    const base: LeadFormData = {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      source: leadConfig.sources[0]?.value || 'website',
      status: leadConfig.stages[0]?.value || 'new',
      notes: '',
      score: 0
    }
    leadConfig.fields.forEach(field => {
      base[field.name] = field.type === 'number' ? null : ''
    })
    return base
  }
  
  const [formData, setFormData] = useState<LeadFormData>(getInitialFormData())
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    loadLeads()
  }, [filter])

  useEffect(() => {
    setFormData(getInitialFormData())
  }, [industry])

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
    leadConfig.fields.filter(f => f.required).forEach(field => {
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
      if (editingLead) {
        const { error } = await supabase.from('leads').update(formData).eq('id', editingLead.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('leads').insert([formData])
        if (error) throw error
      }
      await loadLeads()
      handleCloseModal()
    } catch (error: any) {
      console.error('Error saving lead:', error)
      alert(`Error al guardar ${terminology.lead}: ` + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm(`¿Estás seguro de eliminar este ${terminology.lead}?`)) return
    try {
      const { error } = await supabase.from('leads').delete().eq('id', id)
      if (error) throw error
      await loadLeads()
    } catch (error: any) {
      console.error('Error deleting lead:', error)
      alert('Error al eliminar: ' + error.message)
    }
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const { error } = await supabase.from('leads').update({ status: newStatus }).eq('id', id)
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
      const data = getInitialFormData()
      Object.keys(data).forEach(key => {
        if (lead[key as keyof Lead] !== undefined) {
          data[key] = lead[key as keyof Lead] as any
        }
      })
      setFormData(data)
    } else {
      setEditingLead(null)
      setFormData(getInitialFormData())
    }
    setErrors({})
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingLead(null)
    setErrors({})
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success'
    if (score >= 60) return 'text-secondary-600'
    if (score >= 40) return 'text-warning'
    return 'text-neutral-500'
  }

  const renderDynamicField = (field: typeof leadConfig.fields[0]) => {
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
              placeholder={field.placeholder}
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
            placeholder={field.placeholder}
            required={field.required}
          />
        )
    }
  }

  const renderTableCell = (lead: Lead, column: string) => {
    const labelMaps = {
      urgency: { low: 'Baja', medium: 'Media', high: 'Alta', emergency: 'Emergencia' },
      case_type: { civil: 'Civil', criminal: 'Penal', family: 'Familiar', corporate: 'Corporativo', labor: 'Laboral', tax: 'Fiscal' },
      goals: { weight_loss: 'Pérdida peso', muscle_gain: 'Ganar músculo', general_fitness: 'Fitness general', sports: 'Deporte', rehabilitation: 'Rehabilitación' },
    }
    const urgencyColors: Record<string, string> = { low: 'bg-green-100 text-green-700', medium: 'bg-yellow-100 text-yellow-700', high: 'bg-orange-100 text-orange-700', emergency: 'bg-red-100 text-red-700' }

    switch (column) {
      case 'budget':
        const budgetMin = (lead as any).budget_min
        const budgetMax = (lead as any).budget_max
        const budgetRange = (lead as any).budget_range
        if (budgetMin && budgetMax) return <span className="text-sm text-neutral-700">${budgetMin.toLocaleString()} - ${budgetMax.toLocaleString()}</span>
        if (budgetRange) return <span className="text-sm text-neutral-700">{budgetRange}</span>
        return <span className="text-sm text-neutral-400">-</span>
      case 'cart_value':
        const cartValue = (lead as any).cart_value
        return cartValue ? <span className="text-sm font-medium text-success">${cartValue.toLocaleString()}</span> : <span className="text-sm text-neutral-400">-</span>
      case 'courses':
        const courses = (lead as any).interested_courses
        return courses ? <span className="text-sm text-neutral-700 truncate max-w-[150px] block">{courses}</span> : <span className="text-sm text-neutral-400">-</span>
      case 'urgency':
        const urgency = (lead as any).urgency_level
        return urgency ? <span className={`px-2 py-1 text-xs font-medium rounded-full ${urgencyColors[urgency] || 'bg-gray-100'}`}>{labelMaps.urgency[urgency as keyof typeof labelMaps.urgency] || urgency}</span> : <span className="text-sm text-neutral-400">-</span>
      case 'insurance':
        return (lead as any).insurance ? <span className="text-sm text-neutral-700">{(lead as any).insurance}</span> : <span className="text-sm text-neutral-400">-</span>
      case 'case_type':
        const caseType = (lead as any).case_type
        return caseType ? <span className="px-2 py-1 text-xs font-medium rounded-full bg-indigo-100 text-indigo-700">{labelMaps.case_type[caseType as keyof typeof labelMaps.case_type] || caseType}</span> : <span className="text-sm text-neutral-400">-</span>
      case 'value':
        const estValue = (lead as any).estimated_value
        return estValue ? <span className="text-sm font-medium text-neutral-900">${estValue.toLocaleString()}</span> : <span className="text-sm text-neutral-400">-</span>
      case 'goals':
        const goals = (lead as any).fitness_goals
        return goals ? <span className="px-2 py-1 text-xs font-medium rounded-full bg-pink-100 text-pink-700">{labelMaps.goals[goals as keyof typeof labelMaps.goals] || goals}</span> : <span className="text-sm text-neutral-400">-</span>
      case 'party_size':
        const partySize = (lead as any).party_size
        return partySize ? <span className="text-sm font-medium text-neutral-900">{partySize} personas</span> : <span className="text-sm text-neutral-400">-</span>
      case 'event_date':
        const eventDate = (lead as any).event_date
        return eventDate ? <span className="text-sm text-neutral-700">{new Date(eventDate).toLocaleDateString()}</span> : <span className="text-sm text-neutral-400">-</span>
      default:
        return <span className="text-sm text-neutral-400">-</span>
    }
  }

  const getColumnLabel = (column: string): string => {
    const labels: Record<string, string> = {
      lead: terminology.lead, contact: 'Contacto', status: 'Estado', score: 'Score',
      budget: 'Presupuesto', cart_value: 'Valor Carrito', courses: 'Cursos',
      urgency: 'Urgencia', insurance: 'Seguro', case_type: 'Tipo Caso',
      value: 'Valor', goals: 'Objetivos', party_size: 'Personas', event_date: 'Fecha',
    }
    return labels[column] || column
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
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-neutral-900">{terminology.leads}</h1>
          <p className="text-neutral-600 mt-1 text-sm sm:text-base">Gestiona tu pipeline de {terminology.leads.toLowerCase()}</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="w-full sm:w-auto">
          <Plus className="w-5 h-5" />
          Nuevo {terminology.lead}
        </Button>
      </motion.div>

      <div className="glass-medium p-4 rounded-xl shadow-glass-sm border border-white/30">
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${filter === 'all' ? 'bg-primary-500 text-white shadow-glass-sm' : 'text-neutral-700 hover:glass-light'}`}>Todos</button>
          {leadConfig.stages.slice(0, 5).map((stage) => (
            <button key={stage.value} onClick={() => setFilter(stage.value)} className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${filter === stage.value ? 'bg-primary-500 text-white shadow-glass-sm' : 'text-neutral-700 hover:glass-light'}`}>{stage.label}</button>
          ))}
        </div>
      </div>

      {leads.length === 0 ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-medium p-12 rounded-2xl shadow-glass-md border border-white/30 text-center">
          <UserPlus className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">No hay {terminology.leads.toLowerCase()}</h3>
          <p className="text-neutral-600 mb-4">Comienza agregando tu primer {terminology.lead.toLowerCase()}</p>
          <Button onClick={() => handleOpenModal()}><Plus className="w-5 h-5" />Crear Primer {terminology.lead}</Button>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-medium rounded-2xl shadow-glass-md border border-white/30 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/50 border-b border-white/30">
                <tr>
                  {leadConfig.tableColumns.map((col) => (
                    <th key={col} className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">{getColumnLabel(col)}</th>
                  ))}
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/20">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-white/30 transition-colors duration-200">
                    {leadConfig.tableColumns.map((col) => {
                      if (col === 'lead') return <td key={col} className="px-6 py-4"><div><p className="font-semibold text-neutral-900">{lead.first_name} {lead.last_name}</p><p className="text-sm text-neutral-600">Fuente: {lead.source}</p></div></td>
                      if (col === 'contact') return <td key={col} className="px-6 py-4"><div className="space-y-1"><div className="flex items-center gap-2 text-sm text-neutral-700"><Mail className="w-4 h-4" /><span>{lead.email}</span></div>{lead.phone && <div className="flex items-center gap-2 text-sm text-neutral-700"><Phone className="w-4 h-4" /><span>{lead.phone}</span></div>}</div></td>
                      if (col === 'status') return <td key={col} className="px-6 py-4"><select value={lead.status} onChange={(e) => handleStatusChange(lead.id, e.target.value)} className={`px-3 py-1.5 text-sm font-semibold rounded-full border cursor-pointer ${getLeadStageColor(industry, lead.status)}`}>{leadConfig.stages.map((stage) => <option key={stage.value} value={stage.value}>{stage.label}</option>)}</select></td>
                      if (col === 'score') return <td key={col} className="px-6 py-4"><div className="flex items-center gap-2"><TrendingUp className={`w-4 h-4 ${getScoreColor(lead.score || 0)}`} /><span className={`font-bold ${getScoreColor(lead.score || 0)}`}>{lead.score || 0}</span></div></td>
                      return <td key={col} className="px-6 py-4">{renderTableCell(lead, col)}</td>
                    })}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleOpenModal(lead)} className="p-2 hover:glass-light rounded-lg transition-all duration-300"><Edit2 className="w-4 h-4 text-primary-600" /></button>
                        <button onClick={() => handleDelete(lead.id)} className="p-2 hover:glass-light rounded-lg transition-all duration-300"><Trash2 className="w-4 h-4 text-error" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingLead ? `Editar ${terminology.lead}` : `Nuevo ${terminology.lead}`} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Nombre" value={formData.first_name} onChange={(e) => setFormData({ ...formData, first_name: e.target.value })} error={errors.first_name} required />
            <Input label="Apellido" value={formData.last_name} onChange={(e) => setFormData({ ...formData, last_name: e.target.value })} error={errors.last_name} required />
            <Input label="Email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} error={errors.email} required />
            <Input label="Teléfono" type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} error={errors.phone} required />
            <Select label="Fuente" value={formData.source} onChange={(e) => setFormData({ ...formData, source: e.target.value })} options={leadConfig.sources} required />
            <Select label="Estado" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} options={leadConfig.stages.map(s => ({ value: s.value, label: s.label }))} required />
            <Input label="Score" type="number" min="0" max="100" value={formData.score} onChange={(e) => setFormData({ ...formData, score: parseInt(e.target.value) || 0 })} helperText="0-100" />
            {leadConfig.fields.filter(f => f.showInForm).map(renderDynamicField)}
            <div className="md:col-span-2">
              <Textarea label="Notas" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder={`Notas sobre el ${terminology.lead.toLowerCase()}...`} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={handleCloseModal}>Cancelar</Button>
            <Button type="submit" isLoading={isSubmitting}>{editingLead ? 'Guardar Cambios' : `Crear ${terminology.lead}`}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
