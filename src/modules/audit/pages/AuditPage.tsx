import { Fragment, useState } from 'react'
import { ChevronLeft, ChevronRight, Clock, Loader2, ScrollText } from 'lucide-react'
import { useAuditLogs } from '../hooks/useAudit'
import {
  AUDIT_ACTIONS,
  AUDIT_ACTION_COLOR,
  AUDIT_ACTION_LABEL,
  type AuditAction,
  type AuditFilters,
  type AuditLog,
} from '../api/audit'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent } from '@/components/ui/Card'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/Table'
import { Badge } from '@/components/ui/Badge'

// =============================================================================
// AuditPage — Historico de operacoes auditadas (GET /audit)
// =============================================================================
//
// Visivel apenas para admin e super_admin (mesma regra do backend).
// O filtro de data e enviado em ISO 8601 completo, como exige o schema.
// =============================================================================

interface DateRange {
  from: string
  to: string
}

function toIsoStart(date: string): string | undefined {
  if (!date) return undefined
  const parsed = new Date(`${date}T00:00:00.000Z`)
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString()
}

function toIsoEnd(date: string): string | undefined {
  if (!date) return undefined
  const parsed = new Date(`${date}T23:59:59.999Z`)
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString()
}

function formatDateTime(value: string): string {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return '—'
  return parsed.toLocaleString('pt-BR')
}

function JsonBlock({ title, value }: { title: string; value: Record<string, unknown> | null }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">{title}</p>
      {value === null ? (
        <p className="text-xs text-muted-foreground">—</p>
      ) : (
        <pre className="text-[11px] leading-relaxed bg-slate-50 border rounded-sm p-2 overflow-auto max-h-48 whitespace-pre-wrap break-all">
          {JSON.stringify(value, null, 2)}
        </pre>
      )}
    </div>
  )
}

export function AuditPage() {
  const [action, setAction] = useState<AuditAction | ''>('')
  const [entity, setEntity] = useState('')
  const [userId, setUserId] = useState('')
  const [entityId, setEntityId] = useState('')
  const [dateRange, setDateRange] = useState<DateRange>({ from: '', to: '' })
  const [page, setPage] = useState(1)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const limit = 20

  const filters: AuditFilters = {
    ...(action ? { action } : {}),
    ...(entity ? { entity } : {}),
    ...(userId ? { userId } : {}),
    ...(entityId ? { entityId } : {}),
    ...(toIsoStart(dateRange.from) ? { dateFrom: toIsoStart(dateRange.from)! } : {}),
    ...(toIsoEnd(dateRange.to) ? { dateTo: toIsoEnd(dateRange.to)! } : {}),
    page,
    limit,
  }

  const { data, isLoading, isError } = useAuditLogs(filters)
  const logs = data?.data ?? []
  const meta = data?.meta

  const resetPage = () => setPage(1)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Auditoria</h1>
          <p className="text-sm text-slate-500 mt-1">
            Histórico de operações realizadas na empresa.
          </p>
        </div>
        {meta && (
          <span className="text-xs text-muted-foreground">{meta.total} registro(s)</span>
        )}
      </div>

      <Card className="border-slate-200 shadow-premium">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Ação</span>
              <select
                className="block w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
                value={action}
                onChange={(e) => {
                  const value = e.target.value
                  setAction(value ? (value as AuditAction) : '')
                  resetPage()
                }}
              >
                <option value="">Todas</option>
                {AUDIT_ACTIONS.map(item => (
                  <option key={item} value={item}>{AUDIT_ACTION_LABEL[item]}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Entidade</span>
              <Input
                placeholder="ex.: reservations"
                value={entity}
                onChange={(e) => { setEntity(e.target.value); resetPage() }}
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">ID da entidade</span>
              <Input
                placeholder="UUID"
                value={entityId}
                onChange={(e) => { setEntityId(e.target.value); resetPage() }}
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Usuário</span>
              <Input
                placeholder="UUID do usuário"
                value={userId}
                onChange={(e) => { setUserId(e.target.value); resetPage() }}
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">De</span>
              <Input
                type="date"
                value={dateRange.from}
                onChange={(e) => { setDateRange(prev => ({ ...prev, from: e.target.value })); resetPage() }}
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Até</span>
              <Input
                type="date"
                value={dateRange.to}
                onChange={(e) => { setDateRange(prev => ({ ...prev, to: e.target.value })); resetPage() }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200 shadow-premium">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data/Hora</TableHead>
                <TableHead>Ação</TableHead>
                <TableHead>Entidade</TableHead>
                <TableHead>Registro</TableHead>
                <TableHead>Usuário</TableHead>
                <TableHead>IP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-20 text-slate-400">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-3 text-slate-300" />
                    Carregando auditoria...
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && isError && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-20 text-destructive">
                    Erro ao carregar os registros de auditoria.
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && !isError && logs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-20">
                    <Clock className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 text-sm">Nenhum registro encontrado para os filtros aplicados.</p>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && !isError && logs.map((log: AuditLog) => (
                <Fragment key={log.id}>
                  <TableRow
                    className="cursor-pointer hover:bg-muted/40"
                    onClick={() => setExpandedId(prev => (prev === log.id ? null : log.id))}
                  >
                    <TableCell className="text-xs text-slate-600 whitespace-nowrap">{formatDateTime(log.createdAt)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn('rounded-sm', AUDIT_ACTION_COLOR[log.action])}>
                        {AUDIT_ACTION_LABEL[log.action]}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{log.entity}</TableCell>
                    <TableCell className="font-mono text-xs text-slate-500">{log.entityId ?? '—'}</TableCell>
                    <TableCell className="font-mono text-xs text-slate-500">{log.userId ?? 'sistema'}</TableCell>
                    <TableCell className="text-xs text-slate-500">{log.ip ?? '—'}</TableCell>
                  </TableRow>
                  {expandedId === log.id && (
                    <TableRow>
                      <TableCell colSpan={6} className="bg-muted/20">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-2">
                          <JsonBlock title="Valores anteriores" value={log.oldValues} />
                          <JsonBlock title="Valores novos" value={log.newValues} />
                        </div>
                        {log.userAgent && (
                          <p className="text-[10px] text-muted-foreground mt-2 break-all">User-Agent: {log.userAgent}</p>
                        )}
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs font-medium text-slate-500 px-2">
          <span>Página {meta.page} de {meta.totalPages} ({meta.total} registros)</span>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="h-8 px-2"
              aria-label="Página anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPage(p => Math.min(meta.totalPages, p + 1))}
              disabled={page >= meta.totalPages}
              className="h-8 px-2"
              aria-label="Próxima página"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <ScrollText className="h-4 w-4" />
        Clique em uma linha para ver os valores anteriores e novos do registro.
      </p>
    </div>
  )
}
