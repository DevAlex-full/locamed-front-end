import {
  LayoutDashboard,
  CalendarDays,
  Calendar,
  Armchair,
  Users,
  Truck,
  DollarSign,
  FileText,
  Handshake,
  TrendingUp,
  BarChart3,
  UserCog,
  ClipboardList,
  Ban,
  Settings,
} from 'lucide-react'
import { rolesForPath } from '@/shared/auth/route-roles'
import { type UserRole } from '@/shared/types'

type IconComponent = typeof LayoutDashboard

export interface NavItem {
  label:         string
  path:          string
  icon:          IconComponent
  allowedRoles?: UserRole[]
  disabled?:     boolean
}

export interface NavGroup {
  label?: string
  items:  NavItem[]
}

function navItem(
  label: string,
  path: string,
  icon: IconComponent,
  disabled = false,
): NavItem {
  return { label, path, icon, allowedRoles: rolesForPath(path), disabled }
}

// O menu nao mantem uma segunda lista de papeis: router e sidebar compartilham
// ROUTE_ROLES, evitando que um item fique visivel para uma rota proibida.
export const navGroups: NavGroup[] = [
  {
    items: [
      navItem('Dashboard', '/dashboard', LayoutDashboard),
      navItem('Agenda', '/schedule', CalendarDays, true),
      navItem('Reservas', '/reservations', Calendar),
      navItem('Bloqueios', '/chair-blocks', Ban),
      navItem('Entregas', '/deliveries', Truck),
    ],
  },
  {
    label: 'Operacional',
    items: [
      navItem('Poltronas', '/chairs', Armchair),
      navItem('Clientes', '/clients', Users),
    ],
  },
  {
    label: 'Gestao',
    items: [
      navItem('Financeiro', '/financial', DollarSign),
      navItem('Disponibilidade', '/availability', Calendar),
      navItem('Parceiros', '/partners', Handshake),
      navItem('Comissões', '/commissions', TrendingUp),
      navItem('Contratos', '/contracts', FileText),
    ],
  },
  {
    label: 'Administracao',
    items: [
      navItem('Usuarios', '/users', UserCog),
      navItem('Relatorios', '/reports', BarChart3),
      navItem('Auditoria', '/audit', ClipboardList),
      navItem('Configuracoes', '/settings', Settings),
    ],
  },
]
