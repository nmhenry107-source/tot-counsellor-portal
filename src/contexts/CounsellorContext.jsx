import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'

const SUPABASE_URL      = 'https://pnmrpazsxcovzsgwwhfz.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBubXJwYXpzeGNvdnpzZ3d3aGZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2MTk2NDYsImV4cCI6MjA5MzE5NTY0Nn0.IWRg02Z1eFAsHvpF9jNDFCmCwqmDJ9bNbC5WVmo62Bg'

const CounsellorContext = createContext(null)

export function CounsellorProvider({ children }) {
  const { user } = useAuth()
  const [allSchools, setAllSchools] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tot_schools') || '[]') } catch { return [] }
  })
  const [counsellorInviteId, setCounsellorInviteId] = useState(null)
  const [selectedSchoolId, setSelectedSchoolId] = useState(null)

  // Load all schools from localStorage
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('tot_schools') || '[]')
      setAllSchools(stored)
    } catch {}
  }, [])

  // Look up this counsellor's invite record by email to get their counsellorId key
  useEffect(() => {
    if (!user?.email) return
    fetch(`${SUPABASE_URL}/rest/v1/counsellor_invites?email=eq.${encodeURIComponent(user.email)}&limit=1`, {
      headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
    })
      .then(r => r.json())
      .then(rows => {
        if (rows?.[0]) setCounsellorInviteId(`inv_${rows[0].id}`)
        else {
          // Also check tot_placed_counsellors (recruitment-sourced counsellors)
          try {
            const placed = JSON.parse(localStorage.getItem('tot_placed_counsellors') || '[]')
            const match = placed.find(c => c.email === user.email)
            if (match) setCounsellorInviteId(match.id)
          } catch {}
        }
      })
      .catch(() => {})
  }, [user?.email])

  // Filter schools to only those assigned to this counsellor
  const schools = user?.role === 'admin'
    ? allSchools
    : counsellorInviteId
      ? allSchools.filter(s => s.counsellorId === counsellorInviteId)
      : []

  // Auto-select first assigned school
  useEffect(() => {
    setSelectedSchoolId(prev =>
      schools.find(s => s.id === prev) ? prev : (schools[0]?.id || null)
    )
  }, [schools.length, counsellorInviteId])

  const selectedSchool = schools.find(s => s.id === selectedSchoolId) || null

  return (
    <CounsellorContext.Provider value={{ selectedSchool, selectedSchoolId, setSelectedSchoolId, schools }}>
      {children}
    </CounsellorContext.Provider>
  )
}

export function useCounsellorSchool() {
  return useContext(CounsellorContext) || {
    selectedSchool: null,
    selectedSchoolId: null,
    setSelectedSchoolId: () => {},
    schools: [],
  }
}
