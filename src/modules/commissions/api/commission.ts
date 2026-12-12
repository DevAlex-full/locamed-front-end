import { api } from '@/shared/api/client'
import type { ApiSuccess, PaginatedResponse } from '@/shared/types'
import { type Commission, type CommissionFilters, type CreateCommissionData } from '../types'

// =============================================================================
// Commissions API — Funcoes tipadas para o backend /commissions
// =============================================================================
//
// A criacao recebe apenas os vinculos (parceiro + reserva) e observacoes: o
// valor e calculado no servidor. O pagamento aceita uma data ISO opcional;
// quando omitida, o backend usa a data atual.
// =============================================================================

export async function getCommissions(
  filters: CommissionFilters = {},
): Promise<PaginatedResponse<Commission>> {
  const params = new URLSearchParams()
  if (filters.status) params.set('status', filters.status)
  if (filters.partnerId) params.set('partnerId', filters.partnerId)
  if (filters.page) params.set('page', String(filters.page))
  if (filters.limit) params.set('limit', String(filters.limit))

  const { data } = await api.get<PaginatedResponse<Commission>>(
    `/commissions?${params.toString()}`,
  )
  return data
}

export async function createCommission(payload: CreateCommissionData): Promise<Commission> {
  const { data } = await api.post<ApiSuccess<Commission>>('/commissions', payload)
  return data.data
}

export async function payCommission(id: string, paymentDate?: Date): Promise<Commission> {
  const { data } = await api.patch<ApiSuccess<Commission>>(
    `/commissions/${id}/pay`,
    paymentDate ? { paymentDate: paymentDate.toISOString() } : {},
  )
  return data.data
}
