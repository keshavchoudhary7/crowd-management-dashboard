import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../auth'
import { useSites } from '../site'

export default function Layout({ children }: { children: ReactNode }) {
  const { email, signOut } = useAuth()
  const { sites, site, selectSite } = useSites()

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            CM
          </span>
          <div className="brand-text">
            <h1>Crowd Management</h1>
            <p>{site ? site.name : 'Loading sites'}</p>
          </div>
        </div>

        <nav className="nav">
          <NavLink to="/" end>
            Overview
          </NavLink>
          <NavLink to="/entries">Crowd entries</NavLink>
        </nav>

        <div className="topbar-right">
          {sites.length > 1 && (
            <label className="site-picker">
              <span>Site</span>
              <select value={site?.siteId ?? ''} onChange={(event) => selectSite(event.target.value)}>
                {sites.map((item) => (
                  <option key={item.siteId} value={item.siteId}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <span className="account">{email}</span>
          <button type="button" className="link-button" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>

      <main className="page">{children}</main>
    </div>
  )
}
