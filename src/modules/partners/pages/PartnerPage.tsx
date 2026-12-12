import { useState } from 'react'
import { Plus, Trash2, Loader2 } from 'lucide-react'
import { usePartners } from '../hooks/usePartners'
import { getApiErrorMessage } from '@/shared/api/client'
import { toast } from 'sonner'
import {
  PARTNER_TYPES,
  PARTNER_TYPE_LABEL,
  type Partner,
  type PartnerFilters,
  type PartnerType,
} from '../types'

export function PartnerPage() {
  const { useList, createPartner, deletePartner } = usePartners()
  const [filters, setFilters] = useState<PartnerFilters>({ page: 1, limit: 20 })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    type: 'medical' as PartnerType,
    specialty: '',
    referral_code: '',
    commission_rate: 10,
    active: true,
  })

  const { data, isLoading, isError } = useList(filters)
  const partners = data?.data ?? []
  const meta = data?.meta

  const handleSave = async () => {
    try {
      await createPartner.mutateAsync({
        name: formData.name,
        type: formData.type,
        ...(formData.specialty ? { specialty: formData.specialty } : {}),
        referral_code: formData.referral_code,
        commission_rate: formData.commission_rate,
        active: formData.active,
      })
      toast.success('Parceiro cadastrado com sucesso')
      setIsModalOpen(false)
      setFormData({
        name: '',
        type: 'medical',
        specialty: '',
        referral_code: '',
        commission_rate: 10,
        active: true,
      })
    } catch (err) {
      toast.error(getApiErrorMessage(err))
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deletePartner.mutateAsync(id)
      toast.success('Parceiro removido')
    } catch (err) {
      toast.error(getApiErrorMessage(err))
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Parceiros</h1>
          <p className="text-muted-foreground">Administre médicos e clínicas parceiras e suas comissões.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus size={16} /> Novo Parceiro
        </button>
      </div>

      <div className="flex gap-4 bg-muted/50 p-4 rounded-lg">
        <select
          className="rounded-md border bg-background px-3 py-2 text-sm"
          value={filters.type ?? ''}
          onChange={(e) => {
            const value = e.target.value
            setFilters(prev => ({ ...prev, type: value ? (value as PartnerType) : undefined, page: 1 }))
          }}
        >
          <option value="">Todos os tipos</option>
          {PARTNER_TYPES.map(type => (
            <option key={type} value={type}>{PARTNER_TYPE_LABEL[type]}</option>
          ))}
        </select>
        <select
          className="rounded-md border bg-background px-3 py-2 text-sm"
          value={filters.active === undefined ? '' : String(filters.active)}
          onChange={(e) => {
            const value = e.target.value
            setFilters(prev => ({
              ...prev,
              active: value === '' ? undefined : value === 'true',
              page: 1,
            }))
          }}
        >
          <option value="">Todos</option>
          <option value="true">Ativos</option>
          <option value="false">Inativos</option>
        </select>
      </div>

      <div className="rounded-md border bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Nome</th>
              <th className="px-4 py-3 font-medium">Tipo</th>
              <th className="px-4 py-3 font-medium">Especialidade</th>
              <th className="px-4 py-3 font-medium">Código</th>
              <th className="px-4 py-3 font-medium">Comissão</th>
              <th className="px-4 py-3 text-right font-medium">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-10">Carregando...</td></tr>
            ) : isError ? (
              <tr><td colSpan={6} className="text-center py-10 text-destructive">Erro ao carregar parceiros.</td></tr>
            ) : partners.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-10 text-muted-foreground">Nenhum parceiro encontrado.</td></tr>
            ) : (
              partners.map((partner: Partner) => (
                <tr key={partner.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{partner.name}</td>
                  <td className="px-4 py-3 capitalize">{PARTNER_TYPE_LABEL[partner.type]}</td>
                  <td className="px-4 py-3">{partner.specialty || '-'}</td>
                  <td className="px-4 py-3 font-mono text-xs">{partner.referral_code}</td>
                  <td className="px-4 py-3">{partner.commission_rate}%</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => void handleDelete(partner.id)}
                      disabled={deletePartner.isPending}
                      className="p-2 text-destructive hover:bg-destructive/10 rounded-md disabled:opacity-50"
                      aria-label={`Remover ${partner.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {meta && (
        <p className="text-xs text-muted-foreground">{meta.total} parceiro(s) encontrado(s)</p>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background p-6 rounded-lg border w-full max-w-md space-y-4">
            <h2 className="text-xl font-bold">Novo Parceiro</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium">Nome</label>
                <input
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium">Tipo</label>
                  <select
                    className="w-full rounded-md border px-3 py-2 text-sm"
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value as PartnerType})}
                  >
                    {PARTNER_TYPES.map(type => (
                      <option key={type} value={type}>{PARTNER_TYPE_LABEL[type]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium">Comissão (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className="w-full rounded-md border px-3 py-2 text-sm"
                    value={formData.commission_rate}
                    onChange={e => setFormData({...formData, commission_rate: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium">Código de Indicação</label>
                <input
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  value={formData.referral_code}
                  onChange={e => setFormData({...formData, referral_code: e.target.value})}
                />
              </div>
              <div>
                <label className="text-xs font-medium">Especialidade</label>
                <input
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  value={formData.specialty}
                  onChange={e => setFormData({...formData, specialty: e.target.value})}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm">Cancelar</button>
              <button
                onClick={() => void handleSave()}
                disabled={createPartner.isPending}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50 inline-flex items-center gap-2"
              >
                {createPartner.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
