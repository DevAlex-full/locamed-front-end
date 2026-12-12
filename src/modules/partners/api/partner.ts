import { api } from '@/shared/api/client'
import type { ApiSuccess, PaginatedResponse } from '@/shared/types'
import {
  type CreatePartnerData,
  type Partner,
  type PartnerFilters,
  type UpdatePartnerData,
} from '../types'

// =============================================================================
// Partners API — Funcoes tipadas para o backend /partners
// =============================================================================

export async function getPartners(
  filters: PartnerFilters = {},
): Promise<PaginatedResponse<Partner>> {
  const params = new URLSearchParams()
  if (filters.active !== undefined) params.set('active', String(filters.active))
  if (filters.type) params.set('type', filters.type)
  if (filters.page) params.set('page', String(filters.page))
  if (filters.limit) params.set('limit', String(filters.limit))

  const { data } = await api.get<PaginatedResponse<Partner>>(
    `/partners?${params.toString()}`,
  )
  return data
}

export async function createPartner(payload: CreatePartnerData): Promise<Partner> {
  const { data } = await api.post<ApiSuccess<Partner>>('/partners', payload)
  return data.data
}

export async function updatePartner(
  id: string,
  payload: UpdatePartnerData,
): Promise<Partner> {
  const { data } = await api.patch<ApiSuccess<Partner>>(`/partners/${id}`, payload)
  return data.data
}

export async function deletePartner(id: string): Promise<void> {
  await api.delete(`/partners/${id}`)
}
