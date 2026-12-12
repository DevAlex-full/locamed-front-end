import { z } from 'zod'
import { api } from '@/shared/api/client'
import type { ApiSuccess } from '@/shared/types'

// =============================================================================
// Company API — GET/PATCH /companies/current
// =============================================================================
//
// A rota /current elimina IDOR: a empresa e sempre a do JWT. O PATCH de
// `settings` faz merge no backend, preservando chaves nao enviadas.
// =============================================================================

export interface CompanySettings {
  emailNotifications?:  boolean
  reservationReminders?: boolean
  defaultRentalDays?:   number
  contractNotes?:       string
}

export interface CompanyDto {
  id:           string
  name:         string
  document:     string
  email:        string
  phone:        string | null
  address:      string | null
  number:       string | null
  complement:   string | null
  neighborhood: string | null
  city:         string | null
  state:        string | null
  zipCode:      string | null
  plan:         string
  active:       boolean
  settings:     CompanySettings & Record<string, unknown>
  createdAt:    string
  updatedAt:    string
}

export const companySettingsSchema = z.object({
  emailNotifications:   z.boolean().optional(),
  reservationReminders: z.boolean().optional(),
  defaultRentalDays:    z.coerce
    .number()
    .int('Informe um número inteiro')
    .min(1, 'Mínimo de 1 dia')
    .max(365, 'Máximo de 365 dias')
    .optional(),
  contractNotes: z.string().trim().max(2000, 'Máximo de 2000 caracteres').optional(),
})

export const companyFormSchema = z.object({
  name:  z.string().trim().min(2, 'Nome deve ter no mínimo 2 caracteres').max(255),
  email: z.string().trim().email('E-mail inválido').max(255),
  phone: z.string().trim().max(20, 'Telefone muito longo').optional().or(z.literal('')),
  settings: companySettingsSchema,
})

export type CompanyFormValues = z.infer<typeof companyFormSchema>

export interface UpdateCompanyPayload {
  name?:      string
  email?:     string
  phone?:     string | null
  settings?:  CompanySettings
}

export async function getCurrentCompany(): Promise<CompanyDto> {
  const { data } = await api.get<ApiSuccess<CompanyDto>>('/companies/current')
  return data.data
}

export async function updateCurrentCompany(
  payload: UpdateCompanyPayload,
): Promise<CompanyDto> {
  const { data } = await api.patch<ApiSuccess<CompanyDto>>('/companies/current', payload)
  return data.data
}
