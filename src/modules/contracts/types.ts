// Espelha o modelo Contract retornado pelo backend (campos snake_case do Prisma).
export interface Contract {
  id: string
  company_id: string
  reservation_id: string
  version: number
  storage_url: string
  signed_at: string | null
  signed_by: string | null
  signature_ip: string | null
  created_at: string
  updated_at: string
}

// O backend calcula a versao (max+1 da reserva) e valida que `storageUrl` e o
// path devolvido por POST /documents. Nenhum dos dois vem do formulario.
export interface CreateContractData {
  reservationId: string
  storageUrl: string
}

export interface UpdateContractData {
  signedAt?: string
  signedBy?: string
  signatureIp?: string
  notes?: string
}

// O tenant nunca e filtro: o backend usa o companyId do JWT.
export interface ContractFilters {
  reservationId?: string
  page?: number
}
