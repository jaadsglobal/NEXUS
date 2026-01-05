import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Property } from '@/types/database'
import { useTenant } from '@/contexts/TenantContext'
import { getEntityConfig, getEntityStatusColor } from '@/config/entityConfig'
import { Building2, MapPin, DollarSign, Home, Plus, Edit2, Trash2, Package, BookOpen, Heart, Briefcase, Wrench, Dumbbell, Hotel, Tag, Clock, Users, Rocket } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { motion } from 'framer-motion'

interface EntityFormData {
  name: string
  entity_type: string
  status: string
  price_min: number | null
  price_max: number | null
  total_capacity: number
  available_capacity: number
  description: string
  currency: string
  [key: string]: string | number | null | undefined | string[]
}

export function Properties() {
  const { industry } = useTenant()
  const entityConfig = getEntityConfig(industry)
  
  const [entities, setEntities] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEntity, setEditingEntity] = useState<Property | null>(null)

  const getInitialFormData = (): EntityFormData => {
    const base: EntityFormData = {
      name: '',
      entity_type: entityConfig.types[0]?.value || 'general',
      status: 'available',
      price_min: null,
      price_max: null,
      total_capacity: 1,
      available_capacity: 1,
      description: '',
      currency: 'MXN'
    }
    entityConfig.fields.forEach(field => {
      base[field.name] = field.type === 'number' ? null : ''
    })
    return base
  }

  const [formData, setFormData] = useState<EntityFormData>(getInitialFormData())
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    loadEntities()
  }, [filter])

  useEffect(() => {
    setFormData(getInitialFormData())
  }, [industry])

  const loadEntities = async () => {
    try {
      setLoading(true)
      let query = supabase.from('properties').select('*')
      if (filter !== 'all') {
        query = query.eq('status', filter)
      }
      const { data, error } = await query.order('created_at', { ascending: false })
      if (error) throw error
      setEntities(data || [])
    } catch (error) {
      console.error('Error loading entities:', error)
    } finally {
      setLoading(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) newErrors.name = 'El nombre es requerido'
    entityConfig.fields.filter(f => f.required).forEach(field => {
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
      // Mapear campos a la estructura de BD
      const dataToSave = {
        name: formData.name,
        property_type: formData.entity_type,
        status: formData.status,
        price_min: formData.price_min,
        price_max: formData.price_max,
        total_rooms: formData.total_capacity,
        available_rooms: formData.available_capacity,
        description: formData.description,
        currency: formData.currency,
        // Mapear campos específicos de industria
        address_line1: formData.address_line1 as string || '',
        city: formData.city as string || '',
        state: formData.state as string || '',
        postal_code: formData.postal_code as string || '',
        country: 'MX',
      }

      if (editingEntity) {
        const { error } = await supabase.from('properties').update(dataToSave).eq('id', editingEntity.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('properties').insert([dataToSave])
        if (error) throw error
      }
      await loadEntities()
      handleCloseModal()
    } catch (error: any) {
      console.error('Error saving entity:', error)
      alert(`Error al guardar ${entityConfig.entityName}: ` + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm(`¿Estás seguro de eliminar este ${entityConfig.entityName.toLowerCase()}?`)) return
    try {
      const { error } = await supabase.from('properties').delete().eq('id', id)
      if (error) throw error
      await loadEntities()
    } catch (error: any) {
      alert('Error al eliminar: ' + error.message)
    }
  }

  const handleOpenModal = (entity?: Property) => {
    if (entity) {
      setEditingEntity(entity)
      const data = getInitialFormData()
      data.name = entity.name
      data.entity_type = entity.property_type
      data.status = entity.status
      data.price_min = entity.price_min
      data.price_max = entity.price_max
      data.total_capacity = entity.total_rooms
      data.available_capacity = entity.available_rooms
      data.description = entity.description || ''
      // Mapear campos de la entidad
      entityConfig.fields.forEach(field => {
        if (entity[field.name as keyof Property] !== undefined) {
          data[field.name] = entity[field.name as keyof Property] as any
        }
      })
      setFormData(data)
    } else {
      setEditingEntity(null)
      setFormData(getInitialFormData())
    }
    setErrors({})
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingEntity(null)
    setErrors({})
  }

  const getMainIcon = () => {
    const icons = {
      building: Building2,
      book: BookOpen,
      'shopping-bag': Package,
      heart: Heart,
      briefcase: Briefcase,
      wrench: Wrench,
      dumbbell: Dumbbell,
      hotel: Hotel,
      rocket: Rocket,
    }
    return icons[entityConfig.icon] || Building2
  }

  const MainIcon = getMainIcon()

  const renderDynamicField = (field: typeof entityConfig.fields[0]) => {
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
            error={errors[field.name]}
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
            error={errors[field.name]}
          />
        )
    }
  }

  // Renderizar campo en la tarjeta
  const renderCardField = (entity: Property, fieldName: string) => {
    const value = (entity as any)[fieldName]
    if (!value) return null
    
    const field = entityConfig.fields.find(f => f.name === fieldName)
    if (!field) return null

    // Iconos para campos comunes
    if (fieldName.includes('instructor') || fieldName.includes('doctor') || fieldName.includes('attorney')) {
      return (
        <div className="flex items-center gap-2 text-sm text-neutral-600">
          <Users className="w-4 h-4" />
          <span className="line-clamp-1">{value}</span>
        </div>
      )
    }
    
    if (fieldName.includes('duration') || fieldName.includes('schedule')) {
      return (
        <div className="flex items-center gap-2 text-sm text-neutral-600">
          <Clock className="w-4 h-4" />
          <span>{value} {fieldName.includes('hours') ? 'hrs' : fieldName.includes('minutes') ? 'min' : ''}</span>
        </div>
      )
    }

    if (fieldName.includes('category') || fieldName.includes('area') || fieldName.includes('specialty')) {
      return (
        <div className="flex items-center gap-2 text-sm text-neutral-600">
          <Tag className="w-4 h-4" />
          <span className="line-clamp-1">{value}</span>
        </div>
      )
    }

    if (fieldName === 'city' || fieldName === 'location' || fieldName === 'room_number') {
      return (
        <div className="flex items-center gap-2 text-sm text-neutral-600">
          <MapPin className="w-4 h-4" />
          <span className="line-clamp-1">{value}</span>
        </div>
      )
    }

    return null
  }

  // Estadísticas
  const stats = {
    total: entities.length,
    available: entities.filter(e => e.status === 'available').length,
    avgPrice: entities.filter(e => e.price_min).length > 0 
      ? entities.filter(e => e.price_min).reduce((sum, e) => sum + (e.price_min || 0), 0) / entities.filter(e => e.price_min).length 
      : 0,
    totalCapacity: entities.reduce((sum, e) => sum + (e.total_rooms || 0), 0),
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
          <h1 className="text-2xl font-bold text-neutral-900">{entityConfig.entityNamePlural}</h1>
          <p className="text-neutral-600 mt-1">Gestiona tu catálogo de {entityConfig.entityNamePlural.toLowerCase()}</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-5 h-5" />
          {entityConfig.entityName}
        </Button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-light p-4 rounded-xl border border-white/30">
          <p className="text-sm text-neutral-500">Total {entityConfig.entityNamePlural}</p>
          <p className="text-2xl font-bold text-neutral-900">{stats.total}</p>
        </div>
        <div className="glass-light p-4 rounded-xl border border-white/30">
          <p className="text-sm text-neutral-500">Disponibles</p>
          <p className="text-2xl font-bold text-success">{stats.available}</p>
        </div>
        <div className="glass-light p-4 rounded-xl border border-white/30">
          <p className="text-sm text-neutral-500">{entityConfig.priceLabel} Promedio</p>
          <p className="text-2xl font-bold text-primary-600">${stats.avgPrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
        </div>
        {entityConfig.hasCapacity && (
          <div className="glass-light p-4 rounded-xl border border-white/30">
            <p className="text-sm text-neutral-500">{entityConfig.capacityLabel} Total</p>
            <p className="text-2xl font-bold text-neutral-900">{stats.totalCapacity}</p>
          </div>
        )}
      </div>

      {/* Filters - Dinámicos por industria */}
      <div className="glass-medium p-4 rounded-xl shadow-glass-sm border border-white/30">
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${filter === 'all' ? 'bg-primary-500 text-white shadow-glass-sm' : 'text-neutral-700 hover:glass-light'}`}>Todos</button>
          {entityConfig.statuses.slice(0, 4).map((status) => (
            <button key={status.value} onClick={() => setFilter(status.value)} className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${filter === status.value ? 'bg-primary-500 text-white shadow-glass-sm' : 'text-neutral-700 hover:glass-light'}`}>{status.label}</button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {entities.length === 0 ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-medium p-12 rounded-2xl shadow-glass-md border border-white/30 text-center">
          <MainIcon className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">No hay {entityConfig.entityNamePlural.toLowerCase()}</h3>
          <p className="text-neutral-600 mb-4">Comienza creando tu primer {entityConfig.entityName.toLowerCase()}</p>
          <Button onClick={() => handleOpenModal()}><Plus className="w-5 h-5" />Crear Primer {entityConfig.entityName}</Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {entities.map((entity, index) => (
            <motion.div 
              key={entity.id} 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="glass-medium p-6 rounded-2xl shadow-glass-md border border-white/30 hover:shadow-glass-lg transition-all duration-300 group"
            >
              {/* Image placeholder */}
              <div className="w-full h-40 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-xl mb-4 flex items-center justify-center relative overflow-hidden">
                <MainIcon className="w-12 h-12 text-primary-400" />
                
                {/* Actions Overlay */}
                <div className="absolute inset-0 bg-black/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                  <button onClick={() => handleOpenModal(entity)} className="p-3 bg-white/90 rounded-xl hover:bg-white transition-all duration-300">
                    <Edit2 className="w-5 h-5 text-primary-600" />
                  </button>
                  <button onClick={() => handleDelete(entity.id)} className="p-3 bg-white/90 rounded-xl hover:bg-white transition-all duration-300">
                    <Trash2 className="w-5 h-5 text-error" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <h3 className="text-lg font-bold text-neutral-900 line-clamp-1">{entity.name}</h3>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full border whitespace-nowrap ${getEntityStatusColor(industry, entity.status)}`}>
                    {entityConfig.statuses.find(s => s.value === entity.status)?.label || entity.status}
                  </span>
                </div>

                {/* Tipo de entidad */}
                <div className="flex items-center gap-2 text-sm text-neutral-500">
                  <Tag className="w-4 h-4" />
                  <span>{entityConfig.types.find(t => t.value === entity.property_type)?.label || entity.property_type}</span>
                </div>

                {/* Campos dinámicos de la industria */}
                {entityConfig.fields.filter(f => f.showInCard).slice(0, 3).map(field => renderCardField(entity, field.name))}

                {/* Capacidad */}
                {entityConfig.hasCapacity && (
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <Users className="w-4 h-4" />
                    <span>{entity.total_rooms} {entityConfig.capacityLabel?.toLowerCase()}</span>
                    <span className="text-success">({entity.available_rooms} {entityConfig.availabilityLabel?.toLowerCase()})</span>
                  </div>
                )}

                {/* Precio */}
                {(entity.price_min || entity.price_max) && (
                  <div className="flex items-center gap-2 text-lg font-bold text-primary-600">
                    <DollarSign className="w-5 h-5" />
                    {entityConfig.hasPriceRange && entity.price_max ? (
                      <span>${entity.price_min?.toLocaleString()} - ${entity.price_max?.toLocaleString()}</span>
                    ) : (
                      <span>${(entity.price_min || entity.price_max)?.toLocaleString()}</span>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal - Dinámico por industria */}
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingEntity ? `Editar ${entityConfig.entityName}` : `Nuevo ${entityConfig.entityName}`} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input 
              label={`Nombre del ${entityConfig.entityName}`}
              value={formData.name} 
              onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
              error={errors.name} 
              required 
            />

            <Select
              label={`Tipo de ${entityConfig.entityName}`}
              value={formData.entity_type}
              onChange={(e) => setFormData({ ...formData, entity_type: e.target.value })}
              options={entityConfig.types.map(t => ({ value: t.value, label: t.label }))}
              required
            />

            {/* Campos dinámicos de la industria */}
            {entityConfig.fields.filter(f => f.showInForm).map(renderDynamicField)}

            {/* Capacidad si aplica */}
            {entityConfig.hasCapacity && (
              <>
                <Input
                  label={entityConfig.capacityLabel || 'Capacidad Total'}
                  type="number"
                  min="1"
                  value={formData.total_capacity}
                  onChange={(e) => setFormData({ ...formData, total_capacity: parseInt(e.target.value) || 1 })}
                />
                <Input
                  label={entityConfig.availabilityLabel || 'Disponibles'}
                  type="number"
                  min="0"
                  value={formData.available_capacity}
                  onChange={(e) => setFormData({ ...formData, available_capacity: parseInt(e.target.value) || 0 })}
                />
              </>
            )}

            {/* Precio */}
            <Input
              label={entityConfig.hasPriceRange ? `${entityConfig.priceLabel} Mínimo` : entityConfig.priceLabel}
              type="number"
              min="0"
              value={formData.price_min || ''}
              onChange={(e) => setFormData({ ...formData, price_min: e.target.value ? parseFloat(e.target.value) : null })}
            />
            
            {entityConfig.hasPriceRange && (
              <Input
                label={`${entityConfig.priceLabel} Máximo`}
                type="number"
                min="0"
                value={formData.price_max || ''}
                onChange={(e) => setFormData({ ...formData, price_max: e.target.value ? parseFloat(e.target.value) : null })}
              />
            )}

            <Select
              label="Estado"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              options={entityConfig.statuses.map(s => ({ value: s.value, label: s.label }))}
              required
            />

            <div className="md:col-span-2">
              <Textarea
                label="Descripción"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder={`Describe ${entityConfig.entityName.toLowerCase()}...`}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={handleCloseModal}>Cancelar</Button>
            <Button type="submit" isLoading={isSubmitting}>
              {editingEntity ? 'Guardar Cambios' : `Crear ${entityConfig.entityName}`}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
