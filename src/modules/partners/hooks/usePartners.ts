import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createPartner,
  deletePartner,
  getPartners,
  updatePartner,
} from '../api/partner'
import {
  type CreatePartnerData,
  type PartnerFilters,
  type UpdatePartnerData,
} from '../types'

export const partnersKeys = {
  all: ['partners'] as const,
  list: (filters: PartnerFilters) => [...partnersKeys.all, filters] as const,
}

export function usePartners() {
  const queryClient = useQueryClient()

  const useList = (filters: PartnerFilters) =>
    useQuery({
      queryKey: partnersKeys.list(filters),
      queryFn: () => getPartners(filters),
    })

  const createPartnerMutation = useMutation({
    mutationFn: (data: CreatePartnerData) => createPartner(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: partnersKeys.all })
    },
  })

  const updatePartnerMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePartnerData }) =>
      updatePartner(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: partnersKeys.all })
    },
  })

  const deletePartnerMutation = useMutation({
    mutationFn: (id: string) => deletePartner(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: partnersKeys.all })
    },
  })

  return {
    useList,
    createPartner: createPartnerMutation,
    updatePartner: updatePartnerMutation,
    deletePartner: deletePartnerMutation,
  }
}
