import { useState } from 'react'
import { CalendarDays, Loader2 } from 'lucide-react'
import { useAvailability } from '../hooks/useAvailability'
import { useChairs } from '@/modules/chairs/hooks/useChairs'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

// =============================================================================
// AvailabilityPage — Calendario de reservas e bloqueios
// =============================================================================
//
// Visao somente leitura (GET /availability). Para criar ou resolver um
// bloqueio, a acao fica na tela de Bloqueios (/chair-blocks), que e o modulo
// dono da escrita.
// =============================================================================

function toDateInputValue(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export function AvailabilityPage() {
  const [chairId, setChairId] = useState('')
  const [start, setStart] = useState(() => toDateInputValue(new Date()))
  const [end, setEnd] = useState(() =>
    toDateInputValue(new Date(new Date().setDate(new Date().getDate() + 30))),
  )

  const { data: chairsData, isLoading: chairsLoading } = useChairs({ limit: 100 })
  const chairs = chairsData?.data ?? []

  const { data, isLoading, isError } = useAvailability({
    ...(chairId ? { chairId } : {}),
    start,
    end,
  })

  const reservations = data?.reservations ?? []
  const blocks = data?.blocks ?? []
  const isEmpty = !isLoading && !isError && reservations.length === 0 && blocks.length === 0

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Gestão de Disponibilidade</h1>
        <p className="text-muted-foreground">
          Consulte reservas vigentes e bloqueios abertos no período selecionado.
        </p>
      </div>

      <div className="flex gap-4 items-end bg-muted/50 p-4 rounded-lg flex-wrap">
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="availability-chair">Poltrona</label>
          <select
            id="availability-chair"
            className="block w-64 rounded-md border bg-background px-3 py-2 text-sm"
            value={chairId}
            onChange={(e) => setChairId(e.target.value)}
            disabled={chairsLoading}
          >
            <option value="">Todas as poltronas</option>
            {chairs.map(chair => (
              <option key={chair.id} value={chair.id}>
                {chair.code}{chair.model ? ` — ${chair.model}` : ''}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="availability-start">Data Início</label>
          <input
            id="availability-start"
            type="date"
            className="block rounded-md border bg-background px-3 py-2 text-sm"
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="availability-end">Data Fim</label>
          <input
            id="availability-end"
            type="date"
            className="block rounded-md border bg-background px-3 py-2 text-sm"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-12 text-muted-foreground gap-2">
          <Loader2 className="h-5 w-5 animate-spin" /> Carregando disponibilidade...
        </div>
      )}

      {isError && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          Erro ao carregar a disponibilidade.
        </div>
      )}

      {isEmpty && (
        <div className="rounded-md border py-12 text-center text-muted-foreground">
          <CalendarDays className="h-8 w-8 mx-auto mb-2 opacity-50" />
          Nenhuma reserva ou bloqueio encontrado para este período.
        </div>
      )}

      {reservations.length > 0 && (
        <div className="rounded-md border bg-white overflow-hidden">
          <div className="bg-muted/50 px-4 py-3 font-medium text-sm">Reservas vigentes</div>
          <table className="w-full text-sm">
            <thead className="bg-muted/30 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Poltrona</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Início</th>
                <th className="px-4 py-3 font-medium">Fim</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {reservations.map((reservation) => (
                <tr key={reservation.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-mono text-xs">{reservation.chair_id}</td>
                  <td className="px-4 py-3">{reservation.client.name}</td>
                  <td className="px-4 py-3">{format(new Date(reservation.start_date), 'dd/MM/yyyy')}</td>
                  <td className="px-4 py-3">{format(new Date(reservation.end_date), 'dd/MM/yyyy')}</td>
                  <td className="px-4 py-3 capitalize">{reservation.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {blocks.length > 0 && (
        <div className="rounded-md border bg-white overflow-hidden">
          <div className="bg-muted/50 px-4 py-3 font-medium text-sm">Bloqueios abertos</div>
          <table className="w-full text-sm">
            <thead className="bg-muted/30 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Poltrona</th>
                <th className="px-4 py-3 font-medium">Tipo</th>
                <th className="px-4 py-3 font-medium">Início</th>
                <th className="px-4 py-3 font-medium">Fim</th>
                <th className="px-4 py-3 font-medium">Motivo</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {blocks.map((block) => (
                <tr key={block.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-mono text-xs">{block.chair_id}</td>
                  <td className={cn('px-4 py-3 capitalize')}>{block.type}</td>
                  <td className="px-4 py-3">{format(new Date(block.start_date), 'dd/MM/yyyy')}</td>
                  <td className="px-4 py-3">{format(new Date(block.end_date), 'dd/MM/yyyy')}</td>
                  <td className="px-4 py-3">{block.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
