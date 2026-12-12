import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query'
import {
  listUsers,
  createUser,
  updateUser,
  type CreateUserPayload,
  type UpdateUserPayload,
  type UsersFilters,
} from '../api/users'
import type { PaginatedResponse, UserData } from '@/shared/types'

// =============================================================================
// useUsers — listagem, criacao e atualizacao de usuarios
// =============================================================================

export const usersKeys = {
  all:  () => ['users'] as const,
  list: (filters: UsersFilters) => ['users', 'list', filters] as const,
}

export function useUsers(
  filters: UsersFilters = {},
): UseQueryResult<PaginatedResponse<UserData>> {
  return useQuery({
    queryKey: usersKeys.list(filters),
    queryFn:  () => listUsers(filters),
  })
}

export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateUserPayload) => createUser(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: usersKeys.all() })
    },
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserPayload }) =>
      updateUser(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: usersKeys.all() })
    },
  })
}
