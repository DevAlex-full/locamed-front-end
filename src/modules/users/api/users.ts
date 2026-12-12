import { z } from 'zod'
import { api } from '@/shared/api/client'
import { UserRoles, type ApiSuccess, type PaginatedResponse, type UserData } from '@/shared/types'

// =============================================================================
// Users API — administracao de usuarios da empresa autenticada
// =============================================================================
//
// O tenant vem exclusivamente do JWT. super_admin nao pode ser criado pela
// rota POST /users (o backend rejeita com 422).
// =============================================================================

export const creatableRoles = [
  UserRoles.ADMIN,
  UserRoles.OPERATOR,
  UserRoles.DRIVER,
  UserRoles.MEDICAL_PARTNER,
  UserRoles.CLINIC_PARTNER,
] as const

export const roleLabels: Record<string, string> = {
  super_admin:     'Super Admin',
  admin:           'Administrador',
  operator:        'Operador',
  driver:          'Motorista',
  medical_partner: 'Parceiro Médico',
  clinic_partner:  'Parceiro Clínica',
}

export const createUserSchema = z.object({
  name:     z.string().trim().min(2, 'Nome deve ter no mínimo 2 caracteres').max(255),
  email:    z.string().trim().email('E-mail inválido').max(255),
  password: z
    .string()
    .min(8, 'Senha deve ter no mínimo 8 caracteres')
    .max(72, 'Senha deve ter no máximo 72 caracteres')
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Senha deve conter letras e números'),
  role:  z.enum(creatableRoles),
  phone: z.string().trim().max(20, 'Telefone muito longo').optional().or(z.literal('')),
})

export type CreateUserFormValues = z.infer<typeof createUserSchema>

export interface CreateUserPayload {
  name:     string
  email:    string
  password: string
  role:     (typeof creatableRoles)[number]
  phone?:   string
}

export interface UsersFilters {
  role?:   string
  active?: boolean
  search?: string
  page?:   number
  limit?:  number
}

export async function listUsers(
  filters: UsersFilters = {},
): Promise<PaginatedResponse<UserData>> {
  const params = new URLSearchParams()
  if (filters.role) params.set('role', filters.role)
  if (filters.active !== undefined) params.set('active', String(filters.active))
  if (filters.search) params.set('search', filters.search)
  if (filters.page) params.set('page', String(filters.page))
  if (filters.limit) params.set('limit', String(filters.limit))

  const query = params.toString()
  const { data } = await api.get<PaginatedResponse<UserData>>(
    `/users${query ? `?${query}` : ''}`,
  )
  return data
}

export async function createUser(payload: CreateUserPayload): Promise<UserData> {
  const { data } = await api.post<ApiSuccess<UserData>>('/users', payload)
  return data.data
}

export interface UpdateUserPayload {
  name?:      string
  phone?:     string | null
  avatarUrl?: string | null
  role?:      string
  active?:    boolean
}

export async function updateUser(
  id: string,
  payload: UpdateUserPayload,
): Promise<UserData> {
  const { data } = await api.patch<ApiSuccess<UserData>>(`/users/${id}`, payload)
  return data.data
}
