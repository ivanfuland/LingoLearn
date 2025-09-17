import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import type { AuthContextValue, AuthUser, StoredUser } from '../types'

const USERS_STORAGE_KEY = 'lingolearn.users'
const PERSISTENT_SESSION_KEY = 'lingolearn.session.persistent'
const TEMP_SESSION_KEY = 'lingolearn.session.temp'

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

type SessionPayload = {
  username: string
  remember: boolean
}

const readUsers = (): StoredUser[] => {
  if (!isBrowser) return []
  return safeParse<StoredUser[]>(window.localStorage.getItem(USERS_STORAGE_KEY)) || []
}

const writeUsers = (users: StoredUser[]) => {
  if (!isBrowser) return
  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
}

const readSession = (): SessionPayload | null => {
  if (!isBrowser) return null
  const persistent = safeParse<SessionPayload>(
    window.localStorage.getItem(PERSISTENT_SESSION_KEY)
  )
  if (persistent) return persistent
  return safeParse<SessionPayload>(window.sessionStorage.getItem(TEMP_SESSION_KEY))
}

const writeSession = (username: string, remember: boolean) => {
  if (!isBrowser) return
  const payload: SessionPayload = { username, remember }
  const target = remember
    ? window.localStorage
    : window.sessionStorage
  const key = remember ? PERSISTENT_SESSION_KEY : TEMP_SESSION_KEY
  target.setItem(key, JSON.stringify(payload))
  if (remember) {
    window.sessionStorage.removeItem(TEMP_SESSION_KEY)
  } else {
    window.localStorage.removeItem(PERSISTENT_SESSION_KEY)
  }
}

const clearSession = () => {
  if (!isBrowser) return
  window.localStorage.removeItem(PERSISTENT_SESSION_KEY)
  window.sessionStorage.removeItem(TEMP_SESSION_KEY)
}

const toAuthUser = (user: StoredUser): AuthUser => ({
  username: user.username,
  createdAt: user.createdAt,
  lastLoginAt: user.lastLoginAt
})

const normaliseUsername = (value: string): string => value.trim()

const createSalt = (): string => {
  if (!isBrowser || !window.crypto?.getRandomValues) {
    return Math.random().toString(36).slice(2, 10)
  }
  const buffer = new Uint8Array(16)
  window.crypto.getRandomValues(buffer)
  return Array.from(buffer)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

const hashPassword = async (password: string, salt: string): Promise<string> => {
  if (!isBrowser || !window.crypto?.subtle) {
    return `${salt}:${password}`
  }
  const encoder = new TextEncoder()
  const data = encoder.encode(`${salt}:${password}`)
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const usersRef = useRef<StoredUser[]>([])

  useEffect(() => {
    usersRef.current = readUsers()
    const session = readSession()
    if (!session) {
      setLoading(false)
      return
    }
    const storedUser = usersRef.current.find(
      (candidate) => candidate.username.toLowerCase() === session.username.toLowerCase()
    )
    if (storedUser) {
      setUser(toAuthUser(storedUser))
    } else {
      clearSession()
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!isBrowser) return
    const handleStorage = (event: StorageEvent) => {
      if (event.key === USERS_STORAGE_KEY) {
        usersRef.current = readUsers()
        if (!user) return
        const refreshed = usersRef.current.find(
          (candidate) => candidate.username.toLowerCase() === user.username.toLowerCase()
        )
        if (!refreshed) {
          setUser(null)
          return
        }
        setUser(toAuthUser(refreshed))
      }
      if (event.key === PERSISTENT_SESSION_KEY || event.key === TEMP_SESSION_KEY) {
        const session = readSession()
        if (!session) {
          setUser(null)
          return
        }
        const storedUser = usersRef.current.find(
          (candidate) => candidate.username.toLowerCase() === session.username.toLowerCase()
        )
        if (!storedUser) {
          setUser(null)
          return
        }
        setUser(toAuthUser(storedUser))
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [user])

  const login = useCallback(
    async (rawUsername: string, password: string, rememberMe = true) => {
      const username = normaliseUsername(rawUsername)
      if (!username) {
        throw new Error('请输入用户名')
      }
      const storedUser = usersRef.current.find(
        (candidate) => candidate.username.toLowerCase() === username.toLowerCase()
      )
      if (!storedUser) {
        throw new Error('用户不存在，请先注册')
      }
      const passwordHash = await hashPassword(password, storedUser.salt)
      if (storedUser.passwordHash !== passwordHash) {
        throw new Error('密码错误，请重试')
      }
      const lastLoginAt = new Date().toISOString()
      usersRef.current = usersRef.current.map((candidate) =>
        candidate.username.toLowerCase() === username.toLowerCase()
          ? { ...candidate, lastLoginAt }
          : candidate
      )
      writeUsers(usersRef.current)
      writeSession(storedUser.username, rememberMe)
      setUser(toAuthUser({ ...storedUser, lastLoginAt }))
    },
    []
  )

  const register = useCallback(
    async (rawUsername: string, password: string, rememberMe = true) => {
      const username = normaliseUsername(rawUsername)
      if (!username) {
        throw new Error('请输入用户名')
      }
      if (password.length < 6) {
        throw new Error('密码长度至少为 6 位')
      }
      const exists = usersRef.current.some(
        (candidate) => candidate.username.toLowerCase() === username.toLowerCase()
      )
      if (exists) {
        throw new Error('该用户名已被注册，请更换其他用户名')
      }
      const salt = createSalt()
      const passwordHash = await hashPassword(password, salt)
      const now = new Date().toISOString()
      const newUser: StoredUser = {
        username,
        passwordHash,
        salt,
        createdAt: now,
        lastLoginAt: now
      }
      usersRef.current = [...usersRef.current, newUser]
      writeUsers(usersRef.current)
      writeSession(newUser.username, rememberMe)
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
