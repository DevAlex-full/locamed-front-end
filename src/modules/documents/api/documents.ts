import { api } from '@/shared/api/client'
import type { ApiSuccess } from '@/shared/types'

// =============================================================================
// Documents API — upload e download de arquivos no Supabase Storage
// =============================================================================
//
// POST /documents aceita multipart no campo `file` (PDF, PNG ou JPG, ate 5MB).
// A resposta traz o `path` (`{company_id}/{document_id}`) usado como
// `storageUrl` na criacao de contratos.
//
// O download e feito por GET /documents/:id/download, que redireciona para uma
// URL assinada de curta duracao — o bucket nunca fica publico.
// =============================================================================

export interface DocumentDto {
  id:       string
  path:     string
  fileName: string
  size:     number
  mimeType: string
}

const ALLOWED_MIME_TYPES = ['application/pdf', 'image/png', 'image/jpeg']
export const MAX_DOCUMENT_SIZE_BYTES = 5 * 1024 * 1024

export function validateDocumentFile(file: File): string | null {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return 'Tipo de arquivo não permitido. Use PDF, PNG ou JPG.'
  }
  if (file.size === 0) {
    return 'Arquivo vazio.'
  }
  if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
    return 'Arquivo maior que 5MB.'
  }
  return null
}

export async function uploadDocument(file: File): Promise<DocumentDto> {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await api.post<ApiSuccess<DocumentDto>>('/documents', formData, {
    // O client usa JSON por padrao; com FormData o Content-Type precisa ser
    // removido para o navegador definir multipart/form-data COM o boundary.
    // Definir o header manualmente sem boundary quebraria o parse no Fastify.
    headers: { 'Content-Type': undefined },
  })
  return data.data
}

/** Extrai o documentId de um path `{company_id}/{document_id}`. */
export function documentIdFromPath(path: string): string | null {
  const separator = path.lastIndexOf('/')
  if (separator === -1) return null
  return path.slice(separator + 1)
}
