import { createContext, useContext, useState } from 'react'
import api from '../api/axiosInstance'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('snip_token'))
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('snip_user')) } catch { return null }
  })

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    const { token: t } = res.data
    localStorage.setItem('snip_token', t)
    localStorage.setItem('snip_user', JSON.stringify({ email }))
    setToken(t)
    setUser({ email })
    return res.data
  }

  const register = async (fullname, email, password) => {
    const res = await api.post('/auth/register', { fullname, email, password })
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('snip_token')
    localStorage.removeItem('snip_user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ token, user, login, register, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
