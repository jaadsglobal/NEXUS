// Sistema de datos demo con localStorage para funcionamiento offline
// Perfecto para demos y concursos sin depender de backend

export interface Course {
  id: string
  name: string
  description: string
  instructor: string
  category: string
  level: 'beginner' | 'intermediate' | 'advanced'
  duration_hours: number
  price: number
  currency: string
  thumbnail: string
  status: 'draft' | 'published' | 'archived'
  enrollment_count: number
  rating: number
  modules: CourseModule[]
  created_at: string
  updated_at: string
}

export interface CourseModule {
  id: string
  title: string
  description: string
  order: number
  lessons: Lesson[]
}

export interface Lesson {
  id: string
  title: string
  type: 'video' | 'document' | 'quiz' | 'assignment'
  duration_minutes: number
  content_url?: string
  is_free: boolean
}

export interface Student {
  id: string
  name: string
  email: string
  avatar: string
  enrolled_courses: string[]
  completed_courses: string[]
  points: number
  level: number
  badges: Badge[]
  streak_days: number
  last_activity: string
  created_at: string
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  earned_at: string
}

export interface Certificate {
  id: string
  student_id: string
  course_id: string
  student_name: string
  course_name: string
  issued_at: string
  certificate_url: string
  verification_code: string
}

export interface Material {
  id: string
  course_id: string
  name: string
  type: 'pdf' | 'video' | 'audio' | 'image' | 'link' | 'document'
  size_mb: number
  download_count: number
  url: string
  created_at: string
}

// Storage keys
const KEYS = {
  COURSES: 'nexus_courses',
  STUDENTS: 'nexus_students',
  CERTIFICATES: 'nexus_certificates',
  MATERIALS: 'nexus_materials',
  ENROLLMENTS: 'nexus_enrollments',
}

// Helper functions
const load = <T>(key: string, defaultValue: T): T => {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : defaultValue
  } catch {
    return defaultValue
  }
}

const save = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (e) {
    console.warn('Error saving to localStorage:', e)
  }
}

// Generar datos demo iniciales
const generateDemoCourses = (): Course[] => [
  {
    id: 'course-1',
    name: 'Desarrollo Web Full Stack',
    description: 'Aprende a crear aplicaciones web completas desde cero con React, Node.js y bases de datos.',
    instructor: 'María García',
    category: 'Programación',
    level: 'intermediate',
    duration_hours: 40,
    price: 299,
    currency: 'USD',
    thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400',
    status: 'published',
    enrollment_count: 1247,
    rating: 4.8,
    modules: [
      {
        id: 'mod-1',
        title: 'Introducción a HTML y CSS',
        description: 'Fundamentos del desarrollo web',
        order: 1,
        lessons: [
          { id: 'les-1', title: 'Estructura HTML', type: 'video', duration_minutes: 15, is_free: true },
          { id: 'les-2', title: 'Estilos CSS', type: 'video', duration_minutes: 20, is_free: false },
          { id: 'les-3', title: 'Quiz: HTML Básico', type: 'quiz', duration_minutes: 10, is_free: false },
        ]
      },
      {
        id: 'mod-2',
        title: 'JavaScript Moderno',
        description: 'ES6+ y programación funcional',
        order: 2,
        lessons: [
          { id: 'les-4', title: 'Variables y Tipos', type: 'video', duration_minutes: 25, is_free: false },
          { id: 'les-5', title: 'Funciones Arrow', type: 'video', duration_minutes: 18, is_free: false },
          { id: 'les-6', title: 'Proyecto: Todo App', type: 'assignment', duration_minutes: 60, is_free: false },
        ]
      },
    ],
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-12-01T14:30:00Z',
  },
  {
    id: 'course-2',
    name: 'Marketing Digital Avanzado',
    description: 'Domina las estrategias de marketing digital, SEO, SEM y redes sociales para hacer crecer tu negocio.',
    instructor: 'Carlos López',
    category: 'Marketing',
    level: 'advanced',
    duration_hours: 25,
    price: 199,
    currency: 'USD',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400',
    status: 'published',
    enrollment_count: 892,
    rating: 4.6,
    modules: [
      {
        id: 'mod-3',
        title: 'Fundamentos de Marketing Digital',
        description: 'Conceptos básicos y estrategia',
        order: 1,
        lessons: [
          { id: 'les-7', title: 'Ecosistema Digital', type: 'video', duration_minutes: 20, is_free: true },
          { id: 'les-8', title: 'Buyer Persona', type: 'document', duration_minutes: 15, is_free: false },
        ]
      },
    ],
    created_at: '2024-03-20T09:00:00Z',
    updated_at: '2024-11-15T11:00:00Z',
  },
  {
    id: 'course-3',
    name: 'Diseño UX/UI Profesional',
    description: 'Aprende a diseñar experiencias de usuario excepcionales con Figma y principios de diseño.',
    instructor: 'Ana Martínez',
    category: 'Diseño',
    level: 'beginner',
    duration_hours: 30,
    price: 249,
    currency: 'USD',
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400',
    status: 'published',
    enrollment_count: 654,
    rating: 4.9,
    modules: [],
    created_at: '2024-05-10T08:00:00Z',
    updated_at: '2024-12-05T16:45:00Z',
  },
  {
    id: 'course-4',
    name: 'Inteligencia Artificial con Python',
    description: 'Machine Learning, Deep Learning y procesamiento de lenguaje natural con Python.',
    instructor: 'Dr. Roberto Sánchez',
    category: 'Programación',
    level: 'advanced',
    duration_hours: 60,
    price: 399,
    currency: 'USD',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400',
    status: 'published',
    enrollment_count: 2103,
    rating: 4.7,
    modules: [],
    created_at: '2024-02-01T10:00:00Z',
    updated_at: '2024-12-10T09:00:00Z',
  },
]

