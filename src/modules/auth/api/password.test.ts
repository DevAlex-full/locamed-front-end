import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthError } from '@supabase/supabase-js'
import { api } from '@/shared/api/client'
import { supabase } from '@/shared/lib/supabase'
import { requestPasswordRecovery, updateRecoveredPassword } from './password'
import { testAuthUser, testSession } from '@/test/auth'

vi.mock('@/shared/api/client', () => ({
  api: { post: vi.fn() },
}))

vi.mock('@/shared/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      updateUser: vi.fn(),
      signOut: vi.fn(),
    },
  },
}))

const mockedPost = vi.mocked(api.post)
const mockedGetSession = vi.mocked(supabase.auth.getSession)
const mockedUpdateUser = vi.mocked(supabase.auth.updateUser)
const mockedSignOut = vi.mocked(supabase.auth.signOut)

describe('recuperacao de senha', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('solicita recuperacao no endpoint publico com e-mail normalizado', async () => {
    mockedPost.mockResolvedValue({
      data: {
        success: true,
        data: { sent: true },
        message: 'Se o e-mail estiver cadastrado, enviaremos as instrucoes.',
      },
    })

    const message = await requestPasswordRecovery(' Usuario@Example.com ')

    expect(mockedPost).toHaveBeenCalledWith('/auth/password/forgot', {
      email: 'usuario@example.com',
    })
    expect(message).toContain('Se o e-mail estiver cadastrado')
  })

  it('atualiza a senha somente com a sessao de recuperacao e encerra a sessao temporaria', async () => {
    mockedGetSession.mockResolvedValue({
      data: { session: testSession },
      error: null,
    })
    mockedUpdateUser.mockResolvedValue({ data: { user: testAuthUser }, error: null })
    mockedSignOut.mockResolvedValue({ error: null })

    await updateRecoveredPassword('NovaSenha123')

    expect(mockedUpdateUser).toHaveBeenCalledWith({ password: 'NovaSenha123' })
    expect(mockedSignOut).toHaveBeenCalledOnce()
  })

  it('rejeita redefinicao sem sessao de recuperacao', async () => {
    mockedGetSession.mockResolvedValue({ data: { session: null }, error: null })

    await expect(updateRecoveredPassword('NovaSenha123')).rejects.toThrow(
      'Link de recuperacao invalido ou expirado',
    )
    expect(mockedUpdateUser).not.toHaveBeenCalled()
    expect(mockedSignOut).not.toHaveBeenCalled()
  })

  it('nao encerra a sessao quando o Supabase rejeita a nova senha', async () => {
    mockedGetSession.mockResolvedValue({
      data: { session: testSession },
      error: null,
    })
    mockedUpdateUser.mockResolvedValue({
      data: { user: null },
      error: new AuthError('Senha fraca', 422),
    })

    await expect(updateRecoveredPassword('fraca')).rejects.toThrow('Senha fraca')
    expect(mockedSignOut).not.toHaveBeenCalled()
  })
})
