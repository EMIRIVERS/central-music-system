import { useState, useEffect } from "react"
import type { User } from "@supabase/supabase-js"
import { supabase } from "@/integrations/supabase/client"

export interface CurrentUser {
  displayName: string
  email: string
  userId: string
  loading: boolean
}

export function useCurrentUser(): CurrentUser {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const displayName = user?.user_metadata?.full_name
    ?? user?.user_metadata?.name
    ?? user?.email?.split("@")[0]?.toUpperCase()
    ?? "USUARIO"

  return {
    displayName,
    email: user?.email ?? "",
    userId: user?.id ?? "",
    loading,
  }
}
