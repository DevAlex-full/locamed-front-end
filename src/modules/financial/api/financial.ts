import { api } from '@/shared/api/client'
import type { ApiSuccess, PaginatedResponse } from '@/shared/types'
import {
  type CreateFinancialTransactionData,
  type FinancialTransaction,
  type FinancialTransactionFilters,
  type TransactionStatus,
} from '../types'

// =============================================================================
// Financial API — Funcoes tipadas para o backend /financial
// =============================================================================
//
// `amount` e enviado como string decimal ("250.00"), nunca como number.
// A atualizacao de status envia SOMENTE `status`: o backend define `paid_at`
// no servidor e rejeita corpo com campos extras (schema estrito).
//
// `issueFinancialCharge` emite a cobranca no Asaas via
// POST /financial/:id/charge. A resposta e a propria transacao, ja com
// `asaas_id`/`asaas_link` preenchidos. A rota e idempotente no backend: uma
// transacao que ja tem `asaas_id` retorna o lancamento atual, sem duplicar a
// cobranca no provedor.
// =============================================================================

export async function getFinancialTransactions(
  filters: FinancialTransactionFilters = {},
  page = 1,
  limit = 20,
): Promise<PaginatedResponse<FinancialTransaction>> {
  const params = new URLSearchParams()
  if (filters.status) params.set('status', filters.status)
  if (filters.type) params.set('type', filters.type)
  if (filters.reservationId) params.set('reservationId', filters.reservationId)
  params.set('page', String(page))
  params.set('limit', String(limit))

  const { data } = await api.get<PaginatedResponse<FinancialTransaction>>(
    `/financial?${params.toString()}`,
  )
  return data
}

export async function createFinancialTransaction(
  payload: CreateFinancialTransactionData,
): Promise<FinancialTransaction> {
  const { data } = await api.post<ApiSuccess<FinancialTransaction>>('/financial', payload)
  return data.data
}

export async function updateFinancialTransactionStatus(
  id: string,
  status: TransactionStatus,
): Promise<FinancialTransaction> {
  const { data } = await api.patch<ApiSuccess<FinancialTransaction>>(
    `/financial/${id}/status`,
    { status },
  )
  return data.data
}

export async function issueFinancialCharge(id: string): Promise<FinancialTransaction> {
  const { data } = await api.post<ApiSuccess<FinancialTransaction>>(
    `/financial/${id}/charge`,
  )
  return data.data
}
