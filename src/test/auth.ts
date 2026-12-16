import type { Session, User } from '@supabase/supabase-js'
import type { AuthContextValue } from '@/app/providers/AuthContext'
import type { UserData, UserRole } from '@/shared/types'

export const testAuthUser: User = {
  id: 'user-1',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'teste@example.com',
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-12-10T12:00:00.000Z',
}

export const testSession: Session = {
  access_token: 'token',
  refresh_token: 'refresh-token',
  expires_in: 3600,
  token_type: 'bearer',
  user: testAuthUser,
}

export function testUserWithRole(role: UserRole): UserData {
  return {
    id: testAuthUser.id,
    companyId: 'company-1',
    name: 'Usuario Teste',
    email: 'teste@example.com',
    role,
    phone: null,
    avatarUrl: null,
    active: true,
    createdAt: '2026-12-10T12:00:00.000Z',
    updatedAt: '2026-12-10T12:00:00.000Z',
  }
}

export function authContextForRole(role: UserRole): AuthContextValue {
  return {
    session: testSession,
    user: testUserWithRole(role),
    company: null,
    loading: false,
    signIn: async () => {},
    signOut: async () => {},
  }
}
