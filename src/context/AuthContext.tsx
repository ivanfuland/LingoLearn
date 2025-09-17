import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react'
import type { AuthContextValue, AuthUser, StoredUser } from '../types'

const USERS_STORAGE_KEY = 'lingolearn.users'
const SESSION_STORAGE_KEY = 'lingolearn.session'

const isBrowser = typeof window !== 'undefined'

const safeParse = <T,>(value: string | null): T | null => {
  if (!value) return null
  try {
    return JSON.parse(value) as T
  } catch (error) {
    console.warn('Failed to parse auth storage payload', error)
    return null
  }
}

const readUsers = (): StoredUser[] => {
  if (!isBrowser) return []
  return safeParse<StoredUser[]>(window.localStorage.getItem(USERS_STORAGE_KEY)) || []
}

const writeUsers = (users: StoredUser[]) => {
  if (!isBrowser) return
  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
}

const readSession = (): { username: string } | null => {
  if (!isBrowser) return null
  return safeParse<{ username: string }>(
    window.localStorage.getItem(SESSION_STORAGE_KEY)
  )
}

const writeSession = (username: string) => {
  if (!isBrowser) return
  window.localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify({ username })
  )
}

const clearSession = () => {
  if (!isBrowser) return
  window.localStorage.removeItem(SESSION_STORAGE_KEY)
}

const toAuthUser = (user: StoredUser): AuthUser => ({
  username: user.username,
  createdAt: user.createdAt,
  lastLoginAt: user.lastLoginAt
})

const normaliseUsername = (value: string): string => value.trim()

const hashPassword = async (password: string): Promise<string> => {
  if (!isBrowser || !window.crypto?.subtle) {
    return password
  }
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const session = readSession()
    if (!session) {
      setLoading(false)
      return
    }

    const users = readUsers()
    const storedUser = users.find(
      (candidate) => candidate.username.toLowerCase() === session.username.toLowerCase()
    )
    if (storedUser) {
      setUser(toAuthUser(storedUser))
    } else {
      clearSession()
    }
    setLoading(false)
  }, [])

  const login = useCallback(async (rawUsername: string, password: string) => {
    const username = normaliseUsername(rawUsername)
    if (!username) {
      throw new Error('请输入用户名')
    }

    const users = readUsers()
    const storedUser = users.find(
      (candidate) => candidate.username.toLowerCase() === username.toLowerCase()
    )

    if (!storedUser) {
      throw new Error('用户不存在，请先注册')
    }

    const passwordHash = await hashPassword(password)
    if (storedUser.passwordHash !== passwordHash) {
      throw new Error('密码错误，请重试')
    }

    const lastLoginAt = new Date().toISOString()
    const nextUsers = users.map((candidate) =>
      candidate.username.toLowerCase() === username.toLowerCase()
        ? { ...candidate, lastLoginAt }
        : candidate
    )

    writeUsers(nextUsers)
    writeSession(storedUser.username)
    setUser(toAuthUser({ ...storedUser, lastLoginAt }))
  }, [])

  const register = useCallback(
    async (rawUsername: string, password: string) => {
      const username = normaliseUsername(rawUsername)
      if (!username) {
        throw new Error('请输入用户名')
      }
      if (password.length < 6) {
        throw new Error('密码长度至少为 6 位')
      }

      const users = readUsers()
      const exists = users.some(
        (candidate) => candidate.username.toLowerCase() === username.toLowerCase()
      )

      if (exists) {
        throw new Error('该用户名已被注册，请更换其他用户名')
      }

      const passwordHash = await hashPassword(password)
      const now = new Date().toISOString()
      const newUser: StoredUser = {
        username,
        passwordHash,
        createdAt: now,
        lastLoginAt: now
      }

      writeUsers([...users, newUser])
      writeSession(newUser.username)
      setUser(toAuthUser(newUser))
    },
    []
  )

  const logout = useCallback(() => {
    clearSession()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
