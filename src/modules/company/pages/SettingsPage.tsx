import { useEffect, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { AlertCircle, Loader2, Settings } from 'lucide-react'
import { useCurrentCompany, useUpdateCompany } from '../hooks/useCompany'
import { companyFormSchema, type CompanyFormValues } from '../api/company'
import { getApiErrorMessage } from '@/shared/api/client'
import { useAuth } from '@/shared/hooks/useAuth'
import { isAdmin } from '@/shared/types'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'

// =============================================================================
// SettingsPage — dados e configuracoes da empresa
// =============================================================================
//
// Somente admin/super_admin pode salvar (o backend tambem bloqueia). O PATCH de
// settings e um merge: as chaves nao enviadas permanecem como estao.
// =============================================================================

export function SettingsPage() {
  const { user } = useAuth()
  const canEdit = isAdmin(user)
  const { data: company, isLoading, isError, error } = useCurrentCompany()
  const updateMutation = useUpdateCompany()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<CompanyFormValues>({
    resolver:      zodResolver(companyFormSchema),
    defaultValues: {
      name:     '',
      email:    '',
      phone:    '',
      settings: {
        emailNotifications:   false,
        reservationReminders: false,
        defaultRentalDays:    1,
        contractNotes:        '',
      },
    },
  })

  useEffect(() => {
    if (!company) return
    reset({
      name:  company.name,
      email: company.email,
      phone: company.phone ?? '',
      settings: {
        emailNotifications:   company.settings.emailNotifications ?? false,
        reservationReminders: company.settings.reservationReminders ?? false,
        defaultRentalDays:    company.settings.defaultRentalDays ?? 1,
        contractNotes:        company.settings.contractNotes ?? '',
      },
    })
  }, [company, reset])

  const onSubmit = async (values: CompanyFormValues) => {
    try {
      await updateMutation.mutateAsync({
        name:  values.name,
        email: values.email,
        phone: values.phone ? values.phone : null,
        settings: {
          emailNotifications:   values.settings.emailNotifications ?? false,
          reservationReminders: values.settings.reservationReminders ?? false,
          ...(values.settings.defaultRentalDays !== undefined
            ? { defaultRentalDays: values.settings.defaultRentalDays }
            : {}),
          contractNotes: values.settings.contractNotes ?? '',
        },
      })
      toast.success('Configurações salvas com sucesso.')
    } catch (submitError) {
      toast.error(getApiErrorMessage(submitError))
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-slate" />
      </div>
    )
  }

  if (isError || !company) {
    return (
      <div className="flex items-center gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-6">
        <AlertCircle className="h-5 w-5 text-destructive" />
        <p className="text-sm text-destructive">
          {error instanceof Error ? error.message : 'Erro ao carregar os dados da empresa.'}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="h-6 w-6 text-brand-slate" />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-navy">Configurações</h1>
          <p className="text-sm text-brand-slate">
            Dados cadastrais e preferências operacionais da empresa.
          </p>
        </div>
      </div>

      {!canEdit && (
        <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-brand-slate">
          Apenas administradores podem alterar as configurações da empresa.
        </div>
      )}

      <form className="space-y-6" onSubmit={(event) => { void handleSubmit(onSubmit)(event) }} noValidate>
        <Card className="border-slate-200 shadow-premium">
          <CardHeader>
            <CardTitle className="text-lg">Dados da Empresa</CardTitle>
            <CardDescription>
              Documento e plano são definidos no cadastro e não podem ser alterados aqui.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field label="Nome" error={errors.name?.message}>
              <Input {...register('name')} disabled={!canEdit} />
            </Field>
            <Field label="E-mail" error={errors.email?.message}>
              <Input type="email" {...register('email')} disabled={!canEdit} />
            </Field>
            <Field label="Telefone" error={errors.phone?.message}>
              <Input {...register('phone')} disabled={!canEdit} />
            </Field>
            <Field label="Documento">
              <Input value={company.document} disabled readOnly />
            </Field>
            <Field label="Plano">
              <Input value={company.plan} disabled readOnly />
            </Field>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-premium">
          <CardHeader>
            <CardTitle className="text-lg">Preferências Operacionais</CardTitle>
            <CardDescription>
              As alterações são aplicadas por merge e não apagam outras configurações.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <label className="flex items-center gap-3 text-sm text-brand-navy">
              <input type="checkbox" {...register('settings.emailNotifications')} disabled={!canEdit} />
              Receber notificações por e-mail
            </label>
            <label className="flex items-center gap-3 text-sm text-brand-navy">
              <input type="checkbox" {...register('settings.reservationReminders')} disabled={!canEdit} />
              Lembretes de reserva
            </label>
            <Field
              label="Prazo padrão de locação (dias)"
              error={errors.settings?.defaultRentalDays?.message}
            >
              <Input
                type="number"
                min={1}
                max={365}
                {...register('settings.defaultRentalDays')}
                disabled={!canEdit}
              />
            </Field>
            <Field label="Observações padrão do contrato" error={errors.settings?.contractNotes?.message}>
              <textarea
                className="w-full rounded-md border bg-background px-3 py-2 text-sm min-h-[120px]"
                {...register('settings.contractNotes')}
                disabled={!canEdit}
              />
            </Field>
          </CardContent>
        </Card>

        {canEdit && (
          <div className="flex justify-end">
            <Button variant="primary" type="submit" disabled={updateMutation.isPending || !isDirty}>
              {updateMutation.isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Salvando...
                </span>
              ) : (
                'Salvar Configurações'
              )}
            </Button>
          </div>
        )}
      </form>
    </div>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      {children}
      {error && <p className="text-[11px] text-destructive font-medium">{error}</p>}
    </div>
  )
}
