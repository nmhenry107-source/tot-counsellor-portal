import { createContext, useContext, useState, useEffect } from 'react'

const CounsellorContext = createContext(null)

export function CounsellorProvider({ children }) {
  const [schools, setSchools] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tot_schools') || '[]') } catch { return [] }
  })
  const [selectedSchoolId, setSelectedSchoolId] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('tot_schools') || '[]')
      return stored[0]?.id || null
    } catch { return null }
  })

  useEffect(() => {
    // Refresh when navigating into the counsellor area after admin adds schools
    try {
      const stored = JSON.parse(localStorage.getItem('tot_schools') || '[]')
      setSchools(stored)
      setSelectedSchoolId(prev =>
        stored.find(s => s.id === prev) ? prev : (stored[0]?.id || null)
      )
    } catch {}
  }, [])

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
