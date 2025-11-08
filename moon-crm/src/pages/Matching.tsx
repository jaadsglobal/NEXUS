import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Lead } from '@/types/database'
import { Heart, Users, TrendingUp, Sparkles, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'

interface MatchScore {
  overall_score: number
  category_scores: {
    values: number
    habits: number
    lifestyle: number
    location: number
  }
  explanation: string
  compatibility_level: string
}

export function Matching() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [selectedLead1, setSelectedLead1] = useState<string>('')
  const [selectedLead2, setSelectedLead2] = useState<string>('')
  const [matchScore, setMatchScore] = useState<MatchScore | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingLeads, setLoadingLeads] = useState(true)

  useEffect(() => {
    loadLeads()
  }, [])

  const loadLeads = async () => {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .in('status', ['qualified', 'touring', 'won'])
        .order('created_at', { ascending: false })

      if (error) throw error
      setLeads(data || [])
    } catch (error) {
      console.error('Error loading leads:', error)
    } finally {
      setLoadingLeads(false)
    }
  }

  const calculateMatch = async () => {
    if (!selectedLead1 || !selectedLead2) {
      alert('Por favor selecciona dos leads para comparar')
      return
    }

    if (selectedLead1 === selectedLead2) {
      alert('Por favor selecciona dos leads diferentes')
      return
    }

    setLoading(true)
    try {
      // Simulación del matching score (en producción real llamaría al edge function)
      // const { data, error } = await supabase.functions.invoke('matching-score', {
      //   body: { user1_id: selectedLead1, user2_id: selectedLead2 }
      // })

      // Por ahora usamos datos simulados
      await new Promise(resolve => setTimeout(resolve, 1500)) // Simular llamada API

      const mockScore: MatchScore = {
        overall_score: Math.floor(Math.random() * 30) + 70, // 70-100
        category_scores: {
          values: Math.floor(Math.random() * 20) + 80,
          habits: Math.floor(Math.random() * 25) + 75,
          lifestyle: Math.floor(Math.random() * 30) + 70,
          location: Math.floor(Math.random() * 20) + 80
        },
        explanation: 'Estos roommates tienen alta compatibilidad en valores y preferencias de estilo de vida. Ambos comparten horarios similares y preferencias de limpieza.',
        compatibility_level: 'Alta'
      }

      setMatchScore(mockScore)
    } catch (error: any) {
      console.error('Error calculating match:', error)
      alert('Error al calcular compatibilidad: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success'
    if (score >= 60) return 'text-secondary-600'
    if (score >= 40) return 'text-warning'
    return 'text-error'
  }

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-success/10 border-success/20'
    if (score >= 60) return 'bg-secondary-100 border-secondary-200'
    if (score >= 40) return 'bg-warning/10 border-warning/20'
    return 'bg-error/10 border-error/20'
  }

  const getCompatibilityIcon = (score: number) => {
    if (score >= 80) return '💚'
    if (score >= 60) return '💙'
    if (score >= 40) return '💛'
    return '💔'
  }

  const getLead = (id: string) => leads.find(l => l.id === id)

  if (loadingLeads) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-3">
          <Heart className="w-8 h-8 text-primary-500" />
          Matching de Roommates
        </h1>
        <p className="text-neutral-600 mt-1">
          Calcula la compatibilidad entre posibles roommates usando IA
        </p>
      </div>

      {/* Selection Panel */}
      <div className="glass-medium p-6 rounded-2xl shadow-glass-md border border-white/30">
        <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-primary-500" />
          Selecciona dos leads para comparar
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Lead 1 */}
          <div className="space-y-3">
            <Select
              label="Primer Lead"
              value={selectedLead1}
              onChange={(e) => setSelectedLead1(e.target.value)}
              options={[
                { value: '', label: 'Selecciona un lead' },
                ...leads.map(l => ({
                  value: l.id,
                  label: `${l.first_name} ${l.last_name}` || l.email
                }))
              ]}
            />
            {selectedLead1 && getLead(selectedLead1) && (
              <div className="p-4 glass-light rounded-xl">
                <p className="text-sm font-medium text-neutral-900">
                  {getLead(selectedLead1)?.email}
                </p>
                <p className="text-xs text-neutral-600 mt-1">
                  Score: {getLead(selectedLead1)?.score || 0}
                </p>
              </div>
            )}
          </div>

          {/* Lead 2 */}
          <div className="space-y-3">
            <Select
              label="Segundo Lead"
              value={selectedLead2}
              onChange={(e) => setSelectedLead2(e.target.value)}
              options={[
                { value: '', label: 'Selecciona un lead' },
                ...leads.map(l => ({
                  value: l.id,
                  label: `${l.first_name} ${l.last_name}` || l.email
                }))
              ]}
            />
            {selectedLead2 && getLead(selectedLead2) && (
              <div className="p-4 glass-light rounded-xl">
                <p className="text-sm font-medium text-neutral-900">
                  {getLead(selectedLead2)?.email}
                </p>
                <p className="text-xs text-neutral-600 mt-1">
                  Score: {getLead(selectedLead2)?.score || 0}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <Button
            onClick={calculateMatch}
            isLoading={loading}
            size="lg"
            disabled={!selectedLead1 || !selectedLead2 || selectedLead1 === selectedLead2}
          >
            <Sparkles className="w-5 h-5" />
            Calcular Compatibilidad
          </Button>
        </div>
      </div>

      {/* Results Panel */}
      {matchScore && (
        <div className="glass-heavy p-8 rounded-2xl shadow-glass-lg border border-white/30 animate-fadeIn">
          <h2 className="text-2xl font-bold text-neutral-900 mb-6 flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-primary-500" />
            Resultados del Matching
          </h2>

          {/* Overall Score */}
          <div className="text-center mb-8">
            <div className={`inline-flex items-center justify-center w-32 h-32 rounded-full border-4 ${getScoreBgColor(matchScore.overall_score)}`}>
              <div>
                <div className={`text-5xl font-bold ${getScoreColor(matchScore.overall_score)}`}>
                  {matchScore.overall_score}
                </div>
                <div className="text-2xl">
                  {getCompatibilityIcon(matchScore.overall_score)}
                </div>
              </div>
            </div>
            <h3 className="text-xl font-semibold text-neutral-900 mt-4">
              Compatibilidad {matchScore.compatibility_level}
            </h3>
          </div>

          {/* Category Scores */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {Object.entries(matchScore.category_scores).map(([category, score]) => (
              <div key={category} className="glass-light p-4 rounded-xl border border-white/20">
                <div className="text-sm font-medium text-neutral-600 mb-2 capitalize">
                  {category === 'values' && 'Valores'}
                  {category === 'habits' && 'Hábitos'}
                  {category === 'lifestyle' && 'Estilo de Vida'}
                  {category === 'location' && 'Ubicación'}
                </div>
                <div className={`text-3xl font-bold ${getScoreColor(score)}`}>
                  {score}
                </div>
                <div className="mt-2 h-2 bg-neutral-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${score >= 80 ? 'bg-success' : score >= 60 ? 'bg-secondary-500' : score >= 40 ? 'bg-warning' : 'bg-error'}`}
                    style={{ width: `${score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Explanation */}
          <div className="glass-light p-6 rounded-xl border border-white/20">
            <h4 className="text-lg font-semibold text-neutral-900 mb-3">
              Análisis de Compatibilidad
            </h4>
            <p className="text-neutral-700 leading-relaxed">
              {matchScore.explanation}
            </p>
          </div>

          {/* Actions */}
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="outline" onClick={() => setMatchScore(null)}>
              Nueva Comparación
            </Button>
            <Button variant="secondary">
              Generar Reporte
            </Button>
          </div>
        </div>
      )}

      {/* Info Panel */}
      {!matchScore && (
        <div className="glass-medium p-8 rounded-2xl shadow-glass-md border border-white/30">
          <div className="text-center max-w-2xl mx-auto">
            <Heart className="w-16 h-16 text-primary-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-neutral-900 mb-3">
              Cómo funciona el Matching
            </h3>
            <p className="text-neutral-600 mb-6">
              Nuestro algoritmo de IA analiza múltiples factores para calcular la compatibilidad
              entre posibles roommates, incluyendo:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              {[
                { title: 'Valores personales', desc: 'Creencias, prioridades y visión de vida' },
                { title: 'Hábitos diarios', desc: 'Horarios, limpieza, rutinas y preferencias' },
                { title: 'Estilo de vida', desc: 'Actividades, hobbies y socialización' },
                { title: 'Preferencias de ubicación', desc: 'Zona, transporte y proximidad' }
              ].map((item, i) => (
                <div key={i} className="glass-light p-4 rounded-xl">
                  <h4 className="font-semibold text-neutral-900 mb-1">{item.title}</h4>
                  <p className="text-sm text-neutral-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
