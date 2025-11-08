import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Property } from '@/types/database'
import { Building2, MapPin, DollarSign, Home, Plus, Edit2, Trash2, X } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'

interface PropertyFormData {
  name: string
  property_type: string
  address_line1: string
  city: string
  state: string
  postal_code: string
  country: string
  total_rooms: number
  available_rooms: number
  price_min: number | null
  price_max: number | null
  description: string
  amenities: string[]
  status: string
  currency: string
}

export function Properties() {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProperty, setEditingProperty] = useState<Property | null>(null)
  const [formData, setFormData] = useState<PropertyFormData>({
    name: '',
    property_type: 'apartment',
    address_line1: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'MX',
    total_rooms: 1,
    available_rooms: 1,
    price_min: null,
    price_max: null,
    description: '',
    amenities: [],
    status: 'available',
    currency: 'MXN'
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    loadProperties()
  }, [filter])

  const loadProperties = async () => {
    try {
      setLoading(true)
      let query = supabase.from('properties').select('*')

      if (filter !== 'all') {
        query = query.eq('status', filter)
      }

      const { data, error } = await query.order('created_at', { ascending: false })

      if (error) throw error
      setProperties(data || [])
    } catch (error) {
      console.error('Error loading properties:', error)
    } finally {
      setLoading(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) newErrors.name = 'El nombre es requerido'
    if (!formData.address_line1.trim()) newErrors.address_line1 = 'La dirección es requerida'
    if (!formData.city.trim()) newErrors.city = 'La ciudad es requerida'
    if (!formData.state.trim()) newErrors.state = 'El estado es requerido'
    if (formData.total_rooms < 1) newErrors.total_rooms = 'Debe haber al menos 1 habitación'
    if (formData.available_rooms > formData.total_rooms) {
      newErrors.available_rooms = 'No puede haber más habitaciones disponibles que totales'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      if (editingProperty) {
        // Update
        const { error } = await supabase
          .from('properties')
          .update(formData)
          .eq('id', editingProperty.id)

        if (error) throw error
      } else {
        // Create
        const { error } = await supabase
          .from('properties')
          .insert([formData])

        if (error) throw error
      }

      await loadProperties()
      handleCloseModal()
    } catch (error: any) {
      console.error('Error saving property:', error)
      alert('Error al guardar la propiedad: ' + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta propiedad?')) return

    try {
      const { error } = await supabase
        .from('properties')
        .delete()
        .eq('id', id)

      if (error) throw error
      await loadProperties()
    } catch (error: any) {
      console.error('Error deleting property:', error)
      alert('Error al eliminar: ' + error.message)
    }
  }

  const handleOpenModal = (property?: Property) => {
    if (property) {
      setEditingProperty(property)
      setFormData({
        name: property.name,
        property_type: property.property_type,
        address_line1: property.address_line1,
        city: property.city,
        state: property.state,
        postal_code: property.postal_code || '',
        country: property.country || 'MX',
        total_rooms: property.total_rooms,
        available_rooms: property.available_rooms,
        price_min: property.price_min,
        price_max: property.price_max,
        description: property.description || '',
        amenities: property.amenities || [],
        status: property.status,
        currency: property.currency || 'MXN'
      })
    } else {
      setEditingProperty(null)
      setFormData({
        name: '',
        property_type: 'apartment',
        address_line1: '',
        city: '',
        state: '',
        postal_code: '',
        country: 'MX',
        total_rooms: 1,
        available_rooms: 1,
        price_min: null,
        price_max: null,
        description: '',
        amenities: [],
        status: 'available',
        currency: 'MXN'
      })
    }
    setErrors({})
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingProperty(null)
    setErrors({})
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      available: 'bg-success/10 text-success border-success/20',
      occupied: 'bg-info/10 text-info border-info/20',
      maintenance: 'bg-warning/10 text-warning border-warning/20',
      unavailable: 'bg-neutral-100 text-neutral-600 border-neutral-200',
    }
    return colors[status] || colors.unavailable
  }

  const getTypeIcon = (type: string) => {
    const icons: Record<string, any> = {
      apartment: Building2,
      house: Home,
      room: Building2,
      studio: Building2,
      coliving: Home,
    }
    return icons[type] || Building2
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
          <h1 className="text-2xl font-bold text-neutral-900">Propiedades</h1>
          <p className="text-neutral-600 mt-1">Gestiona tu inventario de propiedades</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-5 h-5" />
          Nueva Propiedad
        </Button>
      </div>

      {/* Filters */}
      <div className="glass-medium p-4 rounded-xl shadow-glass-sm border border-white/30">
        <div className="flex gap-2 flex-wrap">
          {[
            { value: 'all', label: 'Todas' },
            { value: 'available', label: 'Disponibles' },
            { value: 'occupied', label: 'Ocupadas' },
            { value: 'maintenance', label: 'Mantenimiento' },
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

      {/* Properties Grid */}
      {properties.length === 0 ? (
        <div className="glass-medium p-12 rounded-2xl shadow-glass-md border border-white/30 text-center">
          <Building2 className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">
            No hay propiedades
          </h3>
          <p className="text-neutral-600 mb-4">
            Comienza agregando tu primera propiedad al inventario
          </p>
          <Button onClick={() => handleOpenModal()}>
            <Plus className="w-5 h-5" />
            Crear Primera Propiedad
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => {
            const TypeIcon = getTypeIcon(property.property_type)
            return (
              <div
                key={property.id}
                className="glass-medium p-6 rounded-2xl shadow-glass-md border border-white/30 hover:shadow-glass-lg transition-all duration-300 group"
              >
                {/* Image */}
                <div className="w-full h-48 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-xl mb-4 flex items-center justify-center relative overflow-hidden">
                  <TypeIcon className="w-16 h-16 text-primary-400" />
                  
                  {/* Actions Overlay */}
                  <div className="absolute inset-0 bg-black/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                    <button
                      onClick={() => handleOpenModal(property)}
                      className="p-3 bg-white/90 rounded-xl hover:bg-white transition-all duration-300"
                    >
                      <Edit2 className="w-5 h-5 text-primary-600" />
                    </button>
                    <button
                      onClick={() => handleDelete(property.id)}
                      className="p-3 bg-white/90 rounded-xl hover:bg-white transition-all duration-300"
                    >
                      <Trash2 className="w-5 h-5 text-error" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <h3 className="text-lg font-bold text-neutral-900 line-clamp-1">
                      {property.name}
                    </h3>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(
                        property.status
                      )}`}
                    >
                      {property.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <MapPin className="w-4 h-4" />
                    <span className="line-clamp-1">
                      {property.city}, {property.state}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <Building2 className="w-4 h-4" />
                    <span>{property.total_rooms} habitaciones</span>
                    <span className="text-success">
                      ({property.available_rooms} disponibles)
                    </span>
                  </div>

                  {property.price_min && property.price_max && (
                    <div className="flex items-center gap-2 text-lg font-bold text-primary-600">
                      <DollarSign className="w-5 h-5" />
                      <span>
                        ${property.price_min.toLocaleString()} - $
                        {property.price_max.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingProperty ? 'Editar Propiedad' : 'Nueva Propiedad'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Nombre de la propiedad"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              error={errors.name}
              required
            />

            <Select
              label="Tipo de propiedad"
              value={formData.property_type}
              onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
              options={[
                { value: 'apartment', label: 'Apartamento' },
                { value: 'house', label: 'Casa' },
                { value: 'room', label: 'Habitación' },
                { value: 'studio', label: 'Estudio' },
                { value: 'coliving', label: 'Coliving' }
              ]}
              required
            />

            <div className="md:col-span-2">
              <Input
                label="Dirección"
                value={formData.address_line1}
                onChange={(e) => setFormData({ ...formData, address_line1: e.target.value })}
                error={errors.address_line1}
                required
              />
            </div>

            <Input
              label="Ciudad"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              error={errors.city}
              required
            />

            <Input
              label="Estado"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              error={errors.state}
              required
            />

            <Input
              label="Código Postal"
              value={formData.postal_code}
              onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
            />

            <Select
              label="País"
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              options={[
                { value: 'MX', label: 'México' },
                { value: 'US', label: 'Estados Unidos' },
                { value: 'ES', label: 'España' }
              ]}
              required
            />

            <Input
              label="Total de habitaciones"
              type="number"
              min="1"
              value={formData.total_rooms}
              onChange={(e) => setFormData({ ...formData, total_rooms: parseInt(e.target.value) || 1 })}
              error={errors.total_rooms}
              required
            />

            <Input
              label="Habitaciones disponibles"
              type="number"
              min="0"
              value={formData.available_rooms}
              onChange={(e) => setFormData({ ...formData, available_rooms: parseInt(e.target.value) || 0 })}
              error={errors.available_rooms}
              required
            />

            <Input
              label="Precio mínimo"
              type="number"
              min="0"
              value={formData.price_min || ''}
              onChange={(e) => setFormData({ ...formData, price_min: e.target.value ? parseFloat(e.target.value) : null })}
            />

            <Input
              label="Precio máximo"
              type="number"
              min="0"
              value={formData.price_max || ''}
              onChange={(e) => setFormData({ ...formData, price_max: e.target.value ? parseFloat(e.target.value) : null })}
            />

            <Select
              label="Estado"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              options={[
                { value: 'available', label: 'Disponible' },
                { value: 'occupied', label: 'Ocupada' },
                { value: 'maintenance', label: 'Mantenimiento' },
                { value: 'unavailable', label: 'No disponible' }
              ]}
              required
            />

            <div className="md:col-span-2">
              <Textarea
                label="Descripción"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe las características de la propiedad..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {editingProperty ? 'Guardar Cambios' : 'Crear Propiedad'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
