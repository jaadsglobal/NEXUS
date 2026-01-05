import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  BookOpen, Plus, Search, Filter, MoreVertical, Users, Clock, Star, 
  Play, Edit2, Trash2, Eye, DollarSign, TrendingUp, Award, X,
  Video, FileText, HelpCircle, ClipboardCheck, ChevronRight, GripVertical
} from 'lucide-react'
import { courseService, Course, CourseModule, Lesson } from '../lib/demoData'
import { useTenant } from '../contexts/TenantContext'

type ViewMode = 'grid' | 'list'
type ModalMode = 'create' | 'edit' | 'view' | 'modules' | null

export function Courses() {
  const { terminology } = useTenant()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [modalMode, setModalMode] = useState<ModalMode>(null)
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [stats, setStats] = useState(courseService.getStats())
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    instructor: '',
    category: 'Programación',
    level: 'beginner' as Course['level'],
    duration_hours: 10,
    price: 99,
    currency: 'USD',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400',
    status: 'draft' as Course['status'],
    modules: [] as CourseModule[],
  })

  useEffect(() => {
    loadCourses()
  }, [filterStatus, filterCategory])

  const loadCourses = () => {
    setLoading(true)
    let allCourses = courseService.getAll()
    
    if (filterStatus !== 'all') {
      allCourses = allCourses.filter(c => c.status === filterStatus)
    }
    if (filterCategory !== 'all') {
      allCourses = allCourses.filter(c => c.category === filterCategory)
    }
    
    setCourses(allCourses)
    setStats(courseService.getStats())
    setLoading(false)
  }

  const filteredCourses = courses.filter(course =>
    course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.instructor.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const categories = [...new Set(courseService.getAll().map(c => c.category))]

  const openCreateModal = () => {
    setFormData({
      name: '',
      description: '',
      instructor: '',
      category: 'Programación',
      level: 'beginner',
      duration_hours: 10,
      price: 99,
      currency: 'USD',
      thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400',
      status: 'draft',
      modules: [],
    })
    setSelectedCourse(null)
    setModalMode('create')
  }

  const openEditModal = (course: Course) => {
    setFormData({
      name: course.name,
      description: course.description,
      instructor: course.instructor,
      category: course.category,
      level: course.level,
      duration_hours: course.duration_hours,
      price: course.price,
      currency: course.currency,
      thumbnail: course.thumbnail,
      status: course.status,
      modules: course.modules,
    })
    setSelectedCourse(course)
    setModalMode('edit')
  }

  const openModulesModal = (course: Course) => {
    setSelectedCourse(course)
    setFormData(prev => ({ ...prev, modules: course.modules }))
    setModalMode('modules')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (modalMode === 'create') {
      courseService.create(formData)
    } else if (modalMode === 'edit' && selectedCourse) {
      courseService.update(selectedCourse.id, formData)
    }
    
    setModalMode(null)
    loadCourses()
  }

  const handleDelete = (id: string) => {
    if (confirm('¿Estás seguro de eliminar este curso?')) {
      courseService.delete(id)
      loadCourses()
    }
  }

  const handleAddModule = () => {
    const newModule: CourseModule = {
      id: `mod-${Date.now()}`,
      title: `Módulo ${formData.modules.length + 1}`,
      description: '',
      order: formData.modules.length + 1,
      lessons: [],
    }
    setFormData(prev => ({ ...prev, modules: [...prev.modules, newModule] }))
  }

  const handleAddLesson = (moduleId: string) => {
    const moduleIndex = formData.modules.findIndex(m => m.id === moduleId)
    if (moduleIndex === -1) return
    
    const newLesson: Lesson = {
      id: `les-${Date.now()}`,
      title: `Lección ${formData.modules[moduleIndex].lessons.length + 1}`,
      type: 'video',
      duration_minutes: 15,
      is_free: false,
    }
    
    const updatedModules = [...formData.modules]
    updatedModules[moduleIndex].lessons.push(newLesson)
    setFormData(prev => ({ ...prev, modules: updatedModules }))
  }

  const handleSaveModules = () => {
    if (selectedCourse) {
      courseService.update(selectedCourse.id, { modules: formData.modules })
      loadCourses()
    }
    setModalMode(null)
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-green-100 text-green-700'
      case 'intermediate': return 'bg-yellow-100 text-yellow-700'
      case 'advanced': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getLevelText = (level: string) => {
    switch (level) {
      case 'beginner': return 'Principiante'
      case 'intermediate': return 'Intermedio'
      case 'advanced': return 'Avanzado'
      default: return level
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-700'
      case 'draft': return 'bg-gray-100 text-gray-700'
      case 'archived': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'published': return 'Publicado'
      case 'draft': return 'Borrador'
      case 'archived': return 'Archivado'
      default: return status
    }
  }

  const getLessonIcon = (type: string) => {
    switch (type) {
      case 'video': return <Video className="w-4 h-4" />
      case 'document': return <FileText className="w-4 h-4" />
      case 'quiz': return <HelpCircle className="w-4 h-4" />
      case 'assignment': return <ClipboardCheck className="w-4 h-4" />
      default: return <FileText className="w-4 h-4" />
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total {terminology.properties}</p>
              <p className="text-3xl font-bold">{stats.totalCourses}</p>
            </div>
            <BookOpen className="w-10 h-10 opacity-80" />
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Total {terminology.leads}</p>
              <p className="text-3xl font-bold">{stats.totalStudents}</p>
            </div>
            <Users className="w-10 h-10 opacity-80" />
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Inscripciones</p>
              <p className="text-3xl font-bold">{stats.totalEnrollments.toLocaleString()}</p>
            </div>
            <TrendingUp className="w-10 h-10 opacity-80" />
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-amber-500 to-amber-600 p-6 rounded-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100 text-sm">Ingresos</p>
              <p className="text-3xl font-bold">${(stats.totalRevenue / 1000).toFixed(0)}k</p>
            </div>
            <DollarSign className="w-10 h-10 opacity-80" />
          </div>
        </motion.div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-1 gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder={`Buscar ${terminology.properties.toLowerCase()}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos los estados</option>
              <option value="published">Publicados</option>
              <option value="draft">Borradores</option>
              <option value="archived">Archivados</option>
            </select>
            
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas las categorías</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-lg shadow-blue-500/25"
          >
            <Plus className="w-5 h-5" />
            Nuevo {terminology.property}
          </button>
        </div>
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No hay {terminology.properties.toLowerCase()}</h3>
          <p className="text-gray-500 mb-6">Crea tu primer {terminology.property.toLowerCase()} para comenzar</p>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-5 h-5" />
            Crear {terminology.property}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredCourses.map((course, index) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all group"
              >
                {/* Thumbnail */}
                <div className="relative h-44 overflow-hidden">
                  <img 
                    src={course.thumbnail} 
                    alt={course.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(course.status)}`}>
                      {getStatusText(course.status)}
                    </span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getLevelColor(course.level)}`}>
                      {getLevelText(course.level)}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <button 
                      onClick={() => openModulesModal(course)}
                      className="p-2 bg-white/90 backdrop-blur rounded-lg hover:bg-white transition-colors"
                    >
                      <MoreVertical className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                  {course.modules.length > 0 && (
                    <div className="absolute bottom-3 left-3 px-3 py-1.5 bg-black/70 backdrop-blur rounded-lg text-white text-sm flex items-center gap-2">
                      <Play className="w-4 h-4" />
                      {course.modules.reduce((sum, m) => sum + m.lessons.length, 0)} lecciones
                    </div>
                  )}
                </div>
                
                {/* Content */}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-sm text-blue-600 font-medium">{course.category}</span>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      <span className="text-sm font-medium">{course.rating}</span>
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-2">{course.name}</h3>
                  <p className="text-sm text-gray-500 mb-3">Por {course.instructor}</p>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {course.duration_hours}h
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {course.enrollment_count.toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <span className="text-2xl font-bold text-gray-900">
                      ${course.price}
                      <span className="text-sm font-normal text-gray-500"> {course.currency}</span>
                    </span>
                    
                    <div className="flex gap-2">
                      <button 
                        onClick={() => openModulesModal(course)}
                        className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Gestionar módulos"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => openEditModal(course)}
                        className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(course.id)}
                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {(modalMode === 'create' || modalMode === 'edit') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setModalMode(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="text-xl font-bold text-gray-900">
                  {modalMode === 'create' ? `Nuevo ${terminology.property}` : `Editar ${terminology.property}`}
                </h2>
                <button onClick={() => setModalMode(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Nombre del curso</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
                      placeholder="Ej: Desarrollo Web Full Stack"
                      required
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Descripción</label>
                    <textarea
                      value={formData.description}
                      onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
                      rows={3}
                      placeholder="Describe el contenido del curso..."
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Instructor</label>
                    <input
                      type="text"
                      value={formData.instructor}
                      onChange={e => setFormData(prev => ({ ...prev, instructor: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
                      placeholder="Nombre del instructor"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Categoría</label>
                    <input
                      type="text"
                      value={formData.category}
                      onChange={e => setFormData(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
                      placeholder="Ej: Programación"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Nivel</label>
                    <select
                      value={formData.level}
                      onChange={e => setFormData(prev => ({ ...prev, level: e.target.value as Course['level'] }))}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="beginner">Principiante</option>
                      <option value="intermediate">Intermedio</option>
                      <option value="advanced">Avanzado</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Duración (horas)</label>
                    <input
                      type="number"
                      value={formData.duration_hours}
                      onChange={e => setFormData(prev => ({ ...prev, duration_hours: parseInt(e.target.value) || 0 }))}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
                      min="1"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Precio</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={formData.price}
                        onChange={e => setFormData(prev => ({ ...prev, price: parseInt(e.target.value) || 0 }))}
                        className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
                        min="0"
                        required
                      />
                      <select
                        value={formData.currency}
                        onChange={e => setFormData(prev => ({ ...prev, currency: e.target.value }))}
                        className="w-24 px-3 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="MXN">MXN</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Estado</label>
                    <select
                      value={formData.status}
                      onChange={e => setFormData(prev => ({ ...prev, status: e.target.value as Course['status'] }))}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="draft">Borrador</option>
                      <option value="published">Publicado</option>
                      <option value="archived">Archivado</option>
                    </select>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">URL de imagen</label>
                    <input
                      type="url"
                      value={formData.thumbnail}
                      onChange={e => setFormData(prev => ({ ...prev, thumbnail: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
                      placeholder="https://..."
                    />
                    {formData.thumbnail && (
                      <img src={formData.thumbnail} alt="Preview" className="mt-2 h-32 w-full object-cover rounded-lg" />
                    )}
                  </div>
                </div>
                
                <div className="flex gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setModalMode(null)}
                    className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    {modalMode === 'create' ? 'Crear Curso' : 'Guardar Cambios'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modules Modal */}
      <AnimatePresence>
        {modalMode === 'modules' && selectedCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setModalMode(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Gestionar Módulos</h2>
                  <p className="text-sm text-gray-500">{selectedCourse.name}</p>
                </div>
                <button onClick={() => setModalMode(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                {formData.modules.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-xl">
                    <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 mb-4">Este curso no tiene módulos aún</p>
                    <button
                      onClick={handleAddModule}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      <Plus className="w-4 h-4" />
                      Agregar Módulo
                    </button>
                  </div>
                ) : (
                  <>
                    {formData.modules.map((module, mIndex) => (
                      <div key={module.id} className="border border-gray-200 rounded-xl overflow-hidden">
                        <div className="bg-gray-50 p-4 flex items-center gap-3">
                          <GripVertical className="w-5 h-5 text-gray-400" />
                          <div className="flex-1">
                            <input
                              type="text"
                              value={module.title}
                              onChange={(e) => {
                                const updated = [...formData.modules]
                                updated[mIndex].title = e.target.value
                                setFormData(prev => ({ ...prev, modules: updated }))
                              }}
                              className="font-semibold text-gray-900 bg-transparent border-none focus:outline-none focus:ring-0 w-full"
                            />
                            <p className="text-sm text-gray-500">{module.lessons.length} lecciones</p>
                          </div>
                          <button
                            onClick={() => handleAddLesson(module.id)}
                            className="px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                          >
                            + Lección
                          </button>
                          <button
                            onClick={() => {
                              const updated = formData.modules.filter(m => m.id !== module.id)
                              setFormData(prev => ({ ...prev, modules: updated }))
                            }}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        
                        {module.lessons.length > 0 && (
                          <div className="divide-y divide-gray-100">
                            {module.lessons.map((lesson, lIndex) => (
                              <div key={lesson.id} className="p-4 flex items-center gap-3 hover:bg-gray-50">
                                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                                  {getLessonIcon(lesson.type)}
                                </div>
                                <div className="flex-1">
                                  <input
                                    type="text"
                                    value={lesson.title}
                                    onChange={(e) => {
                                      const updated = [...formData.modules]
                                      updated[mIndex].lessons[lIndex].title = e.target.value
                                      setFormData(prev => ({ ...prev, modules: updated }))
                                    }}
                                    className="text-gray-900 bg-transparent border-none focus:outline-none focus:ring-0 w-full"
                                  />
                                </div>
                                <select
                                  value={lesson.type}
                                  onChange={(e) => {
                                    const updated = [...formData.modules]
                                    updated[mIndex].lessons[lIndex].type = e.target.value as Lesson['type']
                                    setFormData(prev => ({ ...prev, modules: updated }))
                                  }}
                                  className="text-sm px-2 py-1 border border-gray-200 rounded-lg"
                                >
                                  <option value="video">Video</option>
                                  <option value="document">Documento</option>
                                  <option value="quiz">Quiz</option>
                                  <option value="assignment">Tarea</option>
                                </select>
                                <input
                                  type="number"
                                  value={lesson.duration_minutes}
                                  onChange={(e) => {
                                    const updated = [...formData.modules]
                                    updated[mIndex].lessons[lIndex].duration_minutes = parseInt(e.target.value) || 0
                                    setFormData(prev => ({ ...prev, modules: updated }))
                                  }}
                                  className="w-16 text-sm px-2 py-1 border border-gray-200 rounded-lg"
                                  min="1"
                                />
                                <span className="text-sm text-gray-500">min</span>
                                <label className="flex items-center gap-1.5 text-sm">
                                  <input
                                    type="checkbox"
                                    checked={lesson.is_free}
                                    onChange={(e) => {
                                      const updated = [...formData.modules]
                                      updated[mIndex].lessons[lIndex].is_free = e.target.checked
                                      setFormData(prev => ({ ...prev, modules: updated }))
                                    }}
                                    className="rounded"
                                  />
                                  Gratis
                                </label>
                                <button
                                  onClick={() => {
                                    const updated = [...formData.modules]
                                    updated[mIndex].lessons = updated[mIndex].lessons.filter(l => l.id !== lesson.id)
                                    setFormData(prev => ({ ...prev, modules: updated }))
                                  }}
                                  className="p-1 text-red-500 hover:bg-red-50 rounded"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                    
                    <button
                      onClick={handleAddModule}
                      className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-500 hover:border-blue-500 hover:text-blue-500 transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus className="w-5 h-5" />
                      Agregar Módulo
                    </button>
                  </>
                )}
              </div>
              
              <div className="p-6 border-t border-gray-100 flex gap-3 sticky bottom-0 bg-white">
                <button
                  onClick={() => setModalMode(null)}
                  className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveModules}
                  className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Guardar Cambios
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
