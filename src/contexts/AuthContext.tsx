import { getSupabaseClient, supabaseConfigured } from '@/lib/supabase/client'
import type { Session } from '@supabase/supabase-js'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

type AuthContextValue = {
  configured: boolean
  session: Session | null
  isStaff: boolean
  roleReady: boolean
  loading: boolean
  signIn: (email: string, password: string) => Promise<boolean>
  signUp: (email: string, password: string, fullName: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isStaff, setIsStaff] = useState(false)
  const [roleReady, setRoleReady] = useState(false)
  const [loading, setLoading] = useState(true)

  const refreshStaff = useCallback(async () => {
    const supabase = getSupabaseClient()
    if (!supabase || !session?.user) {
      setIsStaff(false)
      setRoleReady(true)
      return
    }
    const { data } = await supabase.rpc('current_user_is_staff')
    setIsStaff(Boolean(data))
    setRoleReady(true)
  }, [session?.user?.id])

  useEffect(() => {
    const supabase = getSupabaseClient()
    if (!supabase) {
      setLoading(false)
      return
    }

    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
    })

    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    setRoleReady(false)
    void refreshStaff()
  }, [refreshStaff])

  const signIn = useCallback(async (email: string, password: string) => {
    const supabase = getSupabaseClient()
    if (!supabase) throw new Error('Supabase is not configured')
    const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    const { data: staff } = await supabase.rpc('current_user_is_staff')
    const admin = Boolean(staff)
    setSession(authData.session)
    setIsStaff(admin)
    setRoleReady(true)
    return admin
  }, [])

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    const supabase = getSupabaseClient()
    if (!supabase) throw new Error('Supabase is not configured')
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    })
    if (error) throw error
  }, [])

  const signOut = useCallback(async () => {
    const supabase = getSupabaseClient()
    if (!supabase) return
    await supabase.auth.signOut()
    setIsStaff(false)
  }, [])

  const value = useMemo(
    (): AuthContextValue => ({
      configured: supabaseConfigured,
      session,
      isStaff,
      roleReady,
      loading,
      signIn,
      signUp,
      signOut,
    }),
    [session, isStaff, roleReady, loading, signIn, signUp, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}