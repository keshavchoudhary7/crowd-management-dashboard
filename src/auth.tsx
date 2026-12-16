import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { login as loginRequest } from './api/client'

const TOKEN_KEY = 'cm.token'
const EMAIL_KEY = 'cm.email'

type AuthValue = {
  token: string | null
  email: string | null
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY))
  const [email, setEmail] = useState(() => sessionStorage.getItem(EMAIL_KEY))

  const value = useMemo<AuthValue>(
    () => ({
      token,
      email,
      async signIn(email, password) {
        const response = await loginRequest(email, password)
        sessionStorage.setItem(TOKEN_KEY, response.token)
        sessionStorage.setItem(EMAIL_KEY, email)
        setToken(response.token)
        setEmail(email)
      },
      signOut() {
        sessionStorage.removeItem(TOKEN_KEY)
        sessionStorage.removeItem(EMAIL_KEY)
        setToken(null)
        setEmail(null)
      },
    }),
    [token, email],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth used outside AuthProvider')
  return context
}
