
// import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
// import { UserRole } from '../types/auth'
// import { DynamicMenuItem } from '../types/menu'
// import { UserResponseDto } from '@shared/dtos/user/user.dto'
// import { fetchUserMenus, getFixedMenus } from '../services/menuService'
// import { checkRealInternet } from '../hooks/useNetwork'

// interface AuthContextType {
//   user: UserResponseDto | null
//   role: UserRole
//   menus: DynamicMenuItem[]
//   isAuthenticated: boolean
//   isLoading: boolean
//   login: (userName: string, password?: string) => Promise<UserResponseDto>
//   logout: () => void
//   setAuthUser: (user: UserResponseDto) => void
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined)

// const AUTH_STORAGE_KEY = 'pragati_mca_auth_user'
// const MENU_STORAGE_KEY = 'pragati_mca_user_menus'

// // Helper function to sync plant master data silently if online
// const syncMasterDataSilently = async (userData: UserResponseDto): Promise<void> => {
//   try {
//     const hasNet = await checkRealInternet()
//     if (!hasNet) {
//       console.log('Offline: Skipping background sync during login.')
//       return
//     }

//     const plant = String(userData.plant || '')
//     // const org = String(userData.orgCode || '')
//     // const branch = String(userData.branchCode || '')

//     if (!plant) return

//     // 1. Sync routes
//     if (window.api?.syncRoutes) {
//       try {
//         await window.api.syncRoutes(plant)
//       } catch (err) {
//         console.warn('Silent sync routes error:', err)
//       }
//     }

//     // 2. Sync supervisors
//     if (window.api?.syncSupervisors) {
//       try {
//         await window.api.syncSupervisors(plant)
//       } catch (err) {
//         console.warn('Silent sync supervisors error:', err)
//       }
//     }

//     // 3. Sync vendors
//     if (window.api?.syncVendors) {
//       try {
//         await window.api.syncVendors(plant)
//       } catch (err) {
//         console.warn('Silent sync vendors error:', err)
//       }
//     }

//     // 4. Sync user & permissions (Populates the local SQLite permissions table)
//     if (window.api?.syncUser) {
//       try {
//         await window.api.syncUser(plant, 'false')
//       } catch (err) {
//         console.warn('Silent sync user error:', err)
//       }
//     }
//   } catch (error) {
//     console.warn('Background sync failed during login:', error)
//   }
// }

// export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
//   // Load saved user from localStorage on app launch
//   const [user, setUser] = useState<UserResponseDto | null>(() => {
//     try {
//       const saved = localStorage.getItem(AUTH_STORAGE_KEY)
//       return saved ? JSON.parse(saved) : null
//     } catch {
//       return null
//     }
//   })

//   const [role, setRole] = useState<UserRole>('admin')

//   // Initial menu state from localStorage or fixed menus
//   const [menus, setMenus] = useState<DynamicMenuItem[]>(() => {
//     try {
//       const saved = localStorage.getItem(MENU_STORAGE_KEY)
//       return saved ? JSON.parse(saved) : getFixedMenus()
//     } catch {
//       return getFixedMenus()
//     }
//   })

//   const [isLoading, setIsLoading] = useState<boolean>(false)

//   // Map backend role to frontend UserRole
//   const mapRoleToUserRole = (rawRole: string): UserRole => {
//     const lower = (rawRole || '').toLowerCase()
//     if (lower.includes('staff') || lower.includes('operator')) return 'staff'
//     if (lower.includes('farmer')) return 'farmer'
//     return 'admin'
//   }

//   // Format user object
//   const formatUser = (userData: any): UserResponseDto => {
//     const rawName = userData.userName || 'User'
//     const initials = rawName.slice(0, 2).toUpperCase()

//     return {
//       ...userData,
//       name: rawName,
//       roleLabel: userData.role,
//       avatar: initials
//     }
//   }

//   // Load menus when user restores on app launch / page reload
//   useEffect(() => {
//     if (user) {
//       const userRole = mapRoleToUserRole(user.role)
//       setRole(userRole)

//       const targetUserId = user.userId || user.id
//       fetchUserMenus(targetUserId).then((dynamicMenus) => {
//         setMenus(dynamicMenus)
//         localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(dynamicMenus))
//       })
//     } else {
//       setMenus(getFixedMenus())
//       localStorage.removeItem(MENU_STORAGE_KEY)
//     }
//   }, [user])

