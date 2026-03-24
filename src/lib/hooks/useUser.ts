import { useEffect, useState, useMemo } from 'react'
import { createClient } from '../supabase/client'
import { User } from '@supabase/supabase-js'

export function useUser() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Memoize the supabase client so it doesn't cause infinite re-renders
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    let cancelled = false

    async function getUserProfile(userId: string) {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      
      if (!error && data && !cancelled) {
        setProfile(data)
      }
    }

    async function checkUser() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (cancelled) return
        setUser(user)
        if (user) {
          await getUserProfile(user.id)
        }
      } catch (e) {
        console.error('useUser error:', e)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    checkUser()

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (cancelled) return
        const currentUser = session?.user ?? null
        setUser(currentUser)
        if (currentUser) {
           await getUserProfile(currentUser.id)
        } else {
           setProfile(null)
        }
        setLoading(false)
      }
    )

    return () => {
      cancelled = true
      authListener.subscription.unsubscribe()
    }
  }, [supabase])

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }

  return { user, profile, loading, signOut, supabase }
}
