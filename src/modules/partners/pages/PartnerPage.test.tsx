import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PartnerPage } from './PartnerPage'

const mocks = vi.hoisted(() => ({
  createPartner: vi.fn(),
  deletePartner: vi.fn(),
}))

vi.mock('../hooks/usePartners', () => ({
  usePartners: () => ({
    useList: () => ({ data: { data: [], meta: { total: 0 } }, isLoading: false, isError: false }),
    createPartner: { mutateAsync: mocks.createPartner, isPending: false },
    deletePartner: { mutateAsync: mocks.deletePartner, isPending: false },
  }),
}))

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

describe('cadastro de parceiro', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.createPartner.mockResolvedValue({})
  })

  it('nao permite que o proprio parceiro escolha a comissao na criacao', async () => {
    const user = userEvent.setup()
    render(<PartnerPage />)

    await user.click(screen.getByRole('button', { name: 'Novo Parceiro' }))

    expect(screen.queryByLabelText('Comissão (%)')).not.toBeInTheDocument()
    await user.type(screen.getByLabelText('Nome'), 'Dra. Ana Souza')
    await user.type(screen.getByLabelText('Código de Indicação'), 'ANA123')
    await user.type(screen.getByLabelText('Especialidade'), 'Cardiologia')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(mocks.createPartner).toHaveBeenCalledWith({
      name: 'Dra. Ana Souza',
      type: 'medical',
      specialty: 'Cardiologia',
      referral_code: 'ANA123',
      active: true,
    })
    expect(mocks.createPartner.mock.calls[0][0]).not.toHaveProperty('commission_rate')
  })
})