//   // Login: Authenticates -> Syncs Master Data & User -> Fetches Menus
//   const login = async (userName: string, password = ''): Promise<UserResponseDto> => {
//     setIsLoading(true)
//     try {
//       // 1. Authenticate user credentials
//       const result = await window.api.login(userName, password)
//       if (!result || !result.id) {
//         throw new Error('Invalid user response from server')
//       }

//       const formatted = formatUser(result)
//       setUser(formatted)
//       localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(formatted))

//       const userRole = mapRoleToUserRole(formatted.role)
//       setRole(userRole)

//       // 2. Sync Master Data & User permissions into local database FIRST
//       await syncMasterDataSilently(formatted)

//       // 3. Fetch dynamic menu (Local database now has all fresh permissions!)
//       const targetUserId = formatted.userId || formatted.id
//       const dynamicMenus = await fetchUserMenus(targetUserId)
//       setMenus(dynamicMenus)
//       localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(dynamicMenus))

//       return formatted
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   const setAuthUser = (userData: UserResponseDto) => {
//     const formatted = formatUser(userData)
//     setUser(formatted)
//     localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(formatted))
//   }

//   const logout = () => {
//     setUser(null)
//     setMenus(getFixedMenus())
//     localStorage.removeItem(AUTH_STORAGE_KEY)
//     localStorage.removeItem(MENU_STORAGE_KEY)
//   }

//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         role,
//         menus,
//         isAuthenticated: !!user,
//         isLoading,
//         login,
//         logout,
//         setAuthUser
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   )
// }

// export const useAuth = (): AuthContextType => {
//   const context = useContext(AuthContext)
//   if (!context) {
//     throw new Error('useAuth must be used within an AuthProvider')
//   }
//   return context
// }


import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { UserRole } from '../types/auth'
import { DynamicMenuItem } from '../types/menu'
import { UserResponseDto } from '@shared/dtos/user/user.dto'
import { fetchUserMenuData, getFixedMenus } from '../services/menuService'
import { checkRealInternet } from '../hooks/useNetwork'

