import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('vv_user')
    if (stored) setUser(JSON.parse(stored))
    setLoading(false)
  }, [])

  function login(token, userData) {
    localStorage.setItem('vv_token', token)
    localStorage.setItem('vv_user', JSON.stringify(userData))
    setUser(userData)
  }

  function logout() {
    localStorage.removeItem('vv_token')
    localStorage.removeItem('vv_user')
    localStorage.removeItem('vv_car')
    localStorage.removeItem('vv_service')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
