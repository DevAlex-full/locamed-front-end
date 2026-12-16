import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent } from '@/components/ui/Card'
import { requestPasswordRecovery } from '@/modules/auth/api/password'
import { getApiErrorMessage } from '@/shared/api/client'

// =============================================================================
// ForgotPasswordPage — solicitacao de recuperacao de senha (AUD-SEC-04)
// =============================================================================
//
// A resposta exibida e sempre a mesma, exista ou nao o cadastro: o frontend
// nao pode virar um canal de enumeracao de contas.
// =============================================================================

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setError(null)
    setMessage(null)

    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail) {
      setError('Informe o e-mail da sua conta.')
      return
    }

    setIsSubmitting(true)
    try {
      setMessage(await requestPasswordRecovery(normalizedEmail))
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : getApiErrorMessage(submitError),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-brand-background p-6 font-sans">
      <div className="mb-8 space-y-3 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-brand-navy shadow-premium">
          <Mail className="h-6 w-6 text-white" />
        </div>
        <h1 className="text-2xl font-semibold text-brand-navy tracking-tight">Recuperar senha</h1>
        <p className="text-sm text-brand-slate">
          Informe o e-mail cadastrado para receber as instrucoes de redefinicao.
        </p>
      </div>

      <Card className="w-full max-w-md border-slate-200 shadow-premium-lg">
        <CardContent className="p-8">
          <form className="space-y-5" onSubmit={(event) => { void onSubmit(event) }} noValidate>
            {error && (
              <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3">
                <p className="text-xs text-destructive font-medium">{error}</p>
              </div>
            )}

            {message && (
              <div role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-3">
                <p className="text-xs text-emerald-700 font-medium">{message}</p>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="block text-xs font-medium text-brand-slate uppercase tracking-wider">
                E-mail
              </label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="nome@empresa.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <Button type="submit" variant="primary" className="w-full py-6 text-sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Enviando...
                </span>
              ) : (
                'Enviar instrucoes'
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
