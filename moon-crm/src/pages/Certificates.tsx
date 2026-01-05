import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Award, Search, Download, Eye, X, CheckCircle, 
  Calendar, User, BookOpen, Shield, Printer, Share2
} from 'lucide-react'
import { certificateService, studentService, courseService, Certificate, Student, Course } from '../lib/demoData'
import { useTenant } from '../contexts/TenantContext'
import { getIndustryConfig } from '../config/industries'

export function Certificates() {
  const { terminology, industry, tenant } = useTenant()
  const industryConfig = getIndustryConfig(industry)
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null)
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false)
  const [verifyCode, setVerifyCode] = useState('')
  const [verifyResult, setVerifyResult] = useState<Certificate | null | 'not_found'>(null)
  
  const [issueForm, setIssueForm] = useState({
    student_id: '',
    course_id: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    setLoading(true)
    setCertificates(certificateService.getAll())
    setStudents(studentService.getAll())
    setCourses(courseService.getAll())
    setLoading(false)
  }

  const filteredCertificates = certificates.filter(cert =>
    cert.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cert.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cert.verification_code.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleIssueCertificate = () => {
    if (!issueForm.student_id || !issueForm.course_id) return
    
    const cert = certificateService.issue(issueForm.student_id, issueForm.course_id)
    if (cert) {
      setIsIssueModalOpen(false)
      setIssueForm({ student_id: '', course_id: '' })
      loadData()
      alert('🎉 Certificado emitido con éxito!')
    }
  }

  const handleVerify = () => {
    if (!verifyCode) return
    const result = certificateService.verify(verifyCode.toUpperCase())
    setVerifyResult(result || 'not_found')
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Certificados y Diplomas</h1>
          <p className="text-gray-500">Emite y verifica certificados de finalización</p>
        </div>
        
        <button
          onClick={() => setIsIssueModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 text-white rounded-lg font-medium shadow-lg transition-colors"
          style={{ backgroundColor: industryConfig.color }}
        >
          <Award className="w-5 h-5" />
          Emitir Certificado
        </button>
      </div>

      {/* Stats & Verify */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center gap-4">
            <div 
              className="w-14 h-14 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: `${industryConfig.color}20` }}
            >
              <Award className="w-7 h-7" style={{ color: industryConfig.color }} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Certificados Emitidos</p>
              <p className="text-3xl font-bold text-gray-900">{certificates.length}</p>
            </div>
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="md:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-600" />
            Verificar Certificado
          </h3>
          <div className="flex gap-3">
            <input
              type="text"
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)}
              placeholder="Ingresa el código de verificación..."
              className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 uppercase"
            />
            <button
              onClick={handleVerify}
              className="px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Verificar
            </button>
          </div>
          
          {verifyResult && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4"
            >
              {verifyResult === 'not_found' ? (
                <div className="p-4 bg-red-50 rounded-lg text-red-700 flex items-center gap-3">
                  <X className="w-5 h-5" />
                  Certificado no encontrado. Verifica el código.
                </div>
              ) : (
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center gap-3 text-green-700 mb-2">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-semibold">¡Certificado Válido!</span>
                  </div>
                  <p className="text-sm text-green-600">
                    <strong>{verifyResult.student_name}</strong> completó el curso <strong>{verifyResult.course_name}</strong> el {formatDate(verifyResult.issued_at)}
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, curso o código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Certificates List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredCertificates.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No hay certificados</h3>
          <p className="text-gray-500 mb-6">Emite el primer certificado cuando un estudiante complete un curso</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {filteredCertificates.map((cert, index) => (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all"
              >
                <div className="flex gap-4">
                  <div 
                    className="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${industryConfig.color}15` }}
                  >
                    <Award className="w-8 h-8" style={{ color: industryConfig.color }} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 truncate">{cert.course_name}</h3>
                    <p className="text-gray-600 flex items-center gap-1.5 mt-1">
                      <User className="w-4 h-4" />
                      {cert.student_name}
                    </p>
                    <p className="text-sm text-gray-400 flex items-center gap-1.5 mt-1">
                      <Calendar className="w-4 h-4" />
                      {formatDate(cert.issued_at)}
                    </p>
                  </div>
                  
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                      Válido
                    </span>
                    <p className="text-xs text-gray-400 mt-2 font-mono">{cert.verification_code}</p>
                  </div>
                </div>
                
                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => setSelectedCert(cert)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100"
                  >
                    <Eye className="w-4 h-4" />
                    Ver Diploma
                  </button>
                  <button className="px-3 py-2 text-gray-500 hover:bg-gray-50 rounded-lg">
                    <Download className="w-4 h-4" />
                  </button>
                  <button className="px-3 py-2 text-gray-500 hover:bg-gray-50 rounded-lg">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Issue Certificate Modal */}
      <AnimatePresence>
        {isIssueModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setIsIssueModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Emitir Certificado</h2>
                <button onClick={() => setIsIssueModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{terminology.lead}</label>
                  <select
                    value={issueForm.student_id}
                    onChange={e => setIssueForm(prev => ({ ...prev, student_id: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Seleccionar {terminology.lead.toLowerCase()}</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{terminology.property}</label>
                  <select
                    value={issueForm.course_id}
                    onChange={e => setIssueForm(prev => ({ ...prev, course_id: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Seleccionar {terminology.property.toLowerCase()}</option>
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="p-4 bg-amber-50 rounded-lg text-amber-800 text-sm">
                  <strong>Nota:</strong> El certificado incluirá un código de verificación único y se sumará 500 puntos al estudiante.
                </div>
                
                <div className="flex gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsIssueModalOpen(false)}
                    className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleIssueCertificate}
                    disabled={!issueForm.student_id || !issueForm.course_id}
                    className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    Emitir Certificado
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Certificate Preview Modal */}
      <AnimatePresence>
        {selectedCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedCert(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Certificate Design */}
              <div 
                className="p-12 text-center relative overflow-hidden"
                style={{ 
                  background: `linear-gradient(135deg, ${industryConfig.color}10, ${industryConfig.color}05)`,
                  borderBottom: `4px solid ${industryConfig.color}`
                }}
              >
                {/* Decorative corners */}
                <div className="absolute top-4 left-4 w-16 h-16 border-t-4 border-l-4 rounded-tl-lg" style={{ borderColor: industryConfig.color }} />
                <div className="absolute top-4 right-4 w-16 h-16 border-t-4 border-r-4 rounded-tr-lg" style={{ borderColor: industryConfig.color }} />
                <div className="absolute bottom-4 left-4 w-16 h-16 border-b-4 border-l-4 rounded-bl-lg" style={{ borderColor: industryConfig.color }} />
                <div className="absolute bottom-4 right-4 w-16 h-16 border-b-4 border-r-4 rounded-br-lg" style={{ borderColor: industryConfig.color }} />
                
                <div className="mb-6">
                  <Award className="w-20 h-20 mx-auto" style={{ color: industryConfig.color }} />
                </div>
                
                <h1 className="text-4xl font-serif font-bold text-gray-900 mb-2">CERTIFICADO</h1>
                <p className="text-lg text-gray-600 mb-8">de finalización</p>
                
                <p className="text-gray-600 mb-2">Se certifica que</p>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">{selectedCert.student_name}</h2>
                
                <p className="text-gray-600 mb-2">ha completado satisfactoriamente el curso</p>
                <h3 className="text-2xl font-semibold mb-6" style={{ color: industryConfig.color }}>
                  {selectedCert.course_name}
                </h3>
                
                <p className="text-gray-500 mb-4">Emitido el {formatDate(selectedCert.issued_at)}</p>
                
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-200">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-600">Código de verificación:</span>
                  <span className="font-mono font-bold text-gray-900">{selectedCert.verification_code}</span>
                </div>
                
                <div className="mt-8 flex items-center justify-center gap-8">
                  <div className="text-center">
                    <div className="w-32 border-t-2 border-gray-300 mb-2" />
                    <p className="text-sm text-gray-500">{tenant?.name || 'Nexus CRM'}</p>
                  </div>
                </div>
              </div>
              
              {/* Actions */}
              <div className="p-4 bg-gray-50 flex justify-center gap-3">
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
                  <Printer className="w-4 h-4" />
                  Imprimir
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
                  <Download className="w-4 h-4" />
                  Descargar PDF
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
                  <Share2 className="w-4 h-4" />
                  Compartir
                </button>
                <button 
                  onClick={() => setSelectedCert(null)}
                  className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
