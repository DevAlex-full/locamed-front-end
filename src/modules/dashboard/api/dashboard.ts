import { api } from '@/shared/api/client'
import type { ApiSuccess } from '@/shared/types'

// =============================================================================
// Dashboard API — GET /dashboard/stats do backend
// =============================================================================
//
// Espelha o `DashboardStats` do backend:
//   locamed-backend/src/modules/dashboard/dashboard.service.ts
// Valores monetarios chegam como string decimal ("250.00").
// =============================================================================

export interface DashboardChairs {
  total:       number
  available:   number
  occupied:    number
  maintenance: number
}

export interface DashboardReservations {
  pending: number
  active:  number
}

export interface DashboardNextDue {
  id:             string
  reservation_id: string
  amount:         string
  due_date:       string
}

export interface DashboardFinance {
  received: string
  pending:  string
  overdue:  string
  nextDue:  DashboardNextDue[]
}

export interface DashboardActivity {
  id:         string
  action:     string
  entity:     string
  entity_id:  string | null
  created_at: string
}

export interface DashboardStats {
  clients:      number
  chairs:       DashboardChairs
  reservations: DashboardReservations
  finance:      DashboardFinance
  activity:     DashboardActivity[]
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const { data } = await api.get<ApiSuccess<DashboardStats>>('/dashboard/stats')
  return data.data
}
