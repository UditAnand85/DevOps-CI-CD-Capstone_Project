import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null)   // { role: 'student'|'teacher', ...payload }
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        const cachedUser = JSON.parse(localStorage.getItem('user') || 'null')
        setUser(cachedUser?.id === payload.id && cachedUser?.role === payload.role
          ? { ...payload, ...cachedUser }
          : payload)
      } catch {
        logout()
      }
    }
  }, [token])

  function login(tkn, userData) {
    localStorage.setItem('token', tkn)
    if (userData) localStorage.setItem('user', JSON.stringify(userData))
    setToken(tkn)
    if (userData) setUser(userData)
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
