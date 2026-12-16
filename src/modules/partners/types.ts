// =============================================================================
// Partners — Tipos alinhados ao backend (partner.schema.ts)
// =============================================================================
//
// `commission_rate` trafega como string decimal (o backend usa Decimal) e o
// DTO usa snake_case, igual ao Prisma. O filtro de listagem aceita `active`
// e `type`; o nome e busca textual nao existem na API (nao ha parametro
// `name` no schema do backend).
// =============================================================================

export const PARTNER_TYPES = ['medical', 'clinic'] as const
export type PartnerType = (typeof PARTNER_TYPES)[number]

export const PARTNER_TYPE_LABEL: Record<PartnerType, string> = {
  medical: 'Médico',
  clinic: 'Clínica',
}

export interface Partner {
  id: string
  company_id: string
  user_id: string
  type: PartnerType
  name: string
  specialty: string | null
  referral_code: string
  commission_rate: string
  active: boolean
  deleted_at: string | null
  created_at: string
  updated_at: string
}

export interface CreatePartnerData {
  name: string
  type: PartnerType
  specialty?: string
  referral_code: string
  active?: boolean
}

// A taxa nasce no servidor (10%). Somente o ajuste administrativo (PATCH) pode
// altera-la; ela nao faz parte do contrato de criacao (AUD-BE-01).
export type UpdatePartnerData = Partial<CreatePartnerData> & {
  commission_rate?: number
}

export interface PartnerFilters {
  page?: number
  limit?: number
  active?: boolean
  type?: PartnerType
}