interface AuthContextType {
  user: UserResponseDto | null
  role: UserRole
  menus: DynamicMenuItem[]
  pushMenus: DynamicMenuItem[]
  isAuthenticated: boolean
  isLoading: boolean
  login: (userName: string, password?: string) => Promise<UserResponseDto>
  logout: () => void
  setAuthUser: (user: UserResponseDto) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const AUTH_STORAGE_KEY = 'pragati_mca_auth_user'
const MENU_STORAGE_KEY = 'pragati_mca_user_menus'
const PUSH_MENU_STORAGE_KEY = 'pragati_mca_user_push_menus'

// Helper function to sync plant master data silently if online
const syncMasterDataSilently = async (userData: UserResponseDto): Promise<void> => {
  try {
    const hasNet = await checkRealInternet()
    if (!hasNet) {
      console.log('Offline: Skipping background sync during login.')
      return
    }

    const plant = String(userData.plant || '')
    // const org = String(userData.orgCode || '')
    // const branch = String(userData.branchCode || '')

    if (!plant) return

    // 1. Sync routes
    if (window.api?.syncRoutes) {
      try {
        await window.api.syncRoutes(plant)
      } catch (err) {
        console.warn('Silent sync routes error:', err)
      }
    }

    // 2. Sync supervisors
    if (window.api?.syncSupervisors) {
      try {
        await window.api.syncSupervisors(plant)
      } catch (err) {
        console.warn('Silent sync supervisors error:', err)
      }
    }

    // 3. Sync vendors
    if (window.api?.syncVendors) {
      try {
        await window.api.syncVendors(plant)
      } catch (err) {
        console.warn('Silent sync vendors error:', err)
      }
    }

    // 4. Sync user & permissions (Populates the local SQLite permissions table)
    if (window.api?.syncUser) {
      try {
        await window.api.syncUser(plant, 'false')
      } catch (err) {
        console.warn('Silent sync user error:', err)
      }
    }

    // 5. Sync manual collection permissions for today
    if (window.api?.syncMannualPermission) {
      try {
        const today = new Date()
        const currentDate = [
          today.getFullYear(),
          String(today.getMonth() + 1).padStart(2, '0'),
          String(today.getDate()).padStart(2, '0')
        ].join('-')
        await window.api.syncMannualPermission(plant, currentDate)
      } catch (err) {
        console.warn('Silent sync manual permission error:', err)
      }
    }

  } catch (error) {
    console.warn('Background sync failed during login:', error)
  }
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load saved user from localStorage on app launch
  const [user, setUser] = useState<UserResponseDto | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const [role, setRole] = useState<UserRole>('admin')

  // Initial menu state from localStorage or fixed menus
  const [menus, setMenus] = useState<DynamicMenuItem[]>(() => {
    try {
      const saved = localStorage.getItem(MENU_STORAGE_KEY)
      return saved ? JSON.parse(saved) : getFixedMenus()
    } catch {
      return getFixedMenus()
    }
  })

  const [pushMenus, setPushMenus] = useState<DynamicMenuItem[]>(() => {
    try {
      const saved = localStorage.getItem(PUSH_MENU_STORAGE_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [isLoading, setIsLoading] = useState<boolean>(false)

  // Map backend role to frontend UserRole
  const mapRoleToUserRole = (rawRole: string): UserRole => {
    const lower = (rawRole || '').toLowerCase()
    if (lower.includes('staff') || lower.includes('operator')) return 'staff'
    if (lower.includes('farmer')) return 'farmer'
    return 'admin'
  }

  // Format user object
  const formatUser = (userData: any): UserResponseDto => {
    const rawName = userData.userName || 'User'
    const initials = rawName.slice(0, 2).toUpperCase()

    return {
      ...userData,
      name: rawName,
      roleLabel: userData.role,
      avatar: initials
    }
  }

  // Load menus when user restores on app launch / page reload
  useEffect(() => {
    if (user) {
      const userRole = mapRoleToUserRole(user.role)
      setRole(userRole)

      const targetUserId = user.userId || user.id
      fetchUserMenuData(targetUserId).then(({ menus: dynamicMenus, pushMenus: dynamicPushMenus }) => {
        setMenus(dynamicMenus)
        setPushMenus(dynamicPushMenus)
        localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(dynamicMenus))
        localStorage.setItem(PUSH_MENU_STORAGE_KEY, JSON.stringify(dynamicPushMenus))
      })
    } else {
      setMenus(getFixedMenus())
      setPushMenus([])
      localStorage.removeItem(MENU_STORAGE_KEY)
      localStorage.removeItem(PUSH_MENU_STORAGE_KEY)
    }
  }, [user])

  // Login: Authenticates -> Syncs Master Data & User -> Fetches Menus
  const login = async (userName: string, password = ''): Promise<UserResponseDto> => {
    setIsLoading(true)
    try {
      // 1. Authenticate user credentials
      const result = await window.api.login(userName, password)
      if (!result || !result.id) {
        throw new Error('Invalid user response from server')
      }

      const formatted = formatUser(result)
      setUser(formatted)
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(formatted))

      const userRole = mapRoleToUserRole(formatted.role)
      setRole(userRole)

      // 2. Sync Master Data & User permissions into local database FIRST
      await syncMasterDataSilently(formatted)

      // 3. Fetch dynamic menu (Local database now has all fresh permissions!)
      const targetUserId = formatted.userId || formatted.id
      const { menus: dynamicMenus, pushMenus: dynamicPushMenus } =
        await fetchUserMenuData(targetUserId)
      setMenus(dynamicMenus)
      setPushMenus(dynamicPushMenus)
      localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(dynamicMenus))
      localStorage.setItem(PUSH_MENU_STORAGE_KEY, JSON.stringify(dynamicPushMenus))

      return formatted
    } finally {
      setIsLoading(false)
    }
  }

  const setAuthUser = (userData: UserResponseDto) => {
    const formatted = formatUser(userData)
    setUser(formatted)
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(formatted))
  }

  const logout = () => {
    setUser(null)
    setMenus(getFixedMenus())
    setPushMenus([])
    localStorage.removeItem(AUTH_STORAGE_KEY)
    localStorage.removeItem(MENU_STORAGE_KEY)
    localStorage.removeItem(PUSH_MENU_STORAGE_KEY)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        menus,
        pushMenus,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        setAuthUser
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}