import { api } from '@/shared/api/client'

// =============================================================================
// Download de documentos — GET /documents/:id/download
// =============================================================================
//
// O backend responde 302 para uma URL assinada de curta duracao. O Axios segue
// o redirecionamento e devolve o binario; o navegador recebe um object URL
// temporario, revogado logo apos o download.
// =============================================================================

export async function downloadDocument(id: string): Promise<void> {
  const response = await api.get<Blob>(`/documents/${id}/download`, {
    responseType: 'blob',
  })

  const blob = response.data
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `documento-${id}`
  anchor.target = '_blank'
  anchor.rel = 'noopener noreferrer'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
