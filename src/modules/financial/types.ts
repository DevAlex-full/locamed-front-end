// =============================================================================
// Financial — Tipos alinhados ao backend (financial.schema.ts)
// =============================================================================
//
// Dinheiro trafega como STRING decimal ("250.00"): o backend usa Decimal no
// banco e valida o valor com /^\d+(\.\d{1,2})?$/. Nunca enviar number.
// `paid_at` e definido pelo servidor na transicao para `paid`; o cliente so
// escolhe o proximo status (o schema do backend e estrito e rejeita paidAt).
// =============================================================================

export const TRANSACTION_TYPES = ['charge', 'refund', 'commission_payment'] as const
export type TransactionType = (typeof TRANSACTION_TYPES)[number]

export const TRANSACTION_STATUSES = [
  'pending',
  'processing',
  'paid',
  'failed',
  'refunded',
  'cancelled',
] as const
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number]

export interface FinancialTransaction {
  id: string
  company_id: string
  reservation_id: string
  type: TransactionType
  amount: string
  status: TransactionStatus
  payment_method: string | null
  asaas_id: string | null
  asaas_link: string | null
  due_date: string
  paid_at: string | null
  description: string
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface CreateFinancialTransactionData {
  reservationId: string
  type: TransactionType
  amount: string
  paymentMethod?: string
  dueDate: string
  description: string
  metadata?: Record<string, unknown>
}

export interface FinancialTransactionFilters {
  status?: TransactionStatus
  type?: TransactionType
  reservationId?: string
}
