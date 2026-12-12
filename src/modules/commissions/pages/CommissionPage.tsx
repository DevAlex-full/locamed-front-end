import { useState } from 'react'
import { CheckCircle, Clock, XCircle, Search, Loader2, Plus } from 'lucide-react'
import { useCommissions } from '../hooks/useCommissions'
import { getApiErrorMessage } from '@/shared/api/client'
import { toast } from 'sonner'
import { format } from 'date-fns'
import {
  COMMISSION_STATUSES,
  COMMISSION_STATUS_LABEL,
  type Commission,
  type CommissionFilters,
  type CommissionStatus,
} from '../types'
import { usePartners } from '@/modules/partners/hooks/usePartners'
import { useReservations } from '@/modules/reservations/hooks/useReservations'

function formatCurrency(value: string): string {
  const parsed = Number.parseFloat(value)
  if (Number.isNaN(parsed)) return '—'
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(parsed)
}

function getStatusIcon(status: CommissionStatus) {
  switch (status) {
    case 'paid': return <CheckCircle className="text-green-500" size={16} />
    case 'cancelled': return <XCircle className="text-red-500" size={16} />
    default: return <Clock className="text-amber-500" size={16} />
  }
}

export function CommissionPage() {
  const { useList, createCommission, markAsPaid } = useCommissions()
  const [filters, setFilters] = useState<CommissionFilters>({ page: 1, limit: 20 })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({ partnerId: '', reservationId: '', notes: '' })

  const { data, isLoading, isError } = useList(filters)
  const commissions = data?.data ?? []
  const meta = data?.meta

  const { useList: usePartnerList } = usePartners()
  const { data: partnersData } = usePartnerList({ limit: 100, active: true })
  const partners = partnersData?.data ?? []
  const { data: reservationsData } = useReservations({ limit: 100 })
  const reservations = reservationsData?.data ?? []

  const handlePay = async (id: string) => {
    try {
      await markAsPaid.mutateAsync({ id })
      toast.success('Comissão marcada como paga')
    } catch (err) {
      toast.error(getApiErrorMessage(err))
    }
  }

  const handleCreate = async () => {
    try {
      await createCommission.mutateAsync({
        partnerId: formData.partnerId,
        reservationId: formData.reservationId,
        ...(formData.notes ? { notes: formData.notes } : {}),
      })
      toast.success('Comissão calculada e registrada')
      setIsModalOpen(false)
      setFormData({ partnerId: '', reservationId: '', notes: '' })
    } catch (err) {
      toast.error(getApiErrorMessage(err))
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Comissões</h1>
          <p className="text-muted-foreground">Acompanhe e liquide as comissões devidas aos parceiros.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus size={16} /> Nova Comissão
        </button>
      </div>

      <div className="flex gap-4 bg-muted/50 p-4 rounded-lg">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
          <input
            className="pl-10 w-full rounded-md border bg-background px-3 py-2 text-sm"
            placeholder="Filtrar por UUID do parceiro..."
            value={filters.partnerId ?? ''}
            onChange={(e) => setFilters(prev => ({ ...prev, partnerId: e.target.value || undefined, page: 1 }))}
          />
        </div>
        <select
          className="rounded-md border bg-background px-3 py-2 text-sm"
          value={filters.status ?? ''}
          onChange={(e) => {
            const value = e.target.value
            setFilters(prev => ({ ...prev, status: value ? (value as CommissionStatus) : undefined, page: 1 }))
          }}
        >
          <option value="">Todos os Status</option>
          {COMMISSION_STATUSES.map(status => (
            <option key={status} value={status}>{COMMISSION_STATUS_LABEL[status]}</option>
          ))}
        </select>
      </div>

      <div className="rounded-md border bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Data</th>
              <th className="px-4 py-3 font-medium">Parceiro</th>
              <th className="px-4 py-3 font-medium">Taxa</th>
              <th className="px-4 py-3 font-medium">Valor</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-10">Carregando...</td></tr>
            ) : isError ? (
              <tr><td colSpan={6} className="text-center py-10 text-destructive">Erro ao carregar comissões.</td></tr>
            ) : commissions.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-10 text-muted-foreground">Nenhuma comissão encontrada.</td></tr>
            ) : (
              commissions.map((com: Commission) => (
                <tr key={com.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">{format(new Date(com.created_at), 'dd/MM/yyyy')}</td>
                  <td className="px-4 py-3 font-mono text-xs">{com.partner_id}</td>
                  <td className="px-4 py-3">{com.percentage}%</td>
                  <td className="px-4 py-3 font-medium">{formatCurrency(com.amount)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(com.status)}
                      <span>{COMMISSION_STATUS_LABEL[com.status]}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {(com.status === 'pending' || com.status === 'approved') && (
                      <button
                        onClick={() => void handlePay(com.id)}
                        disabled={markAsPaid.isPending}
                        className="bg-primary text-primary-foreground px-3 py-1 rounded-md text-xs font-medium hover:bg-primary/90 disabled:opacity-50"
                      >
                        Marcar como Paga
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Página {meta.page} de {meta.totalPages} ({meta.total} registros)</span>
          <div className="flex gap-2">
            <button
              onClick={() => setFilters(prev => ({ ...prev, page: Math.max(1, (prev.page ?? 1) - 1) }))}
              disabled={(filters.page ?? 1) <= 1}
              className="rounded-md border px-3 py-1 disabled:opacity-40"
            >
              Anterior
            </button>
            <button
              onClick={() => setFilters(prev => ({ ...prev, page: (prev.page ?? 1) + 1 }))}
              disabled={(filters.page ?? 1) >= meta.totalPages}
              className="rounded-md border px-3 py-1 disabled:opacity-40"
            >
              Próxima
            </button>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background p-6 rounded-lg border w-full max-w-md space-y-4">
            <h2 className="text-xl font-bold">Nova Comissão</h2>
            <p className="text-xs text-muted-foreground">
              O valor é calculado no servidor a partir do valor final da reserva e da taxa do parceiro.
            </p>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium">Parceiro *</label>
                <select
                  className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                  value={formData.partnerId}
                  onChange={e => setFormData({ ...formData, partnerId: e.target.value })}
                >
                  <option value="">Selecione...</option>
                  {partners.map(partner => (
                    <option key={partner.id} value={partner.id}>
                      {partner.name} — {partner.commission_rate}%
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium">Reserva *</label>
                <select
                  className="w-full rounded-md border px-3 py-2 text-sm bg-background"
                  value={formData.reservationId}
                  onChange={e => setFormData({ ...formData, reservationId: e.target.value })}
                >
                  <option value="">Selecione...</option>
                  {reservations.map(reservation => (
                    <option key={reservation.id} value={reservation.id}>
                      {reservation.clientName ?? reservation.id} — {reservation.chairCode ?? reservation.chairId}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium">Observações</label>
                <textarea
                  rows={2}
                  className="w-full rounded-md border px-3 py-2 text-sm bg-background resize-none"
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm">Cancelar</button>
              <button
                onClick={() => void handleCreate()}
                disabled={createCommission.isPending || !formData.partnerId || !formData.reservationId}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50 inline-flex items-center gap-2"
              >
                {createCommission.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Calcular e salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
