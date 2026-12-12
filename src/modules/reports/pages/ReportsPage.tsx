import { useState } from 'react'
import { BarChart3, Download, Loader2, AlertCircle, TrendingUp, TrendingDown, Scale } from 'lucide-react'
import { toast } from 'sonner'
import { useFinancialReport, useOccupancyReport } from '../hooks/useReports'
import { downloadFinancialCsv, type ReportPeriod } from '../api/reports'
import { getApiErrorMessage } from '@/shared/api/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent } from '@/components/ui/Card'

// =============================================================================
// ReportsPage — relatorios financeiro e de ocupacao
// =============================================================================
//
// Periodo aplicado por competencia de vencimento. O download CSV usa a mesma
// empresa (JWT) e o mesmo periodo aplicado na tela.
// =============================================================================

function formatCurrency(value: string): string {
  return new Intl.NumberFormat('pt-BR', {
    style:    'currency',
    currency: 'BRL',
  }).format(Number(value))
}

function formatPercent(value: number): string {
  return `${value.toFixed(2).replace('.', ',')}%`
}

export function ReportsPage() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [applied, setApplied] = useState<ReportPeriod>({})
  const [isDownloading, setIsDownloading] = useState(false)

  const period = applied
  const financial = useFinancialReport(period)
  const occupancy = useOccupancyReport(period)

  function applyPeriod() {
    if (from && to && from > to) {
      toast.error('A data inicial deve ser anterior ou igual à data final.')
      return
    }
    setApplied({ ...(from ? { from } : {}), ...(to ? { to } : {}) })
  }

  async function handleDownload() {
    setIsDownloading(true)
    try {
      await downloadFinancialCsv(period)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setIsDownloading(false)
    }
  }

  const revenue = financial.data?.revenue
  const expenses = financial.data?.expenses
  const balance = financial.data?.balance

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-brand-navy">Relatórios</h1>
        <p className="text-sm text-brand-slate font-medium">
          Desempenho financeiro e ocupação de poltronas por período de vencimento.
        </p>
      </div>

      <Card className="border-slate-200 shadow-premium">
        <CardContent className="p-6 flex flex-col gap-4 md:flex-row md:items-end">
          <div className="space-y-1">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              De
            </label>
            <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value) }} />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Até
            </label>
            <Input type="date" value={to} onChange={(e) => { setTo(e.target.value) }} />
          </div>
          <Button variant="primary" onClick={applyPeriod} disabled={financial.isFetching}>
            {financial.isFetching ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Carregando...
              </span>
            ) : (
              'Aplicar Período'
            )}
          </Button>
          <Button
            variant="ghost"
            onClick={() => { void handleDownload() }}
            disabled={isDownloading}
            className="md:ml-auto"
          >
            {isDownloading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Baixando...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Exportar CSV
              </span>
            )}
          </Button>
        </CardContent>
      </Card>

      {financial.isError && (
        <div className="flex items-center gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-4">
          <AlertCircle className="h-5 w-5 text-destructive" />
          <p className="text-sm text-destructive">
            {financial.error instanceof Error
              ? financial.error.message
              : 'Erro ao carregar o relatório financeiro.'}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SummaryCard
          title="Receitas"
          value={revenue !== undefined ? formatCurrency(revenue) : '—'}
          icon={TrendingUp}
        />
        <SummaryCard
          title="Despesas"
          value={expenses !== undefined ? formatCurrency(expenses) : '—'}
          icon={TrendingDown}
        />
        <SummaryCard
          title="Saldo"
          value={balance !== undefined ? formatCurrency(balance) : '—'}
          icon={Scale}
        />
      </div>

      <Card className="border-slate-200 shadow-premium">
        <CardContent className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-brand-slate" />
              <h2 className="text-base font-semibold text-brand-navy">Ocupação por Poltrona</h2>
            </div>
            {occupancy.data && (
              <span className="text-xs text-brand-slate">
                {occupancy.data.days} dia(s) no período
              </span>
            )}
          </div>

          {occupancy.isLoading ? (
            <div className="flex h-32 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-brand-slate" />
            </div>
          ) : occupancy.isError ? (
            <div className="flex items-center gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-4">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <p className="text-sm text-destructive">
                {occupancy.error instanceof Error
                  ? occupancy.error.message
                  : 'Erro ao carregar o relatório de ocupação.'}
              </p>
            </div>
          ) : (occupancy.data?.chairs.length ?? 0) === 0 ? (
            <p className="py-10 text-center text-sm text-brand-slate">
              Nenhuma reserva confirmada no período selecionado.
            </p>
          ) : (
            <div className="overflow-hidden rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Poltrona</th>
                    <th className="px-4 py-3 text-right font-medium">Dias Reservados</th>
                    <th className="px-4 py-3 text-right font-medium">Taxa de Ocupação</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {occupancy.data?.chairs.map((chair) => (
                    <tr key={chair.chairId}>
                      <td className="px-4 py-3 font-medium text-brand-navy">{chair.code}</td>
                      <td className="px-4 py-3 text-right">{chair.reservedDays}</td>
                      <td className="px-4 py-3 text-right">{formatPercent(chair.occupancyRate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function SummaryCard({ title, value, icon: Icon }: { title: string; value: string; icon: typeof TrendingUp }) {
  return (
    <Card className="border-slate-200 shadow-premium">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-brand-slate">
          <Icon className="h-4 w-4" />
          {title}
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight text-brand-navy">{value}</p>
      </CardContent>
    </Card>
  )
}
