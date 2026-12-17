import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'
import { supabase } from '../lib/supabase'

const IS_MOCK = !supabase

const CounsellorContext = createContext(null)

export function CounsellorProvider({ children }) {
  const { user } = useAuth()
  const [allSchools, setAllSchools]   = useState([])
  const [selectedSchoolId, setSelectedSchoolId] = useState(null)
  const [loading, setLoading] = useState(true)

  // Load all schools from Supabase (admin sees all; counsellor filtered below)
  useEffect(() => {
    if (IS_MOCK) {
      // Demo mode: fall back to localStorage
      try { setAllSchools(JSON.parse(localStorage.getItem('tot_schools') || '[]')) } catch {}
      setLoading(false)
      return
    }
    supabase
      .from('schools')
      .select('*, counsellors(id, name, email)')
      .order('name')
      .then(({ data }) => {
        if (data) {
          // Normalise to the shape the rest of the portal expects
          setAllSchools(data.map(s => ({
            ...s,
            // Legacy display fields the portal reads
            type:        s.school_type === 'state' ? 'Primary' : 'Independent',
            package:     s.pack_type || '',
            status:      s.status ? (s.status.charAt(0).toUpperCase() + s.status.slice(1)) : 'Active',
            activeChildren:  s.credits_used   || 0,
            waitingChildren: 0,
            nextSession:     '—',
          })))
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // For counsellor role: find which schools they're assigned to via counsellors table
  const [counsellorSchoolIds, setCounsellorSchoolIds] = useState(null)

  useEffect(() => {
    if (!user?.email || user?.role === 'admin') return
    if (IS_MOCK) return

    supabase
      .from('counsellors')
      .select('school_id')
      .eq('email', user.email)
      .then(({ data }) => {
        setCounsellorSchoolIds((data || []).map(r => r.school_id))
      })
      .catch(() => {})
  }, [user?.email, user?.role])

  // Filter visible schools
  const schools = user?.role === 'admin'
    ? allSchools
    : counsellorSchoolIds !== null
      ? allSchools.filter(s => counsellorSchoolIds.includes(s.id))
      : IS_MOCK
        // Demo fallback: use localStorage counsellorId matching
        ? (() => {
            try {
              const placed = JSON.parse(localStorage.getItem('tot_placed_counsellors') || '[]')
              const match  = placed.find(c => c.email === user?.email)
              return match ? allSchools.filter(s => s.counsellorId === match.id) : []
            } catch { return [] }
          })()
        : []

  // Auto-select first school
  useEffect(() => {
    setSelectedSchoolId(prev =>
      schools.find(s => s.id === prev) ? prev : (schools[0]?.id || null)
    )
  }, [schools.length, counsellorSchoolIds])

  const selectedSchool = schools.find(s => s.id === selectedSchoolId) || null

  return (
    <CounsellorContext.Provider value={{ selectedSchool, selectedSchoolId, setSelectedSchoolId, schools, loading }}>
      {children}
    </CounsellorContext.Provider>
  )
}

export function useCounsellorSchool() {
  return useContext(CounsellorContext) || {
    selectedSchool: null, selectedSchoolId: null,
    setSelectedSchoolId: () => {}, schools: [], loading: false,
  }
}
