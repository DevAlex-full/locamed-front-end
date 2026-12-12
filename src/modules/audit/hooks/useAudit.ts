import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { getAuditLogs, getEntityAuditLogs, type AuditFilters, type AuditLog } from '../api/audit'
import type { PaginatedResponse } from '@/shared/types'

export const auditKeys = {
  all: ['audit'] as const,
  list: (filters: AuditFilters) => [...auditKeys.all, 'list', filters] as const,
  entity: (entity: string, entityId: string) =>
    [...auditKeys.all, 'entity', entity, entityId] as const,
}

export function useAuditLogs(
  filters: AuditFilters = {},
): UseQueryResult<PaginatedResponse<AuditLog>> {
  return useQuery({
    queryKey: auditKeys.list(filters),
    queryFn: () => getAuditLogs(filters),
  })
}

export function useEntityAuditLogs(entity: string | null, entityId: string | null) {
  return useQuery({
    queryKey: auditKeys.entity(entity ?? '', entityId ?? ''),
    queryFn: () => getEntityAuditLogs(entity!, entityId!),
    enabled: Boolean(entity && entityId),
  })
}
