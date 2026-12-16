import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { fetchSites, type Site } from './api/client'
import { useAuth } from './auth'

const SITE_KEY = 'cm.site'

type SiteValue = {
  sites: Site[]
  site: Site | null
  selectSite: (siteId: string) => void
  loading: boolean
  error: string | null
}

const SiteContext = createContext<SiteValue | null>(null)

export function SiteProvider({ children }: { children: ReactNode }) {
  const { token, signOut } = useAuth()
  const [sites, setSites] = useState<Site[]>([])
  const [selectedId, setSelectedId] = useState(() => localStorage.getItem(SITE_KEY) ?? '')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    let active = true

    setLoading(true)
    fetchSites(token)
      .then((list) => {
        if (!active) return
        setSites(list)
        setError(null)
      })
      .catch((err: Error & { status?: number }) => {
        if (!active) return
        if (err.status === 401) {
          signOut()
          return
        }
        setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [token, signOut])

  const site = sites.find((item) => item.siteId === selectedId) ?? sites[0] ?? null

  function selectSite(siteId: string) {
    setSelectedId(siteId)
    localStorage.setItem(SITE_KEY, siteId)
  }

  return (
    <SiteContext.Provider value={{ sites, site, selectSite, loading, error }}>{children}</SiteContext.Provider>
  )
}

export function useSites() {
  const context = useContext(SiteContext)
  if (!context) throw new Error('useSites used outside SiteProvider')
  return context
}
