import { api } from '@/shared/api/client'
import type { ApiSuccess } from '@/shared/types'
import { type AvailabilityFilters, type AvailabilityView } from '../types'

// =============================================================================
// Availability API — visao de leitura do calendario
// =============================================================================
//
// Endpoint real do backend: GET /availability?chairId&start&end
// As datas aceitam ISO 8601 ou YYYY-MM-DD. `chairId` e opcional; quando
// informado, o backend valida que a poltrona pertence a empresa do usuario.
// =============================================================================

export async function getAvailability(
  filters: AvailabilityFilters,
): Promise<AvailabilityView> {
  const params = new URLSearchParams()
  if (filters.chairId) params.set('chairId', filters.chairId)
  params.set('start', filters.start)
  params.set('end', filters.end)

  const { data } = await api.get<ApiSuccess<AvailabilityView>>(
    `/availability?${params.toString()}`,
  )
  return data.data
}
