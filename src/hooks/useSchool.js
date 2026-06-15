import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'

/**
 * Fetches the school record for the currently logged-in school user.
 * Returns { school, referrals, loading }.
 */
export function useSchool() {
  const { user } = useAuth()
  const [school,    setSchool]    = useState(null)
  const [referrals, setReferrals] = useState([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    if (!user?.school_id) { setLoading(false); return }

    const fetchData = async () => {
      setLoading(true)
      const [s, r] = await Promise.all([
        supabase.from('schools').select('*').eq('id', user.school_id).single(),
        supabase.from('referrals').select('*').eq('school_id', user.school_id),
      ])
      if (s.data) setSchool(s.data)
      if (r.data) setReferrals(r.data)
      setLoading(false)
    }

    fetchData()
  }, [user?.school_id])

  return { school, referrals, loading }
}
