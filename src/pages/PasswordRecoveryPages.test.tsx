import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ForgotPasswordPage } from './ForgotPasswordPage'
import { ResetPasswordPage } from './ResetPasswordPage'
import { requestPasswordRecovery, updateRecoveredPassword } from '@/modules/auth/api/password'

vi.mock('@/modules/auth/api/password', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/modules/auth/api/password')>()
  return {
    ...original,
    requestPasswordRecovery: vi.fn(),
    updateRecoveredPassword: vi.fn(),
  }
})

const mockedRequest = vi.mocked(requestPasswordRecovery)
const mockedUpdate = vi.mocked(updateRecoveredPassword)

describe('ForgotPasswordPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('envia o pedido e apresenta resposta generica sem revelar o cadastro', async () => {
    mockedRequest.mockResolvedValue('Se o e-mail estiver cadastrado, enviaremos as instrucoes.')
    const user = userEvent.setup()
    render(<MemoryRouter><ForgotPasswordPage /></MemoryRouter>)

    await user.type(screen.getByLabelText('E-mail'), 'usuario@example.com')
    await user.click(screen.getByRole('button', { name: 'Enviar instrucoes' }))

    expect(await screen.findByText(/Se o e-mail estiver cadastrado/)).toBeInTheDocument()
    expect(mockedRequest).toHaveBeenCalledWith('usuario@example.com')
    expect(screen.getByRole('link', { name: 'Voltar para o login' })).toHaveAttribute('href', '/login')
  })

  it('apresenta falha do servico sem apagar o e-mail informado', async () => {
    mockedRequest.mockRejectedValue(new Error('Servico temporariamente indisponivel'))
    const user = userEvent.setup()
    render(<MemoryRouter><ForgotPasswordPage /></MemoryRouter>)

    await user.type(screen.getByLabelText('E-mail'), 'usuario@example.com')
    await user.click(screen.getByRole('button', { name: 'Enviar instrucoes' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Servico temporariamente indisponivel')
    expect(screen.getByLabelText('E-mail')).toHaveValue('usuario@example.com')
  })
})

describe('ResetPasswordPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('exige senhas iguais antes de chamar o Supabase', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><ResetPasswordPage /></MemoryRouter>)

    await user.type(screen.getByLabelText('Nova senha'), 'NovaSenha123')
    await user.type(screen.getByLabelText('Confirme a nova senha'), 'OutraSenha123')
    await user.click(screen.getByRole('button', { name: 'Redefinir senha' }))

    expect(await screen.findByText('As senhas nao conferem')).toBeInTheDocument()
    expect(mockedUpdate).not.toHaveBeenCalled()
  })

  it('redefine a senha e oferece retorno ao login', async () => {
    mockedUpdate.mockResolvedValue(undefined)
    const user = userEvent.setup()
    render(<MemoryRouter><ResetPasswordPage /></MemoryRouter>)

    await user.type(screen.getByLabelText('Nova senha'), 'NovaSenha123')
    await user.type(screen.getByLabelText('Confirme a nova senha'), 'NovaSenha123')
    await user.click(screen.getByRole('button', { name: 'Redefinir senha' }))

    expect(await screen.findByText('Senha redefinida com sucesso')).toBeInTheDocument()
    expect(mockedUpdate).toHaveBeenCalledWith('NovaSenha123')
    expect(screen.getByRole('link', { name: 'Entrar com a nova senha' })).toHaveAttribute('href', '/login')
  })
})
