import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  listContracts,
  getContract,
  createContract,
  signContract,
} from '../api/contracts'
import {
  type Contract,
  type CreateContractData,
  type UpdateContractData,
  type ContractFilters,
} from '../types'
import type { PaginatedResponse } from '@/shared/types'

export const contractsKeys = {
  all:    () => ['contracts'] as const,
  lists:  () => ['contracts', 'list'] as const,
  list:   (filters: ContractFilters, page: number, limit: number) =>
    ['contracts', 'list', filters, page, limit] as const,
  detail: (id: string) => ['contracts', 'detail', id] as const,
}

export function useContracts(filters: ContractFilters, page: number, limit: number) {
  return useQuery<PaginatedResponse<Contract>>({
    queryKey: contractsKeys.list(filters, page, limit),
    queryFn:  () => listContracts(filters, page, limit),
  })
}

export function useCreateContract() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateContractData) => createContract(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: contractsKeys.all() })
    },
  })
}

export function useSignContract() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateContractData }) =>
      signContract(id, data),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({ queryKey: contractsKeys.all() })
      void queryClient.invalidateQueries({ queryKey: contractsKeys.detail(variables.id) })
    },
  })
}

export function useContract(id: string) {
  return useQuery<Contract>({
    queryKey: contractsKeys.detail(id),
    queryFn:  () => getContract(id),
    enabled:  !!id,
  })
}
