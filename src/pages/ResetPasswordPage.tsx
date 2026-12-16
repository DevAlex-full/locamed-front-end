import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Loader2, KeyRound } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent } from '@/components/ui/Card'
import { updateRecoveredPassword } from '@/modules/auth/api/password'
import { getApiErrorMessage } from '@/shared/api/client'

// =============================================================================
// ResetPasswordPage — redefinicao de senha (AUD-SEC-04)
// =============================================================================
//
// A pagina consome a sessao de recuperacao criada pelo link do Supabase.
// Sem essa sessao, a API recusa a troca de senha (link invalido ou expirado).
// =============================================================================

export function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setError(null)

    if (password.length < 8 || password.length > 72) {
      setError('A senha deve ter entre 8 e 72 caracteres.')
      return
    }
    if (!/(?=.*[A-Za-z])(?=.*\d)/.test(password)) {
      setError('A senha deve conter letras e numeros.')
      return
    }
    if (password !== confirmPassword) {
      setError('As senhas nao conferem')
      return
    }

    setIsSubmitting(true)
    try {
      await updateRecoveredPassword(password)
      setDone(true)
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : getApiErrorMessage(submitError),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-brand-background p-6 font-sans">
        <Card className="w-full max-w-md border-slate-200 shadow-premium-lg">
          <CardContent className="p-8 text-center space-y-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50">
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold text-brand-navy tracking-tight">Senha redefinida com sucesso</h1>
              <p className="text-sm text-brand-slate">Use a nova senha para entrar na sua conta.</p>
            </div>
            <Button variant="primary" className="w-full py-6 text-sm" asChild>
              <Link to="/login">Entrar com a nova senha</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-brand-background p-6 font-sans">
      <div className="mb-8 space-y-3 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-brand-navy shadow-premium">
          <KeyRound className="h-6 w-6 text-white" />
        </div>
        <h1 className="text-2xl font-semibold text-brand-navy tracking-tight">Definir nova senha</h1>
        <p className="text-sm text-brand-slate">A nova senha substitui a senha anterior.</p>
      </div>

      <Card className="w-full max-w-md border-slate-200 shadow-premium-lg">
        <CardContent className="p-8">
          <form className="space-y-5" onSubmit={(event) => { void onSubmit(event) }} noValidate>
            {error && (
              <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3">
                <p className="text-xs text-destructive font-medium">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="password" className="block text-xs font-medium text-brand-slate uppercase tracking-wider">
                Nova senha
              </label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="block text-xs font-medium text-brand-slate uppercase tracking-wider">
                Confirme a nova senha
              </label>
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <Button type="submit" variant="primary" className="w-full py-6 text-sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Redefinindo...
                </span>
              ) : (
                'Redefinir senha'
              )}
            </Button>
          </form>

          <div className="mt-6 border-t border-slate-100 text-center">
            <Link to="/login" className="text-sm text-brand-blue font-semibold hover:text-brand-navy transition-colors">
              Voltar para o login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
