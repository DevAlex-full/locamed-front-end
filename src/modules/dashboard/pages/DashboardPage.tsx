import type { LucideIcon } from 'lucide-react'
import { LayoutDashboard, TrendingUp, Users, Bed, CalendarCheck, Loader2, AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/shared/hooks/useAuth'
import { useDashboardStats } from '../hooks/useDashboardStats'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'

// =============================================================================
// DashboardPage — Executive Operational Hub (Luxury Medical Edition)
// =============================================================================
//
// Design Strategy:
// 1. Zero Fake Data: Use honest empty states if data is missing.
// 2. High Information Density: Focus on operational utility, not "eye candy".
// 3. Clinical Aesthetics: Clean white surfaces on a Clinical Grey background.
//
// Os indicadores vêm de GET /dashboard/stats. Enquanto a requisição está em
// curso, a tela mostra skeletons; em caso de falha, mostra o erro com ação
// de nova tentativa. Nenhum número é inventado quando a API falha.
// =============================================================================

function formatCurrency(value: string): string {
  return new Intl.NumberFormat('pt-BR', {
    style:    'currency',
    currency: 'BRL',
  }).format(Number(value))
}

function formatPercent(value: number): string {
  return `${value.toFixed(1).replace('.', ',')}%`
}

export function DashboardPage() {
  const { user } = useAuth()
  const { data: stats, isLoading, isError, error, refetch, isFetching } = useDashboardStats()

  const firstName = user?.name.split(' ')[0]

  if (isLoading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-3 text-brand-slate">
        <Loader2 className="h-6 w-6 animate-spin" />
        <p className="text-sm font-medium">Carregando indicadores...</p>
      </div>
    )
  }

  if (isError || !stats) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4 text-center">
        <div className="p-3 rounded-md border border-destructive/30 bg-destructive/5">
          <AlertTriangle className="h-6 w-6 text-destructive" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-brand-navy">Não foi possível carregar o dashboard</p>
          <p className="text-xs text-brand-slate max-w-sm">
            {error instanceof Error ? error.message : 'Erro inesperado ao consultar os indicadores.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => { void refetch() }}
          className="rounded-md bg-brand-navy px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-blue"
        >
          Tentar novamente
        </button>
      </div>
    )
  }

  const occupancyRate = stats.chairs.total > 0
    ? (stats.chairs.occupied / stats.chairs.total) * 100
    : 0

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Page Header */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-brand-navy">
            Dashboard Operacional
          </h1>
          {isFetching && <Loader2 className="h-4 w-4 animate-spin text-brand-slate" aria-label="Atualizando" />}
        </div>
        <p className="text-sm text-brand-slate font-medium">
          Bem-vindo de volta{firstName ? `, ${firstName}` : ''}. Aqui está o status atual da sua operação.
        </p>
      </div>

      {/* Executive KPIs Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard
          title="Reservas Ativas"
          value={String(stats.reservations.active)}
          icon={CalendarCheck}
          description={`${stats.reservations.pending} reserva(s) aguardando confirmação`}
        />
        <KpiCard
          title="Clientes Totais"
          value={String(stats.clients)}
          icon={Users}
          description="Base de clientes cadastrados"
        />
        <KpiCard
          title="Frota de Poltronas"
          value={String(stats.chairs.total)}
          icon={Bed}
          description={`${stats.chairs.available} disponível(is) · ${stats.chairs.maintenance} em manutenção`}
        />
        <KpiCard
          title="Taxa de Ocupação"
          value={formatPercent(occupancyRate)}
          icon={TrendingUp}
          description={`${stats.chairs.occupied} poltrona(s) em uso`}
        />
      </div>

      {/* Financeiro */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <FinanceCard title="Recebido" value={formatCurrency(stats.finance.received)} />
        <FinanceCard title="Em aberto" value={formatCurrency(stats.finance.pending)} />
        <FinanceCard title="Vencido" value={formatCurrency(stats.finance.overdue)} tone={stats.finance.overdue !== '0.00' ? 'danger' : 'neutral'} />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity / Action Center */}
        <Card className="lg:col-span-2 border-slate-200 shadow-premium">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold text-brand-navy">Atividade Recente</CardTitle>
                <CardDescription>Últimas movimentações registradas na empresa</CardDescription>
              </div>
              <Badge variant="outline" className="text-[10px]">Tempo Real</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {stats.activity.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-slate-50/50 rounded-md border border-dashed border-slate-200">
                <div className="p-3 bg-white rounded-md border border-slate-200 shadow-premium">
                  <LayoutDashboard className="h-6 w-6 text-brand-slate" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-brand-navy">Nenhuma atividade recente</p>
                  <p className="text-xs text-brand-slate max-w-[240px] mx-auto">
                    Assim que houver novas reservas ou atualizações, elas aparecerão aqui.
                  </p>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {stats.activity.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-brand-navy truncate">
                        {item.entity}{item.entity_id ? ` #${item.entity_id.slice(0, 8)}` : ''}
                      </p>
                      <p className="text-xs text-brand-slate">{item.action}</p>
                    </div>
                    <time
                      dateTime={item.created_at}
                      className="shrink-0 text-xs text-brand-slate"
                    >
                      {new Date(item.created_at).toLocaleString('pt-BR')}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions / Status Panel */}
        <div className="space-y-6">
          <Card className="border-slate-200 shadow-premium">
            <CardHeader className="pb-3">
              <CardTitle className="text-md font-semibold text-brand-navy">Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3">
              <QuickActionBtn label="Nova Reserva" icon={CalendarCheck} to="/reservations" />
              <QuickActionBtn label="Cadastrar Cliente" icon={Users} to="/clients" />
              <QuickActionBtn label="Nova Poltrona" icon={Bed} to="/chairs" />
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-premium bg-brand-navy text-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-md font-semibold text-white">Próximos Vencimentos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {stats.finance.nextDue.length === 0 ? (
                <p className="text-xs text-slate-300">Nenhuma cobrança com vencimento próximo.</p>
              ) : (
                <ul className="space-y-2">
                  {stats.finance.nextDue.map((due) => (
                    <li key={due.id} className="flex items-center justify-between gap-3 text-xs">
                      <span className="text-slate-300">
                        {new Date(due.due_date).toLocaleDateString('pt-BR')}
                      </span>
                      <span className="font-semibold">{formatCurrency(due.amount)}</span>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                to="/financial"
                className="inline-block w-full py-2 px-4 rounded-md bg-brand-blue text-white text-xs font-semibold text-center hover:bg-blue-600 transition-colors shadow-premium"
              >
                Abrir Financeiro
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

// --- Internal Components for Dashboard ---

function KpiCard({ title, value, icon: Icon, description }: {
  title: string;
  value: string;
  icon: LucideIcon;
  description: string;
}) {
  return (
    <Card className="border-slate-200 shadow-premium overflow-hidden group hover:border-brand-blue/50 transition-colors cursor-default">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="p-2 bg-slate-50 rounded-md border border-slate-100 group-hover:bg-brand-blue/10 transition-colors">
            <Icon className="h-5 w-5 text-brand-slate group-hover:text-brand-blue transition-colors" />
          </div>
          <Badge variant="neutral" className="text-[10px] font-medium">Sincronizado</Badge>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-medium text-brand-slate uppercase tracking-wider">{title}</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-brand-navy tracking-tight">{value}</span>
          </div>
          <p className="text-[11px] text-brand-slate/70 mt-2 font-medium">{description}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function FinanceCard({ title, value, tone = 'neutral' }: {
  title: string;
  value: string;
  tone?: 'neutral' | 'danger'
}) {
  return (
    <Card className={`border-slate-200 shadow-premium ${tone === 'danger' ? 'border-destructive/40' : ''}`}>
      <CardContent className="p-6">
        <p className="text-xs font-medium text-brand-slate uppercase tracking-wider">{title}</p>
        <p className={`mt-2 text-2xl font-bold tracking-tight ${tone === 'danger' ? 'text-destructive' : 'text-brand-navy'}`}>
          {value}
        </p>
      </CardContent>
    </Card>
  )
}

function QuickActionBtn({ label, icon: Icon, to }: { label: string; icon: LucideIcon; to: string }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 w-full p-3 rounded-md border border-slate-100 bg-white text-sm font-medium text-brand-slate hover:text-brand-navy hover:bg-slate-50 hover:border-slate-200 transition-all shadow-premium group"
    >
      <div className="p-1.5 bg-slate-50 rounded-sm group-hover:bg-white transition-colors border border-transparent group-hover:border-slate-100">
        <Icon className="h-4 w-4" />
      </div>
      {label}
    </Link>
  )
}
