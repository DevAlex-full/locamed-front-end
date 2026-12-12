import { api } from '@/shared/api/client'
import type { ApiSuccess, PaginatedResponse } from '@/shared/types'

// =============================================================================
// Audit API — Funcoes tipadas para o backend /audit
// =============================================================================
//
// Rotas (admin e super_admin):
//   GET /audit                            → listagem paginada com filtros
//   GET /audit/entity/:entity/:entityId   → historico de um registro
//
// O DTO usa camelCase (o backend converte o snake_case do Prisma) e os
// filtros de data precisam ser ISO 8601 completos (z.string().datetime()).
// =============================================================================

export const AUDIT_ACTIONS = [
  'CREATE',
  'UPDATE',
  'DELETE',
  'LOGIN',
  'LOGOUT',
  'PAYMENT',
  'CONTRACT',
  'VIEW',
  'EXPORT',
] as const

export type AuditAction = (typeof AUDIT_ACTIONS)[number]

export const AUDIT_ACTION_LABEL: Record<AuditAction, string> = {
  CREATE: 'Criação',
  UPDATE: 'Atualização',
  DELETE: 'Exclusão',
  LOGIN: 'Login',
  LOGOUT: 'Logout',
  PAYMENT: 'Pagamento',
  CONTRACT: 'Contrato',
  VIEW: 'Visualização',
  EXPORT: 'Exportação',
}

export const AUDIT_ACTION_COLOR: Record<AuditAction, string> = {
  CREATE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  UPDATE: 'bg-blue-50 text-blue-700 border-blue-200',
  DELETE: 'bg-red-50 text-red-700 border-red-200',
  LOGIN: 'bg-slate-50 text-slate-600 border-slate-200',
  LOGOUT: 'bg-slate-50 text-slate-600 border-slate-200',
  PAYMENT: 'bg-amber-50 text-amber-700 border-amber-200',
  CONTRACT: 'bg-purple-50 text-purple-700 border-purple-200',
  VIEW: 'bg-slate-50 text-slate-600 border-slate-200',
  EXPORT: 'bg-slate-50 text-slate-600 border-slate-200',
}

export interface AuditLog {
  id: string
  companyId: string
  userId: string | null
  action: AuditAction
  entity: string
  entityId: string | null
  oldValues: Record<string, unknown> | null
  newValues: Record<string, unknown> | null
  ip: string | null
  userAgent: string | null
  createdAt: string
}

export interface AuditFilters {
  action?: AuditAction
  entity?: string
  userId?: string
  entityId?: string
  dateFrom?: string
  dateTo?: string
  page?: number
  limit?: number
}

export async function getAuditLogs(
  filters: AuditFilters = {},
): Promise<PaginatedResponse<AuditLog>> {
  const params = new URLSearchParams()
  if (filters.action) params.set('action', filters.action)
  if (filters.entity) params.set('entity', filters.entity)
  if (filters.userId) params.set('userId', filters.userId)
  if (filters.entityId) params.set('entityId', filters.entityId)
  if (filters.dateFrom) params.set('dateFrom', filters.dateFrom)
  if (filters.dateTo) params.set('dateTo', filters.dateTo)
  if (filters.page) params.set('page', String(filters.page))
  if (filters.limit) params.set('limit', String(filters.limit))

  const { data } = await api.get<PaginatedResponse<AuditLog>>(
    `/audit?${params.toString()}`,
  )
  return data
}

export async function getEntityAuditLogs(
  entity: string,
  entityId: string,
): Promise<AuditLog[]> {
  const { data } = await api.get<ApiSuccess<AuditLog[]>>(
    `/audit/entity/${encodeURIComponent(entity)}/${encodeURIComponent(entityId)}`,
  )
  return data.data
}
