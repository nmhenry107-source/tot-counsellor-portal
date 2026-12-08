import { createContext, useContext, useState } from 'react'

// Mock schools for the demo counsellor
export const COUNSELLOR_SCHOOLS = [
  { id: 'school-1', name: 'Greenwood Primary', type: 'Primary', codePrefix: 'GRN' },
  { id: 'school-2', name: 'St Mary\'s C of E', type: 'Primary', codePrefix: 'STM' },
]

const CounsellorContext = createContext(null)

export function CounsellorProvider({ children }) {
  const [selectedSchoolId, setSelectedSchoolId] = useState(COUNSELLOR_SCHOOLS[0].id)

  const selectedSchool = COUNSELLOR_SCHOOLS.find(s => s.id === selectedSchoolId)

  return (
    <CounsellorContext.Provider value={{ selectedSchool, selectedSchoolId, setSelectedSchoolId, schools: COUNSELLOR_SCHOOLS }}>
      {children}
    </CounsellorContext.Provider>
  )
}

export function useCounsellorSchool() {
  return useContext(CounsellorContext) || {
    selectedSchool: COUNSELLOR_SCHOOLS[0],
    selectedSchoolId: COUNSELLOR_SCHOOLS[0].id,
    setSelectedSchoolId: () => {},
    schools: COUNSELLOR_SCHOOLS,
  }
}
