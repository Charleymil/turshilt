import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ShareLinkGenerator } from '../components/ShareLinkGenerator'
import { SnowfallCanvas } from '../components/SnowfallCanvas'
import { greetingConfig } from '../config/greetingConfig'
import { BrandLogo } from '../components/BrandLogo'

const ADMIN_SESSION_KEY = 'isa-share-admin'

function isAdminUnlocked(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1'
  } catch {
    return false
  }
}

export function SharePage() {
  const { share } = greetingConfig
  const [unlocked, setUnlocked] = useState(isAdminUnlocked)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const login = (event: FormEvent) => {
    event.preventDefault()
    if (password === greetingConfig.adminPassword) {
      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, '1')
      } catch {
        // Session storage may be unavailable; still unlock this view.
      }
      setUnlocked(true)
      setError('')
      setPassword('')
      return
    }
    setError(share.adminError)
  }

  const logout = () => {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY)
    } catch {
      // Ignore storage failures and lock the view anyway.
    }
    setUnlocked(false)
  }

  if (!unlocked) {
    return (
      <div className="page share-page share-gate">
        <SnowfallCanvas />
        <form className="admin-card" onSubmit={login}>
          <BrandLogo width={168} height={71} />
          <p className="section-kicker">{share.kicker}</p>
          <h1>{share.adminTitle}</h1>
          <label>
            {share.adminPasswordLabel}
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
            />
          </label>
          {error ? <p className="admin-error">{error}</p> : null}
          <button className="btn btn-primary" type="submit">
            {share.adminSubmit}
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="page share-page">
      <SnowfallCanvas />
      <header className="share-header">
        <BrandLogo width={168} height={71} />
        <p className="section-kicker">{share.kicker}</p>
        <h1>{share.title}</h1>
        <p>{share.intro}</p>
        <div className="share-header-actions">
          <Link className="btn btn-ghost" to="/">
            {share.backLabel}
          </Link>
          <button className="btn btn-ghost" type="button" onClick={logout}>
            {share.adminLogout}
          </button>
        </div>
      </header>
      <main>
        <ShareLinkGenerator />
      </main>
    </div>
  )
}
