import { z } from 'zod'
import { api } from '@/shared/api/client'
import type { ApiSuccess } from '@/shared/types'

// =============================================================================
// Registration API — POST /auth/register (rota publica)
// =============================================================================
//
// Espelha `registerBodySchema` do backend
// (locamed-backend/src/modules/registration/registration.schema.ts):
// o cadastro cria a empresa e o primeiro administrador. O tenant e o papel
// ("admin") sao sempre definidos pelo servidor — nunca enviados pelo cliente.
// =============================================================================

export const registrationSchema = z
  .object({
    companyName: z
      .string()
      .trim()
      .min(2, 'Informe o nome da empresa')
      .max(255, 'Nome da empresa muito longo'),
    companyDocument: z
      .string()
      .trim()
      .transform((value) => value.replace(/\D/g, ''))
      .refine((value) => value.length === 11 || value.length === 14, {
        message: 'Informe um CPF (11 dígitos) ou CNPJ (14 dígitos)',
      }),
    companyEmail: z
      .string()
      .trim()
      .email('E-mail da empresa inválido')
      .max(255)
      .optional()
      .or(z.literal('')),
    userName: z
      .string()
      .trim()
      .min(2, 'Informe seu nome completo')
      .max(255, 'Nome muito longo'),
    email: z
      .string()
      .trim()
      .email('E-mail inválido')
      .max(255),
    password: z
      .string()
      .min(8, 'Senha deve ter no mínimo 8 caracteres')
      .max(72, 'Senha deve ter no máximo 72 caracteres')
      .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Senha deve conter letras e números'),
    confirmPassword: z.string(),
    phone: z
      .string()
      .trim()
      .max(20, 'Telefone muito longo')
      .optional()
      .or(z.literal('')),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'As senhas não conferem',
    path:    ['confirmPassword'],
  })

export type RegistrationFormValues = z.infer<typeof registrationSchema>

export interface RegisterPayload {
  companyName:     string
  companyDocument: string
  companyEmail?:   string
  userName:        string
  email:           string
  password:        string
  phone?:          string
}

export interface RegistrationResult {
  companyId: string
  userId:    string
  email:     string
}

export function toRegisterPayload(values: RegistrationFormValues): RegisterPayload {
  return {
    companyName:     values.companyName,
    companyDocument: values.companyDocument,
    ...(values.companyEmail ? { companyEmail: values.companyEmail.toLowerCase() } : {}),
    userName:        values.userName,
    email:           values.email.toLowerCase(),
    password:        values.password,
    ...(values.phone ? { phone: values.phone } : {}),
  }
}

export async function registerCompany(
  payload: RegisterPayload,
): Promise<RegistrationResult> {
  const { data } = await api.post<ApiSuccess<RegistrationResult>>(
    '/auth/register',
    payload,
  )
  return data.data
}
