import { Link } from 'react-router-dom'
import { greetingConfig } from '../config/greetingConfig'

export function SiteHeader() {
  const { brand, nav, event, share } = greetingConfig

  return (
    <header className="site-header">
      <a className="site-brand" href="#top">
        <img src={brand.logoDark} alt={brand.logoAlt} width={132} height={56} />
      </a>
      <nav className="site-nav" aria-label="Цэс">
        <a href="#letter">{nav.letter}</a>
        <a href="#highlights">{nav.about}</a>
        {event.enabled ? <a href="#invitation">{nav.invitation}</a> : <a href="#greetings">{nav.greetings}</a>}
        <a href="#contact">{nav.contact}</a>
      </nav>
      <Link className="btn btn-primary header-cta" to="/share">
        {share.headerCta}
      </Link>
    </header>
  )
}
