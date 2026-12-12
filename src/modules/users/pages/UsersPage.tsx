import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { AlertCircle, Loader2, Plus, Search, X } from 'lucide-react'
import {
  useUsers,
  useCreateUser,
  useUpdateUser,
} from '../hooks/useUsers'
import {
  createUserSchema,
  roleLabels,
  creatableRoles,
  type CreateUserFormValues,
} from '../api/users'
import { getApiErrorMessage } from '@/shared/api/client'
import { useAuth } from '@/shared/hooks/useAuth'
import { UserRoles, type UserRole } from '@/shared/types'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent } from '@/components/ui/Card'

// =============================================================================
// UsersPage — administracao de usuarios (admin e super_admin)
// =============================================================================
//
// A criacao provisiona o usuario no Supabase Auth e no banco, na empresa do
// administrador autenticado. O tenant nunca e enviado pelo formulario.
// =============================================================================

export function UsersPage() {
  const { user: currentUser } = useAuth()
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const filters = { search: appliedSearch || undefined, page, limit: 20 }
  const { data, isLoading, isError, error } = useUsers(filters)
  const createMutation = useCreateUser()
  const updateMutation = useUpdateUser()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateUserFormValues>({
    resolver:      zodResolver(createUserSchema),
    defaultValues: { name: '', email: '', password: '', role: UserRoles.OPERATOR, phone: '' },
  })

  const onCreate = async (values: CreateUserFormValues) => {
    setFormError(null)
    try {
      await createMutation.mutateAsync({
        name:     values.name,
        email:    values.email.toLowerCase(),
        password: values.password,
        role:     values.role,
        ...(values.phone ? { phone: values.phone } : {}),
      })
      toast.success('Usuário criado com sucesso.')
      setIsModalOpen(false)
      reset()
    } catch (createError) {
      setFormError(getApiErrorMessage(createError))
    }
  }

  const toggleActive = (id: string, active: boolean) => {
    updateMutation.mutate(
      { id, data: { active: !active } },
      {
        onSuccess: () => toast.success(active ? 'Usuário desativado.' : 'Usuário ativado.'),
        onError:   (toggleError) => toast.error(getApiErrorMessage(toggleError)),
      },
    )
  }

  const users = data?.data ?? []
  const total = data?.meta.total ?? 0
  const totalPages = data?.meta.totalPages ?? 1

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-navy">Usuários</h1>
          <p className="text-sm text-brand-slate">Gerencie o acesso da sua equipe.</p>
        </div>
        <Button
          variant="primary"
          onClick={() => { setFormError(null); setIsModalOpen(true) }}
        >
          <span className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Novo Usuário
          </span>
        </Button>
      </div>

      <div className="flex items-center gap-2 max-w-sm">
        <Input
          placeholder="Buscar por nome..."
          value={search}
          onChange={(e) => { setSearch(e.target.value) }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setAppliedSearch(search)
              setPage(1)
            }
          }}
        />
        <Button
          variant="ghost"
          onClick={() => { setAppliedSearch(search); setPage(1) }}
          aria-label="Buscar"
        >
          <Search className="h-4 w-4" />
        </Button>
      </div>

      <Card className="border-slate-200 shadow-premium">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-brand-slate" />
            </div>
          ) : isError ? (
            <div className="flex items-center gap-3 p-6">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <p className="text-sm text-destructive">
                {error instanceof Error ? error.message : 'Erro ao carregar usuários.'}
              </p>
            </div>
          ) : users.length === 0 ? (
            <p className="p-10 text-center text-sm text-brand-slate">
              Nenhum usuário encontrado.
            </p>
          ) : (
            <div className="overflow-hidden rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Nome</th>
                    <th className="px-4 py-3 text-left font-medium">E-mail</th>
                    <th className="px-4 py-3 text-left font-medium">Perfil</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {users.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-brand-navy">{item.name}</td>
                      <td className="px-4 py-3">{item.email}</td>
                      <td className="px-4 py-3">{roleLabels[item.role] ?? item.role}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                            item.active
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.active ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {item.id !== currentUser?.id && item.role !== UserRoles.SUPER_ADMIN && (
                          <Button
                            variant="ghost"
                            onClick={() => toggleActive(item.id, item.active)}
                            disabled={updateMutation.isPending}
                          >
                            {item.active ? 'Desativar' : 'Ativar'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <p className="text-xs text-brand-slate">{total} usuário(s)</p>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>
            Anterior
          </Button>
          <span className="text-xs">Página {page} de {totalPages}</span>
          <Button
            variant="ghost"
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
          >
            Próxima
          </Button>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-md border bg-background p-6 shadow-lg space-y-5">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-semibold">Novo Usuário</h2>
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

            <form
              className="space-y-4"
              onSubmit={(event) => { void handleSubmit(onCreate)(event) }}
              noValidate
            >
              <Field label="Nome" error={errors.name?.message}>
                <Input {...register('name')} />
              </Field>
              <Field label="E-mail" error={errors.email?.message}>
                <Input type="email" {...register('email')} />
              </Field>
              <Field label="Senha" error={errors.password?.message} hint="8 a 72 caracteres, com letras e números">
                <Input type="password" autoComplete="new-password" {...register('password')} />
              </Field>
              <Field label="Perfil" error={errors.role?.message}>
                <select
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  {...register('role')}
                >
                  {creatableRoles.map((role: UserRole) => (
                    <option key={role} value={role}>{roleLabels[role] ?? role}</option>
                  ))}
                </select>
              </Field>
              <Field label="Telefone (opcional)" error={errors.phone?.message}>
                <Input {...register('phone')} />
              </Field>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="ghost" type="button" onClick={() => { setIsModalOpen(false) }}>
                  Cancelar
                </Button>
                <Button variant="primary" type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Criando...
                    </span>
                  ) : (
                    'Criar Usuário'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string
  error?: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      {error && <p className="text-[11px] text-destructive font-medium">{error}</p>}
    </div>
  )
}
