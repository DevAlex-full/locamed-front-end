// =============================================================================
// Availability — Tipos alinhados ao backend (availability.schema.ts)
// =============================================================================
//
// Disponibilidade e uma VISAO SOMENTE LEITURA sobre reservas vigentes e
// bloqueios abertos. Criar/resolver bloqueios e responsabilidade do modulo
// `chair_blocks` (POST/DELETE /chair-blocks), portanto nao existe escrita
// neste modulo.
// =============================================================================

export interface AvailabilityReservation {
  id: string
  chair_id: string
  start_date: string
  end_date: string
  status: string
  client: { name: string }
}

export interface AvailabilityBlock {
  id: string
  chair_id: string
  type: string
  reason: string
  start_date: string
  end_date: string
}

export interface AvailabilityView {
  reservations: AvailabilityReservation[]
  blocks: AvailabilityBlock[]
}

export interface AvailabilityFilters {
  chairId?: string
  start: string
  end: string
}
