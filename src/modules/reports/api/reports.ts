import { api } from '@/shared/api/client'
import type { ApiSuccess } from '@/shared/types'

// =============================================================================
// Reports API — GET /reports/financial, /reports/occupancy e /reports/financial.csv
// =============================================================================
//
// O periodo usa datas de calendario (YYYY-MM-DD). Sem parametros, o backend
// assume os ultimos 30 dias. O tenant vem do JWT; nunca da query.
// =============================================================================

export interface ReportPeriod {
  from?: string
  to?:   string
}

export interface FinancialReport {
  from:         string
  to:           string
  revenue:      string
  expenses:     string
  balance:      string
  transactions: number
}

export interface OccupancyChair {
  chairId:       string
  code:          string
  reservedDays:  number
  occupancyRate: number
}

export interface OccupancyReport {
  from:   string
  to:     string
  days:   number
  chairs: OccupancyChair[]
}

function toQueryString(period: ReportPeriod): string {
  const params = new URLSearchParams()
  if (period.from) params.set('from', period.from)
  if (period.to)   params.set('to', period.to)
  const query = params.toString()
  return query ? `?${query}` : ''
}

export async function getFinancialReport(period: ReportPeriod): Promise<FinancialReport> {
  const { data } = await api.get<ApiSuccess<FinancialReport>>(
    `/reports/financial${toQueryString(period)}`,
  )
  return data.data
}

export async function getOccupancyReport(period: ReportPeriod): Promise<OccupancyReport> {
  const { data } = await api.get<ApiSuccess<OccupancyReport>>(
    `/reports/occupancy${toQueryString(period)}`,
  )
  return data.data
}

/** Baixa o CSV financeiro do periodo como anexo no navegador. */
export async function downloadFinancialCsv(period: ReportPeriod): Promise<void> {
  const response = await api.get<Blob>(`/reports/financial.csv${toQueryString(period)}`, {
    responseType: 'blob',
  })

  const url = URL.createObjectURL(response.data)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'relatorio-financeiro.csv'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
