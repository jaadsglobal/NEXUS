import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useTenant } from '@/contexts/TenantContext'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Receipt,
  Plus,
  Search,
  Filter,
  Download,
  Send,
  Eye,
  Edit2,
  Trash2,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  FileText,
  Euro,
  Building2,
  Calendar,
  MoreHorizontal,
  RefreshCw,
  Copy,
  Printer,
  Mail,
  Shield,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'

// Estados de factura según normativa española
type InvoiceStatus = 'draft' | 'pending' | 'sent' | 'paid' | 'overdue' | 'cancelled'

interface Invoice {
  id: string
  invoice_number: string
  series: string
  date: string
  due_date: string
  status: InvoiceStatus
  client_name: string
  client_cif: string
  client_address: string
  subtotal: number
  iva_rate: number
  iva_amount: number
  irpf_rate: number
  irpf_amount: number
  total: number
  items: InvoiceItem[]
  notes: string
  verifactu_id?: string
  verifactu_status?: 'pending' | 'sent' | 'accepted' | 'rejected'
  created_at: string
}

interface InvoiceItem {
  id: string
  description: string
  quantity: number
  unit_price: number
  iva_rate: number
  total: number
}

// Datos de ejemplo
const MOCK_INVOICES: Invoice[] = [
  {
    id: '1',
    invoice_number: 'FAC-2026-001',
    series: 'FAC',
    date: '2026-01-05',
    due_date: '2026-02-05',
    status: 'paid',
    client_name: 'Tech Solutions S.L.',
    client_cif: 'B12345678',
    client_address: 'Calle Mayor 10, 28001 Madrid',
    subtotal: 1500,
    iva_rate: 21,
    iva_amount: 315,
    irpf_rate: 0,
    irpf_amount: 0,
    total: 1815,
    items: [],
    notes: '',
    verifactu_id: 'VF-123456',
    verifactu_status: 'accepted',
    created_at: '2026-01-05T10:00:00Z',
  },
  {
    id: '2',
    invoice_number: 'FAC-2026-002',
    series: 'FAC',
    date: '2026-01-03',
    due_date: '2026-02-03',
    status: 'pending',
    client_name: 'Digital Marketing Pro',
    client_cif: 'B87654321',
    client_address: 'Av. Diagonal 200, 08018 Barcelona',
    subtotal: 2800,
    iva_rate: 21,
    iva_amount: 588,
    irpf_rate: 15,
    irpf_amount: 420,
    total: 2968,
    items: [],
    notes: '',
    verifactu_status: 'pending',
    created_at: '2026-01-03T14:30:00Z',
  },
  {
    id: '3',
    invoice_number: 'FAC-2026-003',
    series: 'FAC',
    date: '2026-01-02',
    due_date: '2026-01-17',
    status: 'overdue',
    client_name: 'Consulting Express',
    client_cif: 'B11223344',
    client_address: 'Plaza España 5, 41001 Sevilla',
    subtotal: 950,
    iva_rate: 21,
    iva_amount: 199.50,
    irpf_rate: 0,
    irpf_amount: 0,
    total: 1149.50,
    items: [],
    notes: '',
    verifactu_status: 'sent',
    created_at: '2026-01-02T09:15:00Z',
  },
]

