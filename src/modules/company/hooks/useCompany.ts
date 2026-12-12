import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query'
import {
  getCurrentCompany,
  updateCurrentCompany,
  type CompanyDto,
  type UpdateCompanyPayload,
} from '../api/company'

// =============================================================================
// useCompany — dados e configuracoes da empresa autenticada
// =============================================================================

export const companyKeys = {
  all:     () => ['company'] as const,
  current: () => ['company', 'current'] as const,
}

export function useCurrentCompany(): UseQueryResult<CompanyDto> {
  return useQuery({
    queryKey: companyKeys.current(),
    queryFn:  getCurrentCompany,
  })
}

export function useUpdateCompany() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateCompanyPayload) => updateCurrentCompany(payload),
    onSuccess: (company) => {
      queryClient.setQueryData(companyKeys.current(), company)
      void queryClient.invalidateQueries({ queryKey: companyKeys.all() })
    },
  })
}
