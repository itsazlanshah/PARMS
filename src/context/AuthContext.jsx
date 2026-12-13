import { useCallback, useEffect, useMemo, useState } from 'react'
import AuthContext from './authContext.js'
import { DEMO_DATA } from '../data/demoData.js'
import {
  initializeDemoStorage,
  readStoredData,
  removeStoredValue,
  STORAGE_KEYS,
  writeStoredValue,
} from '../services/storageService.js'
import { USER_ROLES } from '../utils/permissions.js'

const validRoles = Object.values(USER_ROLES)

function isValidSession(value) {
  return Boolean(
    value &&
      typeof value.id === 'string' &&
      typeof value.name === 'string' &&
      typeof value.email === 'string' &&
      validRoles.includes(value.role),
  )
}

function toSessionUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

function loadSession() {
  const result = readStoredData(STORAGE_KEYS.SESSION)
  if (result.status !== 'valid') {
    return null
  }

  if (!isValidSession(result.value)) {
    console.error('Stored PARMS session is invalid; the user must sign in again.')
    return null
  }

  const usersResult = readStoredData(STORAGE_KEYS.USERS)
  const account = usersResult.status === 'valid' && Array.isArray(usersResult.value)
    ? usersResult.value.find((candidate) => candidate?.id === result.value.id)
    : null

  if (account?.status === 'Inactive') {
    removeStoredValue(STORAGE_KEYS.SESSION)
    return null
  }

  const sessionUser = isValidSession(account) ? toSessionUser(account) : toSessionUser(result.value)
  try {
    writeStoredValue(STORAGE_KEYS.SESSION, sessionUser)
  } catch (error) {
    console.error('Unable to synchronize the stored PARMS session.', error)
  }
  return sessionUser
}

function loadUsers() {
  const result = readStoredData(STORAGE_KEYS.USERS)
  if (result.status === 'valid' && Array.isArray(result.value)) {
    return result.value
  }

  if (result.status === 'valid') {
    console.error('Stored PARMS users are invalid; using the in-memory demo accounts.')
  }

  return DEMO_DATA.users
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    initializeDemoStorage()
    return loadSession()
  })

  useEffect(() => {
    if (!user) {
      return undefined
    }

    function handleStorageChange(event) {
      if (event.key === STORAGE_KEYS.SESSION && event.newValue === null) {
        setUser(null)
        return
      }

      if (event.key !== STORAGE_KEYS.USERS) {
        return
      }

      const usersResult = readStoredData(STORAGE_KEYS.USERS)
      if (usersResult.status !== 'valid' || !Array.isArray(usersResult.value)) {
        return
      }

      const account = usersResult.value.find((candidate) => candidate?.id === user.id)
      if (account?.status === 'Inactive') {
        removeStoredValue(STORAGE_KEYS.SESSION)
        setUser(null)
        return
      }

      if (isValidSession(account)) {
        const sessionUser = toSessionUser(account)
        try {
          writeStoredValue(STORAGE_KEYS.SESSION, sessionUser)
          setUser(sessionUser)
        } catch (error) {
          console.error('Unable to synchronize the stored PARMS session.', error)
        }
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [user])

  const login = useCallback((email, password) => {
    const normalizedEmail = email.trim().toLocaleLowerCase()
    const matchedUser = loadUsers().find(
      (candidate) =>
        isValidSession(candidate) &&
        typeof candidate.email === 'string' &&
        typeof candidate.password === 'string' &&
        candidate.email.trim().toLocaleLowerCase() === normalizedEmail &&
        candidate.password === password,
    )

    if (!matchedUser) {
      return {
        success: false,
        message: 'The email or password is incorrect. Check your details and try again.',
      }
    }

    if (matchedUser.status === 'Inactive') {
      return {
        success: false,
        message: 'This account is inactive. Contact an Administrator to reactivate it.',
      }
    }

    const sessionUser = toSessionUser(matchedUser)
    writeStoredValue(STORAGE_KEYS.SESSION, sessionUser)
    setUser(sessionUser)
    return { success: true, user: sessionUser }
  }, [])

  const syncUser = useCallback((account) => {
    if (!account || user?.id !== account.id || !isValidSession(account)) {
      return
    }

    const sessionUser = toSessionUser(account)
    writeStoredValue(STORAGE_KEYS.SESSION, sessionUser)
    setUser(sessionUser)
  }, [user])

  const logout = useCallback(() => {
    removeStoredValue(STORAGE_KEYS.SESSION)
    setUser(null)
  }, [])

  const contextValue = useMemo(
    () => ({ user, login, logout, syncUser }),
    [user, login, logout, syncUser],
  )

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
}