const STATUS_CONFIG: Record<InvoiceStatus, { label: string, color: string, icon: React.ElementType }> = {
  draft: { label: 'Borrador', color: 'bg-gray-100 text-gray-700', icon: FileText },
  pending: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  sent: { label: 'Enviada', color: 'bg-blue-100 text-blue-700', icon: Send },
  paid: { label: 'Pagada', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  overdue: { label: 'Vencida', color: 'bg-red-100 text-red-700', icon: AlertCircle },
  cancelled: { label: 'Anulada', color: 'bg-gray-100 text-gray-500', icon: XCircle },
}

const VERIFACTU_STATUS: Record<string, { label: string, color: string }> = {
  pending: { label: 'Pendiente envío', color: 'text-yellow-600' },
  sent: { label: 'Enviado AEAT', color: 'text-blue-600' },
  accepted: { label: 'Aceptado', color: 'text-green-600' },
  rejected: { label: 'Rechazado', color: 'text-red-600' },
}

export function Invoices() {
  const { tenant, terminology, industry } = useTenant()
  const [invoices, setInvoices] = useState<Invoice[]>(MOCK_INVOICES)
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)

  // Terminología por industria
  const getInvoiceTerms = () => {
    switch (industry) {
      case 'healthcare':
        return { item: 'Servicio médico', client: 'Paciente' }
      case 'legal':
        return { item: 'Honorarios', client: 'Cliente' }
      case 'education':
        return { item: 'Matrícula/Curso', client: 'Estudiante' }
      case 'hospitality':
        return { item: 'Servicio', client: 'Huésped' }
      default:
        return { item: 'Concepto', client: 'Cliente' }
    }
  }

  const terms = getInvoiceTerms()

  // Filtrar facturas
  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = 
      inv.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.client_cif.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter
    return matchesSearch && matchesStatus
  })

  // Estadísticas
  const stats = {
    total: invoices.reduce((sum, inv) => sum + (inv.status !== 'cancelled' ? inv.total : 0), 0),
    pending: invoices.filter(inv => inv.status === 'pending' || inv.status === 'sent').reduce((sum, inv) => sum + inv.total, 0),
    overdue: invoices.filter(inv => inv.status === 'overdue').reduce((sum, inv) => sum + inv.total, 0),
    paid: invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.total, 0),
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount)
  }

  const handleNewInvoice = () => {
    setSelectedInvoice(null)
    setIsModalOpen(true)
  }

  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice)
    setIsModalOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Receipt className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Facturación</h1>
            <p className="text-sm text-muted-foreground">
              Gestión de facturas con Verifactu integrado
            </p>
          </div>
        </div>
        <Button onClick={handleNewInvoice}>
          <Plus className="h-4 w-4 mr-2" />
          Nueva Factura
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-xl p-4"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Euro className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Facturado</p>
              <p className="text-xl font-semibold text-foreground">{formatCurrency(stats.total)}</p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-xl p-4"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pendiente Cobro</p>
              <p className="text-xl font-semibold text-foreground">{formatCurrency(stats.pending)}</p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card border border-border rounded-xl p-4"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertCircle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Vencidas</p>
              <p className="text-xl font-semibold text-red-600">{formatCurrency(stats.overdue)}</p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card border border-border rounded-xl p-4"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Cobradas</p>
              <p className="text-xl font-semibold text-green-600">{formatCurrency(stats.paid)}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Verifactu Banner */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-lg">
              <Shield className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="font-medium text-amber-900 dark:text-amber-100">Verifactu Activo</p>
              <p className="text-sm text-amber-700 dark:text-amber-300">
                Tus facturas cumplen con la normativa española de facturación electrónica
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="border-amber-300 text-amber-700 hover:bg-amber-100">
            <RefreshCw className="h-4 w-4 mr-2" />
            Sincronizar AEAT
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por número, cliente o CIF..."
            className="pl-10"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: 'all', label: 'Todos los estados' },
            { value: 'draft', label: 'Borrador' },
            { value: 'pending', label: 'Pendiente' },
            { value: 'sent', label: 'Enviada' },
            { value: 'paid', label: 'Pagada' },
            { value: 'overdue', label: 'Vencida' },
            { value: 'cancelled', label: 'Anulada' },
          ]}
          className="w-full sm:w-48"
        />
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Exportar
        </Button>
      </div>

      {/* Invoices Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Factura
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {terms.client}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Vencimiento
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Verifactu
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Total
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredInvoices.map((invoice) => {
                const StatusIcon = STATUS_CONFIG[invoice.status].icon
                return (
                  <tr key={invoice.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Receipt className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-foreground">{invoice.invoice_number}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div>
                        <p className="font-medium text-foreground">{invoice.client_name}</p>
                        <p className="text-xs text-muted-foreground">{invoice.client_cif}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {new Date(invoice.date).toLocaleDateString('es-ES')}
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {new Date(invoice.due_date).toLocaleDateString('es-ES')}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${STATUS_CONFIG[invoice.status].color}`}>
                        <StatusIcon className="h-3 w-3" />
                        {STATUS_CONFIG[invoice.status].label}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {invoice.verifactu_status && (
                        <span className={`text-xs font-medium ${VERIFACTU_STATUS[invoice.verifactu_status].color}`}>
                          {VERIFACTU_STATUS[invoice.verifactu_status].label}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span className="font-semibold text-foreground">{formatCurrency(invoice.total)}</span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleViewInvoice(invoice)}
                          className="p-2 hover:bg-muted rounded-lg transition-colors"
                          title="Ver factura"
                        >
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        </button>
                        <button
                          className="p-2 hover:bg-muted rounded-lg transition-colors"
                          title="Descargar PDF"
                        >
                          <Download className="h-4 w-4 text-muted-foreground" />
                        </button>
                        <button
                          className="p-2 hover:bg-muted rounded-lg transition-colors"
                          title="Enviar por email"
                        >
                          <Mail className="h-4 w-4 text-muted-foreground" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {filteredInvoices.length === 0 && (
          <div className="text-center py-12">
            <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No se encontraron facturas</p>
          </div>
        )}
      </div>

      {/* Invoice Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedInvoice ? `Factura ${selectedInvoice.invoice_number}` : 'Nueva Factura'}
        size="lg"
      >
        {selectedInvoice ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Cliente</p>
                <p className="font-medium">{selectedInvoice.client_name}</p>
                <p className="text-sm text-muted-foreground">{selectedInvoice.client_cif}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-2xl font-bold text-primary">{formatCurrency(selectedInvoice.total)}</p>
              </div>
            </div>

            <hr className="border-border" />

            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Base imponible</p>
                <p className="font-medium">{formatCurrency(selectedInvoice.subtotal)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">IVA ({selectedInvoice.iva_rate}%)</p>
                <p className="font-medium">{formatCurrency(selectedInvoice.iva_amount)}</p>
              </div>
              {selectedInvoice.irpf_rate > 0 && (
                <div>
                  <p className="text-muted-foreground">IRPF (-{selectedInvoice.irpf_rate}%)</p>
                  <p className="font-medium text-red-600">-{formatCurrency(selectedInvoice.irpf_amount)}</p>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1">
                <Printer className="h-4 w-4 mr-2" />
                Imprimir
              </Button>
              <Button variant="outline" className="flex-1">
                <Download className="h-4 w-4 mr-2" />
                Descargar PDF
              </Button>
              <Button className="flex-1">
                <Mail className="h-4 w-4 mr-2" />
                Enviar
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Formulario de nueva factura (próximamente conectado con tu SaaS de facturación)
            </p>
            <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-900">
              <p className="text-sm text-blue-800 dark:text-blue-300">
                💡 Tip: Puedes integrar tu sistema de facturación existente mediante la API.
                Ve a <strong>Configuración → Integraciones</strong> para conectar tu SaaS de facturación.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
