// =============================================================================
// Commissions — Tipos alinhados ao backend (commission.schema.ts)
// =============================================================================
//
// O VALOR da comissao nao e informado pelo cliente: o backend calcula a partir
// do valor final da reserva e da taxa do parceiro. O body de criacao aceita
// apenas partnerId/reservationId/notes (camelCase) e o status segue o enum
// Prisma em minusculas: pending/approved/paid/cancelled.
// =============================================================================

export const COMMISSION_STATUSES = ['pending', 'approved', 'paid', 'cancelled'] as const
export type CommissionStatus = (typeof COMMISSION_STATUSES)[number]

export const COMMISSION_STATUS_LABEL: Record<CommissionStatus, string> = {
  pending: 'Pendente',
  approved: 'Aprovada',
  paid: 'Paga',
  cancelled: 'Cancelada',
}

export interface Commission {
  id: string
  company_id: string
  partner_id: string
  reservation_id: string
  amount: string
  percentage: string
  status: CommissionStatus
  paid_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface CreateCommissionData {
  partnerId: string
  reservationId: string
  notes?: string
}

export interface CommissionFilters {
  page?: number
  limit?: number
  status?: CommissionStatus
  partnerId?: string
}
