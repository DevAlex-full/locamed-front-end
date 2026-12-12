import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import {
  getFinancialReport,
  getOccupancyReport,
  type FinancialReport,
  type OccupancyReport,
  type ReportPeriod,
} from '../api/reports'

// =============================================================================
// useReports — relatorios da empresa autenticada
// =============================================================================

export const reportsKeys = {
  all:        () => ['reports'] as const,
  financial:  (period: ReportPeriod) => ['reports', 'financial', period] as const,
  occupancy:  (period: ReportPeriod) => ['reports', 'occupancy', period] as const,
}

export function useFinancialReport(
  period: ReportPeriod,
): UseQueryResult<FinancialReport> {
  return useQuery({
    queryKey: reportsKeys.financial(period),
    queryFn:  () => getFinancialReport(period),
  })
}

export function useOccupancyReport(
  period: ReportPeriod,
): UseQueryResult<OccupancyReport> {
  return useQuery({
    queryKey: reportsKeys.occupancy(period),
    queryFn:  () => getOccupancyReport(period),
  })
}
