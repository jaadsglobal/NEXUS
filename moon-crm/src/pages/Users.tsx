import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Users as UsersIcon, Shield, Mail, UserPlus, Edit2, Trash2, Key } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'

interface User {
  id: string
  tenant_id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  phone: string | null
  status: string
  created_at: string
}

interface UserRole {
  user_id: string
  role_id: string
  tenant_id: string
}

interface Role {
  id: string
  name: string
  display_name: string
  description: string | null
}

export function Users() {
  const [users, setUsers] = useState<User[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [userRoles, setUserRoles] = useState<UserRole[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    phone: '',
    role_id: '',
    status: 'active'
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)

      // Load users
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (usersError) throw usersError
      setUsers(usersData || [])

      // Load roles
      const { data: rolesData, error: rolesError } = await supabase
        .from('roles')
        .select('*')
        .order('display_name')
      
      if (rolesError) throw rolesError
      setRoles(rolesData || [])

      // Load user_roles
      const { data: userRolesData, error: userRolesError } = await supabase
        .from('user_roles')
        .select('*')
      
      if (userRolesError) throw userRolesError
      setUserRoles(userRolesData || [])

    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getUserRole = (userId: string) => {
    const userRole = userRoles.find(ur => ur.user_id === userId)
    if (!userRole) return null
    return roles.find(r => r.id === userRole.role_id)
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.email.trim()) newErrors.email = 'El email es requerido'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email inválido'
    }
    if (!formData.full_name.trim()) newErrors.full_name = 'El nombre es requerido'
    if (!editingUser && !formData.role_id) newErrors.role_id = 'Selecciona un rol'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      if (editingUser) {
        // Update user
        const { error } = await supabase
          .from('users')
          .update({
            full_name: formData.full_name,
            phone: formData.phone,
            status: formData.status
          })
          .eq('id', editingUser.id)

        if (error) throw error
        
        // Update role if changed
        if (formData.role_id) {
          const currentUserRole = userRoles.find(ur => ur.user_id === editingUser.id)
          if (currentUserRole && currentUserRole.role_id !== formData.role_id) {
            await supabase
              .from('user_roles')
              .update({ role_id: formData.role_id })
              .eq('user_id', editingUser.id)
          }
        }
      } else {
        // Note: In a real app, you'd create the user via Supabase Auth
        // For now, we'll show an informative message
        alert('La creación de usuarios debe hacerse a través del sistema de autenticación de Supabase. Este es un demo.')
      }

      await loadData()
      handleCloseModal()
    } catch (error: any) {
      console.error('Error saving user:', error)
      alert('Error al guardar el usuario: ' + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este usuario?')) return

    try {
      // First delete user_roles
      await supabase.from('user_roles').delete().eq('user_id', id)
      
      // Then delete user
      const { error } = await supabase.from('users').delete().eq('id', id)
      if (error) throw error
      
      await loadData()
    } catch (error: any) {
      console.error('Error deleting user:', error)
      alert('Error al eliminar: ' + error.message)
    }
  }

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user)
      const userRole = getUserRole(user.id)
      setFormData({
        email: user.email,
        full_name: user.full_name || '',
        phone: user.phone || '',
        role_id: userRole?.id || '',
        status: user.status
      })
    } else {
      setEditingUser(null)
      setFormData({
        email: '',
        full_name: '',
        phone: '',
        role_id: '',
        status: 'active'
      })
    }
    setErrors({})
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingUser(null)
    setErrors({})
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      active: 'bg-success/10 text-success border-success/20',
      inactive: 'bg-neutral-100 text-neutral-600 border-neutral-200',
      suspended: 'bg-warning/10 text-warning border-warning/20',
      pending: 'bg-info/10 text-info border-info/20'
    }
    return colors[status] || colors.pending
  }

  const getRoleColor = (roleName: string) => {
    const colors: Record<string, string> = {
      super_admin: 'bg-error/10 text-error border-error/20',
      admin: 'bg-primary-100 text-primary-600 border-primary-200',
      agent: 'bg-secondary-100 text-secondary-600 border-secondary-200',
      owner: 'bg-purple-100 text-purple-600 border-purple-200',
      tenant: 'bg-neutral-100 text-neutral-600 border-neutral-200'
    }
    return colors[roleName] || colors.tenant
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
          <h1 className="text-2xl font-bold text-neutral-900">Usuarios</h1>
          <p className="text-neutral-600 mt-1">Gestiona usuarios y permisos del sistema</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <UserPlus className="w-5 h-5" />
          Nuevo Usuario
        </Button>
      </div>

      {/* Users Table */}
      {users.length === 0 ? (
        <div className="glass-medium p-12 rounded-2xl shadow-glass-md border border-white/30 text-center">
          <UsersIcon className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">
            No hay usuarios
          </h3>
          <p className="text-neutral-600 mb-4">
            Comienza agregando tu primer usuario al sistema
          </p>
          <Button onClick={() => handleOpenModal()}>
            <UserPlus className="w-5 h-5" />
            Crear Primer Usuario
          </Button>
        </div>
      ) : (
        <div className="glass-medium rounded-2xl shadow-glass-md border border-white/30 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/50 border-b border-white/30">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                    Usuario
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                    Contacto
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                    Rol
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                    Fecha de Registro
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/20">
                {users.map((user) => {
                  const role = getUserRole(user.id)
                  return (
                    <tr key={user.id} className="hover:bg-white/30 transition-colors duration-200">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-semibold">
                            {user.full_name ? user.full_name[0].toUpperCase() : user.email[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-neutral-900">
                              {user.full_name || 'Sin nombre'}
                            </p>
                            <p className="text-sm text-neutral-600">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm text-neutral-700">
                            <Mail className="w-4 h-4" />
                            <span>{user.email}</span>
                          </div>
                          {user.phone && (
                            <div className="flex items-center gap-2 text-sm text-neutral-700">
                              <Key className="w-4 h-4" />
                              <span>{user.phone}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {role ? (
                          <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full border ${getRoleColor(role.name)}`}>
                            {role.display_name}
                          </span>
                        ) : (
                          <span className="text-sm text-neutral-400">Sin rol</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(user.status)}`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-neutral-600">
                        {new Date(user.created_at).toLocaleDateString('es-ES')}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleOpenModal(user)}
                            className="p-2 hover:glass-light rounded-lg transition-all duration-300"
                          >
                            <Edit2 className="w-4 h-4 text-primary-600" />
                          </button>
                          <button
                            onClick={() => handleDelete(user.id)}
                            className="p-2 hover:glass-light rounded-lg transition-all duration-300"
                          >
                            <Trash2 className="w-4 h-4 text-error" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Roles Info Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {roles.map((role) => (
          <div key={role.id} className={`glass-medium p-4 rounded-xl border ${getRoleColor(role.name)}`}>
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5" />
              <h3 className="font-semibold">{role.display_name}</h3>
            </div>
            {role.description && (
              <p className="text-xs opacity-80">{role.description}</p>
            )}
            <p className="text-sm font-bold mt-2">
              {users.filter(u => getUserRole(u.id)?.id === role.id).length} usuarios
            </p>
          </div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={errors.email}
            required
            disabled={!!editingUser}
          />

          <Input
            label="Nombre completo"
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            error={errors.full_name}
            required
          />

          <Input
            label="Teléfono"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />

          <Select
            label="Rol"
            value={formData.role_id}
            onChange={(e) => setFormData({ ...formData, role_id: e.target.value })}
            options={[
              { value: '', label: 'Selecciona un rol' },
              ...roles.map(r => ({ value: r.id, label: r.display_name }))
            ]}
            error={errors.role_id}
            required
          />

          <Select
            label="Estado"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            options={[
              { value: 'active', label: 'Activo' },
              { value: 'inactive', label: 'Inactivo' },
              { value: 'suspended', label: 'Suspendido' },
              { value: 'pending', label: 'Pendiente' }
            ]}
            required
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {editingUser ? 'Guardar Cambios' : 'Crear Usuario'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
