import { useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  FileText,
  Plus,
  CheckCircle2,
  Clock,
  ExternalLink,
  AlertCircle,
  X,
} from 'lucide-react'
import { useContracts, useCreateContract, useSignContract } from '../hooks/useContracts'
import { type ContractFilters } from '../types'
import { toast } from 'sonner'
import { getApiErrorMessage } from '@/shared/api/client'
import {
  uploadDocument,
  validateDocumentFile,
  documentIdFromPath,
} from '@/modules/documents/api/documents'
import { downloadDocument } from '@/modules/documents/api/download'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

// =============================================================================
// ContractsPage — Contratos de reserva com upload real de documento
// =============================================================================
//
// Fluxo de criacao:
//   1. o usuario informa a reserva e escolhe o PDF/imagem do contrato;
//   2. o arquivo sobe em POST /documents, que devolve o `path`;
//   3. o contrato e criado em POST /contracts com `storageUrl = path`.
//
// Nao existe mais URL mock: o backend valida que o documento existe no bucket
// da empresa antes de aceitar o contrato.
// =============================================================================

export default function ContractsPage() {
  const [filters, setFilters] = useState<ContractFilters>({ page: 1 })
  const page = filters.page || 1
  const limit = 20

  const { data, isLoading, isError } = useContracts(filters, page, limit)
  const { mutateAsync: createContract, isPending: isCreating } = useCreateContract()
  const { mutate: signContract, isPending: isSigning } = useSignContract()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [reservationId, setReservationId] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handlePageChange = (newPage: number) => {
    setFilters(f => ({ ...f, page: newPage }))
  }

  function openModal() {
    setReservationId('')
    setFile(null)
    setFormError(null)
    setIsModalOpen(true)
  }

  async function handleCreate() {
    setFormError(null)
    const trimmedReservation = reservationId.trim()
    if (!trimmedReservation) {
      setFormError('Informe o UUID da reserva.')
      return
    }
    if (!file) {
      setFormError('Selecione o arquivo do contrato (PDF, PNG ou JPG).')
      return
    }
    const fileError = validateDocumentFile(file)
    if (fileError) {
      setFormError(fileError)
      return
    }

    try {
      const document = await uploadDocument(file)
      await createContract({
        reservationId: trimmedReservation,
        storageUrl:    document.path,
      })
      toast.success('Contrato gerado com sucesso')
      setIsModalOpen(false)
    } catch (error) {
      setFormError(getApiErrorMessage(error))
    }
  }

  async function handleDownload(storagePath: string) {
    const documentId = documentIdFromPath(storagePath)
    if (!documentId) {
      toast.error('Caminho de documento inválido.')
      return
    }
    setDownloadingId(storagePath)
    try {
      await downloadDocument(documentId)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setDownloadingId(null)
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <h2 className="text-xl font-semibold">Erro ao carregar contratos</h2>
        <p className="text-muted-foreground">Tente atualizar a página ou contate o suporte.</p>
      </div>
    )
  }

  const contracts = data?.data ?? []
  const total = data?.meta.total ?? 0
  const totalPages = data?.meta.totalPages ?? 1

  return (
    <div className="flex h-full flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Contratos</h1>
          <p className="text-muted-foreground">Gerencie a documentação e assinaturas de reservas.</p>
        </div>
        <button
          onClick={openModal}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Novo Contrato
        </button>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              placeholder="Filtrar por Reserva (UUID)..."
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              value={filters.reservationId || ''}
              onChange={(e) => setFilters(f => ({ ...f, reservationId: e.target.value, page: 1 }))}
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-md border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Contrato</th>
                <th className="px-4 py-3 text-left font-medium">Reserva</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Data Assinatura</th>
                <th className="px-4 py-3 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {contracts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="h-24 text-center text-muted-foreground">
                    Nenhum contrato encontrado.
                  </td>
                </tr>
              ) : (
                contracts.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">v{c.version}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{c.reservation_id}</td>
                    <td className="px-4 py-3">
                      {c.signed_at ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                          <CheckCircle2 className="h-3 w-3" /> Assinado
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                          <Clock className="h-3 w-3" /> Pendente
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {c.signed_at ? new Date(c.signed_at).toLocaleDateString('pt-BR') : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => { void handleDownload(c.storage_url) }}
                          disabled={downloadingId === c.storage_url}
                          className="p-2 hover:bg-accent rounded-md text-muted-foreground hover:text-foreground disabled:opacity-50"
                          title="Visualizar documento"
                        >
                          {downloadingId === c.storage_url
                            ? <Loader2 className="h-4 w-4 animate-spin" />
                            : <ExternalLink className="h-4 w-4" />}
                        </button>
                        {!c.signed_at && (
                          <button
                            onClick={() => {
                              const notes = prompt('Notas da assinatura:');
                              signContract({
                                id: c.id,
                                data: {
                                  signedAt: new Date().toISOString(),
                                  signedBy: 'Sistema/Cliente',
                                  notes:    notes || undefined,
                                },
                              }, {
                                onSuccess: () => toast.success('Contrato assinado com sucesso'),
                                onError:   (error) => toast.error(getApiErrorMessage(error)),
                              })
                            }}
                            disabled={isSigning}
                            className="p-2 hover:bg-accent rounded-md text-primary hover:text-primary-foreground"
                            title="Assinar Contrato"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-2">
          <p className="text-xs text-muted-foreground">
            Mostrando {contracts.length} de {total} contratos
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1}
              className="p-1.5 rounded-md border bg-background hover:bg-accent disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-medium">Página {page} de {totalPages}</span>
            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages}
              className="p-1.5 rounded-md border bg-background hover:bg-accent disabled:opacity-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-md border bg-background p-6 shadow-lg space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold">Novo Contrato</h2>
                <p className="text-xs text-muted-foreground">
                  Envie o documento e vincule à reserva.
                </p>
              </div>
              <button
                onClick={() => { setIsModalOpen(false) }}
                className="p-1 rounded-md hover:bg-accent"
                aria-label="Fechar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-destructive" />
                <p className="text-xs text-destructive font-medium">{formError}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                UUID da Reserva
              </label>
              <Input
                value={reservationId}
                onChange={(e) => { setReservationId(e.target.value) }}
                placeholder="00000000-0000-0000-0000-000000000000"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Documento (PDF, PNG ou JPG, até 5MB)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,image/png,image/jpeg"
                onChange={(e) => { setFile(e.target.files?.[0] ?? null) }}
                className="w-full text-sm"
              />
              {file && (
                <p className="text-xs text-muted-foreground">
                  {file.name} · {(file.size / 1024).toFixed(0)} KB
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => { setIsModalOpen(false) }} disabled={isCreating}>
                Cancelar
              </Button>
              <Button
                variant="primary"
                onClick={() => { void handleCreate() }}
                disabled={isCreating}
              >
                {isCreating ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Enviando...
                  </span>
                ) : (
                  'Criar Contrato'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
