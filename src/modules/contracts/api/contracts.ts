import { api } from '@/shared/api/client'
import type { ApiSuccess, PaginatedResponse } from '@/shared/types'
import {
  type Contract,
  type CreateContractData,
  type UpdateContractData,
  type ContractFilters,
} from '../types'

// =============================================================================
// Contracts API — Funcoes tipadas para o backend /contracts
// =============================================================================
//
// O backend responde o contrato no formato do Prisma (snake_case) e a listagem
// no envelope paginado padrao ({ data, meta }).
//
// O `storageUrl` NAO e uma URL publica: e o `path` devolvido por
// POST /documents (`{company_id}/{document_id}`). O download happens por
// GET /documents/:id/download, que responde com uma URL assinada temporaria.
// =============================================================================

export async function listContracts(
  filters: ContractFilters,
  page: number,
  limit: number,
): Promise<PaginatedResponse<Contract>> {
  const params = new URLSearchParams({
    page:  String(page),
    limit: String(limit),
  })
  if (filters.reservationId) params.set('reservationId', filters.reservationId)

  const { data } = await api.get<PaginatedResponse<Contract>>(
    `/contracts?${params.toString()}`,
  )
  return data
}

export async function getContract(id: string): Promise<Contract> {
  const { data } = await api.get<ApiSuccess<Contract>>(`/contracts/${id}`)
  return data.data
}

export async function createContract(payload: CreateContractData): Promise<Contract> {
  const { data } = await api.post<ApiSuccess<Contract>>('/contracts', payload)
  return data.data
}

export async function signContract(
  id: string,
  payload: UpdateContractData,
): Promise<Contract> {
  const { data } = await api.patch<ApiSuccess<Contract>>(`/contracts/${id}/sign`, payload)
  return data.data
}