const generateDemoStudents = (): Student[] => [
  {
    id: 'student-1',
    name: 'Juan Pérez',
    email: 'juan@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Juan',
    enrolled_courses: ['course-1', 'course-4'],
    completed_courses: ['course-2'],
    points: 2450,
    level: 8,
    badges: [
      { id: 'badge-1', name: 'Primera Lección', description: 'Completaste tu primera lección', icon: '🎯', earned_at: '2024-01-20T10:00:00Z' },
      { id: 'badge-2', name: 'Racha de 7 días', description: 'Estudiaste 7 días seguidos', icon: '🔥', earned_at: '2024-02-15T10:00:00Z' },
      { id: 'badge-3', name: 'Primer Certificado', description: 'Obtuviste tu primer certificado', icon: '🏆', earned_at: '2024-03-01T10:00:00Z' },
    ],
    streak_days: 12,
    last_activity: '2024-12-15T14:30:00Z',
    created_at: '2024-01-10T10:00:00Z',
  },
  {
    id: 'student-2',
    name: 'María González',
    email: 'maria@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maria',
    enrolled_courses: ['course-1', 'course-2', 'course-3'],
    completed_courses: ['course-1'],
    points: 3200,
    level: 10,
    badges: [
      { id: 'badge-4', name: 'Estudiante Estrella', description: 'Top 10% de la plataforma', icon: '⭐', earned_at: '2024-06-01T10:00:00Z' },
    ],
    streak_days: 45,
    last_activity: '2024-12-15T16:00:00Z',
    created_at: '2024-02-05T10:00:00Z',
  },
  {
    id: 'student-3',
    name: 'Carlos Rodríguez',
    email: 'carlos@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carlos',
    enrolled_courses: ['course-4'],
    completed_courses: [],
    points: 850,
    level: 3,
    badges: [],
    streak_days: 3,
    last_activity: '2024-12-14T11:00:00Z',
    created_at: '2024-11-01T10:00:00Z',
  },
]

const generateDemoCertificates = (): Certificate[] => [
  {
    id: 'cert-1',
    student_id: 'student-1',
    course_id: 'course-2',
    student_name: 'Juan Pérez',
    course_name: 'Marketing Digital Avanzado',
    issued_at: '2024-03-01T10:00:00Z',
    certificate_url: '#',
    verification_code: 'NXS-2024-MKT-001',
  },
  {
    id: 'cert-2',
    student_id: 'student-2',
    course_id: 'course-1',
    student_name: 'María González',
    course_name: 'Desarrollo Web Full Stack',
    issued_at: '2024-08-15T10:00:00Z',
    certificate_url: '#',
    verification_code: 'NXS-2024-DEV-042',
  },
]

const generateDemoMaterials = (): Material[] => [
  {
    id: 'mat-1',
    course_id: 'course-1',
    name: 'Guía de HTML5 Completa.pdf',
    type: 'pdf',
    size_mb: 2.5,
    download_count: 342,
    url: '#',
    created_at: '2024-01-15T10:00:00Z',
  },
  {
    id: 'mat-2',
    course_id: 'course-1',
    name: 'Cheat Sheet CSS Flexbox.pdf',
    type: 'pdf',
    size_mb: 0.8,
    download_count: 567,
    url: '#',
    created_at: '2024-01-20T10:00:00Z',
  },
  {
    id: 'mat-3',
    course_id: 'course-1',
    name: 'Video: Configuración del entorno',
    type: 'video',
    size_mb: 150,
    download_count: 234,
    url: '#',
    created_at: '2024-02-01T10:00:00Z',
  },
  {
    id: 'mat-4',
    course_id: 'course-2',
    name: 'Plantillas de Email Marketing.zip',
    type: 'document',
    size_mb: 5.2,
    download_count: 189,
    url: '#',
    created_at: '2024-03-25T10:00:00Z',
  },
]

