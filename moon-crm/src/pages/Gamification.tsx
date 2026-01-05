import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Trophy, Star, Flame, Target, Medal, Zap, Crown, Award,
  ChevronUp, TrendingUp, Calendar, Users, Gift, Sparkles
} from 'lucide-react'
import { studentService, gamification, Student } from '../lib/demoData'
import { useTenant } from '../contexts/TenantContext'
import { getIndustryConfig } from '../config/industries'

export function Gamification() {
  const { terminology, industry } = useTenant()
  const industryConfig = getIndustryConfig(industry)
  const [students, setStudents] = useState<Student[]>([])
  const [leaderboard, setLeaderboard] = useState<Student[]>([])
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    setLoading(true)
    setStudents(studentService.getAll())
    setLeaderboard(studentService.getLeaderboard())
    setLoading(false)
  }

  const handleAddPoints = (studentId: string, points: number) => {
    studentService.addPoints(studentId, points)
    loadData()
    if (selectedStudent?.id === studentId) {
      setSelectedStudent(studentService.getById(studentId) || null)
    }
  }

  const handleAwardBadge = (studentId: string, badge: { name: string; description: string; icon: string }) => {
    studentService.addBadge(studentId, badge)
    loadData()
    if (selectedStudent?.id === studentId) {
      setSelectedStudent(studentService.getById(studentId) || null)
    }
    alert(`🏆 ¡Badge "${badge.name}" otorgado!`)
  }

  const getLevelInfo = (points: number) => gamification.calculateLevel(points)

  const totalPoints = students.reduce((sum, s) => sum + s.points, 0)
  const totalBadges = students.reduce((sum, s) => sum + s.badges.length, 0)
  const avgStreak = students.length > 0 
    ? Math.round(students.reduce((sum, s) => sum + s.streak_days, 0) / students.length)
    : 0

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4"
          style={{ background: `linear-gradient(135deg, ${industryConfig.color}, ${industryConfig.color}cc)` }}
        >
          <Trophy className="w-10 h-10 text-white" />
        </motion.div>
        <h1 className="text-3xl font-bold text-gray-900">Centro de Gamificación</h1>
        <p className="text-gray-500 mt-2">Motiva a tus {terminology.leads.toLowerCase()} con puntos, badges y recompensas</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Puntos Totales</p>
              <p className="text-3xl font-bold">{totalPoints.toLocaleString()}</p>
            </div>
            <Star className="w-10 h-10 opacity-80" />
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-amber-500 to-amber-600 p-6 rounded-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100 text-sm">Badges Otorgados</p>
              <p className="text-3xl font-bold">{totalBadges}</p>
            </div>
            <Medal className="w-10 h-10 opacity-80" />
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-orange-500 to-red-500 p-6 rounded-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">Racha Promedio</p>
              <p className="text-3xl font-bold">{avgStreak} días</p>
            </div>
            <Flame className="w-10 h-10 opacity-80" />
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">{terminology.leads} Activos</p>
              <p className="text-3xl font-bold">{students.length}</p>
            </div>
            <Users className="w-10 h-10 opacity-80" />
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaderboard */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
        >
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-500" />
              Ranking de Líderes
            </h2>
          </div>
          
          <div className="divide-y divide-gray-50">
            {leaderboard.map((student, index) => {
              const levelInfo = getLevelInfo(student.points)
              return (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 flex items-center gap-4 hover:bg-gray-50 cursor-pointer ${
                    index === 0 ? 'bg-amber-50' : index === 1 ? 'bg-gray-50' : index === 2 ? 'bg-orange-50/50' : ''
                  }`}
                  onClick={() => setSelectedStudent(student)}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                    index === 0 ? 'bg-amber-500 text-white' :
                    index === 1 ? 'bg-gray-400 text-white' :
                    index === 2 ? 'bg-orange-400 text-white' :
                    'bg-gray-200 text-gray-600'
                  }`}>
                    {index + 1}
                  </div>
                  
                  <img 
                    src={student.avatar} 
                    alt={student.name}
                    className="w-10 h-10 rounded-full"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{student.name}</p>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-purple-600 font-medium">Nivel {levelInfo.level}</span>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-500">{student.points.toLocaleString()} pts</span>
                    </div>
                  </div>
                  
                  {student.streak_days > 0 && (
                    <div className="flex items-center gap-1 text-orange-500">
                      <Flame className="w-4 h-4" />
                      <span className="text-sm font-medium">{student.streak_days}</span>
                    </div>
                  )}
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* Available Badges */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
        >
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              Badges Disponibles
            </h2>
            <p className="text-sm text-gray-500 mt-1">Selecciona un {terminology.lead.toLowerCase()} del ranking para otorgar badges</p>
          </div>
          
          <div className="p-5 grid grid-cols-2 md:grid-cols-3 gap-4">
            {gamification.BADGES.map((badge, index) => (
              <motion.div
                key={badge.condition}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedStudent 
                    ? 'border-purple-200 hover:border-purple-400 cursor-pointer hover:shadow-md' 
                    : 'border-gray-100 opacity-60'
                }`}
                onClick={() => {
                  if (selectedStudent) {
                    handleAwardBadge(selectedStudent.id, badge)
                  }
                }}
              >
                <div className="text-4xl mb-2">{badge.icon}</div>
                <h3 className="font-semibold text-gray-900">{badge.name}</h3>
                <p className="text-sm text-gray-500">{badge.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Point Actions & Student Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Point Actions */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
        >
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              Acciones de Puntos
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {selectedStudent 
                ? `Otorgar puntos a ${selectedStudent.name}` 
                : 'Selecciona un estudiante del ranking'}
            </p>
          </div>
          
          <div className="p-5 space-y-3">
            {Object.entries(gamification.POINT_VALUES).map(([action, points]) => {
              const actionLabels: Record<string, string> = {
                lesson_complete: 'Lección completada',
                quiz_pass: 'Quiz aprobado',
                course_complete: 'Curso completado',
                certificate_earned: 'Certificado obtenido',
                daily_login: 'Login diario',
                streak_bonus: 'Bonus por racha',
              }
              
              return (
                <button
                  key={action}
                  disabled={!selectedStudent}
                  onClick={() => selectedStudent && handleAddPoints(selectedStudent.id, points)}
                  className={`w-full p-4 rounded-xl border-2 flex items-center justify-between transition-all ${
                    selectedStudent
                      ? 'border-gray-200 hover:border-green-400 hover:bg-green-50'
                      : 'border-gray-100 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <span className="font-medium text-gray-900">{actionLabels[action]}</span>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-bold">
                    +{points} pts
                  </span>
                </button>
              )
            })}
          </div>
        </motion.div>

        {/* Selected Student Details */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
        >
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-500" />
              Detalle del {terminology.lead}
            </h2>
          </div>
          
          {selectedStudent ? (
            <div className="p-5">
              {/* Student Header */}
              <div className="flex items-center gap-4 mb-6">
                <img 
                  src={selectedStudent.avatar} 
                  alt={selectedStudent.name}
                  className="w-16 h-16 rounded-full border-4 border-purple-100"
                />
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedStudent.name}</h3>
                  <p className="text-gray-500">{selectedStudent.email}</p>
                </div>
              </div>
              
              {/* Level Progress */}
              {(() => {
                const levelInfo = getLevelInfo(selectedStudent.points)
                return (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-purple-600">Nivel {levelInfo.level}</span>
                      <span className="text-sm text-gray-500">{selectedStudent.points} / {levelInfo.nextLevel} pts</span>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${levelInfo.progress}%` }}
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, ${industryConfig.color}, ${industryConfig.color}cc)` }}
                      />
                    </div>
                  </div>
                )
              })()}
              
              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-3 bg-purple-50 rounded-xl">
                  <Star className="w-6 h-6 text-purple-500 mx-auto mb-1" />
                  <p className="text-xl font-bold text-gray-900">{selectedStudent.points}</p>
                  <p className="text-xs text-gray-500">Puntos</p>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-xl">
                  <Flame className="w-6 h-6 text-orange-500 mx-auto mb-1" />
                  <p className="text-xl font-bold text-gray-900">{selectedStudent.streak_days}</p>
                  <p className="text-xs text-gray-500">Días racha</p>
                </div>
                <div className="text-center p-3 bg-amber-50 rounded-xl">
                  <Medal className="w-6 h-6 text-amber-500 mx-auto mb-1" />
                  <p className="text-xl font-bold text-gray-900">{selectedStudent.badges.length}</p>
                  <p className="text-xs text-gray-500">Badges</p>
                </div>
              </div>
              
              {/* Badges */}
              {selectedStudent.badges.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Badges obtenidos</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedStudent.badges.map(badge => (
                      <div 
                        key={badge.id}
                        className="inline-flex items-center gap-2 px-3 py-2 bg-amber-50 rounded-lg"
                        title={badge.description}
                      >
                        <span className="text-xl">{badge.icon}</span>
                        <span className="text-sm font-medium text-amber-800">{badge.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center text-gray-400">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Selecciona un {terminology.lead.toLowerCase()} del ranking para ver sus detalles</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
