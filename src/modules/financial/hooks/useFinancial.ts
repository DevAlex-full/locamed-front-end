import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  createFinancialTransaction,
  getFinancialTransactions,
  issueFinancialCharge,
  updateFinancialTransactionStatus,
} from '../api/financial'
import {
  type CreateFinancialTransactionData,
  type FinancialTransactionFilters,
  type TransactionStatus,
} from '../types'

export const financialKeys = {
  all: ['financial-transactions'] as const,
  list: (filters: FinancialTransactionFilters, page: number, limit: number) =>
    [...financialKeys.all, filters, page, limit] as const,
}

export function useFinancial() {
  const queryClient = useQueryClient()

  const useList = (filters: FinancialTransactionFilters, page: number, limit: number) => {
    return useQuery({
      queryKey: financialKeys.list(filters, page, limit),
      queryFn: () => getFinancialTransactions(filters, page, limit),
    })
  }

  const createMutation = useMutation({
    mutationFn: (data: CreateFinancialTransactionData) => createFinancialTransaction(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: financialKeys.all })
    },
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TransactionStatus }) =>
      updateFinancialTransactionStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: financialKeys.all })
    },
  })

  const issueChargeMutation = useMutation({
    mutationFn: (id: string) => issueFinancialCharge(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: financialKeys.all })
    },
  })

  return {
    useList,
    createMutation,
    updateStatusMutation,
    issueChargeMutation,
  }
}
