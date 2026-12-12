import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createCommission, getCommissions, payCommission } from '../api/commission'
import { type CommissionFilters, type CreateCommissionData } from '../types'

export const commissionsKeys = {
  all: ['commissions'] as const,
  list: (filters: CommissionFilters) => [...commissionsKeys.all, filters] as const,
}

export function useCommissions() {
  const queryClient = useQueryClient()

  const useList = (filters: CommissionFilters) =>
    useQuery({
      queryKey: commissionsKeys.list(filters),
      queryFn: () => getCommissions(filters),
    })

  const createCommissionMutation = useMutation({
    mutationFn: (data: CreateCommissionData) => createCommission(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: commissionsKeys.all })
    },
  })

  const markAsPaid = useMutation({
    mutationFn: ({ id, paymentDate }: { id: string; paymentDate?: Date }) =>
      payCommission(id, paymentDate),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: commissionsKeys.all })
    },
  })

  return { useList, createCommission: createCommissionMutation, markAsPaid }
}
