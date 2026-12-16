import { api } from '@/shared/api/client'
import { supabase } from '@/shared/lib/supabase'
import type { ApiSuccess } from '@/shared/types'

// =============================================================================
// Recuperacao de senha — AUD-SEC-04
// =============================================================================
//
// Fluxo:
//   1. POST /auth/password/forgot (rota publica do backend) -> o backend envia
//      o e-mail pelo Supabase Auth e responde de forma generica, sem revelar
//      se o e-mail existe.
//   2. O link do Supabase abre /reset-password com uma sessao de recuperacao;
//      a nova senha e aplicada com updateUser e a sessao temporaria e encerrada.
// =============================================================================

const GENERIC_RECOVERY_MESSAGE =
  'Se o e-mail estiver cadastrado, enviaremos as instrucoes de redefinicao de senha.'

export async function requestPasswordRecovery(email: string): Promise<string> {
  const { data } = await api.post<ApiSuccess<{ sent: boolean }>>(
    '/auth/password/forgot',
    { email: email.trim().toLowerCase() },
  )

  return data.message ?? GENERIC_RECOVERY_MESSAGE
}

export async function updateRecoveredPassword(password: string): Promise<void> {
  const { data: sessionData } = await supabase.auth.getSession()
  if (!sessionData.session) {
    throw new Error('Link de recuperacao invalido ou expirado')
  }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    throw new Error(error.message)
  }

  // A sessao de recuperacao nao deve sobreviver a troca de senha.
  await supabase.auth.signOut()
}