// Inicializar datos demo si no existen
export const initializeDemoData = () => {
  if (!localStorage.getItem(KEYS.COURSES)) {
    save(KEYS.COURSES, generateDemoCourses())
  }
  if (!localStorage.getItem(KEYS.STUDENTS)) {
    save(KEYS.STUDENTS, generateDemoStudents())
  }
  if (!localStorage.getItem(KEYS.CERTIFICATES)) {
    save(KEYS.CERTIFICATES, generateDemoCertificates())
  }
  if (!localStorage.getItem(KEYS.MATERIALS)) {
    save(KEYS.MATERIALS, generateDemoMaterials())
  }
}

// CRUD Operations para Cursos
export const courseService = {
  getAll: (): Course[] => {
    initializeDemoData()
    return load(KEYS.COURSES, [])
  },
  
  getById: (id: string): Course | undefined => {
    const courses = courseService.getAll()
    return courses.find(c => c.id === id)
  },
  
  create: (course: Omit<Course, 'id' | 'created_at' | 'updated_at' | 'enrollment_count' | 'rating'>): Course => {
    const courses = courseService.getAll()
    const newCourse: Course = {
      ...course,
      id: `course-${Date.now()}`,
      enrollment_count: 0,
      rating: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    courses.push(newCourse)
    save(KEYS.COURSES, courses)
    return newCourse
  },
  
  update: (id: string, data: Partial<Course>): Course | null => {
    const courses = courseService.getAll()
    const index = courses.findIndex(c => c.id === id)
    if (index === -1) return null
    courses[index] = { ...courses[index], ...data, updated_at: new Date().toISOString() }
    save(KEYS.COURSES, courses)
    return courses[index]
  },
  
  delete: (id: string): boolean => {
    const courses = courseService.getAll()
    const filtered = courses.filter(c => c.id !== id)
    if (filtered.length === courses.length) return false
    save(KEYS.COURSES, filtered)
    return true
  },
  
  getStats: () => {
    const courses = courseService.getAll()
    const students = studentService.getAll()
    return {
      totalCourses: courses.length,
      publishedCourses: courses.filter(c => c.status === 'published').length,
      totalEnrollments: courses.reduce((sum, c) => sum + c.enrollment_count, 0),
      totalStudents: students.length,
      averageRating: courses.length > 0 
        ? (courses.reduce((sum, c) => sum + c.rating, 0) / courses.length).toFixed(1)
        : '0.0',
      totalRevenue: courses.reduce((sum, c) => sum + (c.price * c.enrollment_count * 0.7), 0), // 70% es para el instructor
    }
  }
}

// CRUD Operations para Estudiantes
export const studentService = {
  getAll: (): Student[] => {
    initializeDemoData()
    return load(KEYS.STUDENTS, [])
  },
  
  getById: (id: string): Student | undefined => {
    const students = studentService.getAll()
    return students.find(s => s.id === id)
  },
  
  create: (student: Omit<Student, 'id' | 'created_at' | 'points' | 'level' | 'badges' | 'streak_days'>): Student => {
    const students = studentService.getAll()
    const newStudent: Student = {
      ...student,
      id: `student-${Date.now()}`,
      points: 0,
      level: 1,
      badges: [],
      streak_days: 0,
      created_at: new Date().toISOString(),
    }
    students.push(newStudent)
    save(KEYS.STUDENTS, students)
    return newStudent
  },
  
  addPoints: (id: string, points: number): Student | null => {
    const students = studentService.getAll()
    const index = students.findIndex(s => s.id === id)
    if (index === -1) return null
    
    students[index].points += points
    // Level up cada 500 puntos
    students[index].level = Math.floor(students[index].points / 500) + 1
    save(KEYS.STUDENTS, students)
    return students[index]
  },
  
  addBadge: (id: string, badge: Omit<Badge, 'id' | 'earned_at'>): Student | null => {
    const students = studentService.getAll()
    const index = students.findIndex(s => s.id === id)
    if (index === -1) return null
    
    students[index].badges.push({
      ...badge,
      id: `badge-${Date.now()}`,
      earned_at: new Date().toISOString(),
    })
    save(KEYS.STUDENTS, students)
    return students[index]
  },

  enrollInCourse: (studentId: string, courseId: string): boolean => {
    const students = studentService.getAll()
    const courses = courseService.getAll()
    
    const studentIndex = students.findIndex(s => s.id === studentId)
    const courseIndex = courses.findIndex(c => c.id === courseId)
    
    if (studentIndex === -1 || courseIndex === -1) return false
    if (students[studentIndex].enrolled_courses.includes(courseId)) return false
    
    students[studentIndex].enrolled_courses.push(courseId)
    courses[courseIndex].enrollment_count++
    
    save(KEYS.STUDENTS, students)
    save(KEYS.COURSES, courses)
    
    // Dar puntos por inscripción
    studentService.addPoints(studentId, 50)
    
    return true
  },
  
  getLeaderboard: (): Student[] => {
    const students = studentService.getAll()
    return [...students].sort((a, b) => b.points - a.points).slice(0, 10)
  }
}

// CRUD Operations para Certificados
export const certificateService = {
  getAll: (): Certificate[] => {
    initializeDemoData()
    return load(KEYS.CERTIFICATES, [])
  },
  
  getByStudent: (studentId: string): Certificate[] => {
    const certs = certificateService.getAll()
    return certs.filter(c => c.student_id === studentId)
  },
  
  issue: (studentId: string, courseId: string): Certificate | null => {
    const student = studentService.getById(studentId)
    const course = courseService.getById(courseId)
    if (!student || !course) return null
    
    const certs = certificateService.getAll()
    const newCert: Certificate = {
      id: `cert-${Date.now()}`,
      student_id: studentId,
      course_id: courseId,
      student_name: student.name,
      course_name: course.name,
      issued_at: new Date().toISOString(),
      certificate_url: '#',
      verification_code: `NXS-${new Date().getFullYear()}-${course.category.slice(0,3).toUpperCase()}-${String(certs.length + 1).padStart(3, '0')}`,
    }
    
    certs.push(newCert)
    save(KEYS.CERTIFICATES, certs)
    
    // Dar puntos por certificado
    studentService.addPoints(studentId, 500)
    
    return newCert
  },
  
  verify: (code: string): Certificate | null => {
    const certs = certificateService.getAll()
    return certs.find(c => c.verification_code === code) || null
  }
}

// CRUD Operations para Materiales
export const materialService = {
  getAll: (): Material[] => {
    initializeDemoData()
    return load(KEYS.MATERIALS, [])
  },
  
  getByCourse: (courseId: string): Material[] => {
    const materials = materialService.getAll()
    return materials.filter(m => m.course_id === courseId)
  },
  
  create: (material: Omit<Material, 'id' | 'created_at' | 'download_count'>): Material => {
    const materials = materialService.getAll()
    const newMaterial: Material = {
      ...material,
      id: `mat-${Date.now()}`,
      download_count: 0,
      created_at: new Date().toISOString(),
    }
    materials.push(newMaterial)
    save(KEYS.MATERIALS, materials)
    return newMaterial
  },
  
  incrementDownload: (id: string): void => {
    const materials = materialService.getAll()
    const index = materials.findIndex(m => m.id === id)
    if (index !== -1) {
      materials[index].download_count++
      save(KEYS.MATERIALS, materials)
    }
  },
  
  delete: (id: string): boolean => {
    const materials = materialService.getAll()
    const filtered = materials.filter(m => m.id !== id)
    if (filtered.length === materials.length) return false
    save(KEYS.MATERIALS, filtered)
    return true
  }
}

// Gamification helpers
export const gamification = {
  BADGES: [
    { name: 'Primera Lección', description: 'Completaste tu primera lección', icon: '🎯', condition: 'first_lesson' },
    { name: 'Racha de 7 días', description: 'Estudiaste 7 días seguidos', icon: '🔥', condition: 'streak_7' },
    { name: 'Racha de 30 días', description: 'Estudiaste 30 días seguidos', icon: '💪', condition: 'streak_30' },
    { name: 'Primer Certificado', description: 'Obtuviste tu primer certificado', icon: '🏆', condition: 'first_cert' },
    { name: 'Estudiante Estrella', description: 'Alcanzaste 1000 puntos', icon: '⭐', condition: 'points_1000' },
    { name: 'Experto', description: 'Completaste 5 cursos', icon: '🎓', condition: 'courses_5' },
    { name: 'Coleccionista', description: 'Obtuviste 10 badges', icon: '🏅', condition: 'badges_10' },
  ],
  
  POINT_VALUES: {
    lesson_complete: 25,
    quiz_pass: 50,
    course_complete: 200,
    certificate_earned: 500,
    daily_login: 10,
    streak_bonus: 5, // por cada día de racha
  },
  
  calculateLevel: (points: number): { level: number; progress: number; nextLevel: number } => {
    const level = Math.floor(points / 500) + 1
    const currentLevelPoints = (level - 1) * 500
    const nextLevelPoints = level * 500
    const progress = ((points - currentLevelPoints) / 500) * 100
    return { level, progress, nextLevel: nextLevelPoints }
  }
}

// Reset all demo data
export const resetDemoData = () => {
  Object.values(KEYS).forEach(key => localStorage.removeItem(key))
  initializeDemoData()
}
