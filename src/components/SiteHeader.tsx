import { greetingConfig } from '../config/greetingConfig'

export function SiteHeader() {
  const { brand, nav, organization, event } = greetingConfig

  return (
    <header className="site-header">
      <a className="site-brand" href="#top">
        <img src={brand.logoDark} alt={brand.logoAlt} width={132} height={56} />
        <span>
          <strong>{organization.shortName}</strong>
          <small>Шинэ он · 2027</small>
        </span>
      </a>
      <nav className="site-nav" aria-label="Цэс">
        <a href="#letter">{nav.letter}</a>
        <a href="#greetings">{nav.greetings}</a>
        <a href="#highlights">{nav.highlights}</a>
        {event.enabled ? <a href="#invitation">{nav.invitation}</a> : null}
        <a href="#contact">{nav.contact}</a>
      </nav>
    </header>
  )
}
