import { greetingConfig } from '../config/greetingConfig'
import type { GreetingPersonalization } from '../lib/personalization'
import { CountdownTimer } from './CountdownTimer'

interface HeroSectionProps {
  personalization: GreetingPersonalization
  onCelebrate: () => void
}

export function HeroSection({ personalization, onCelebrate }: HeroSectionProps) {
  const { brand, hero, organization } = greetingConfig

  return (
    <section className="hero" id="top">
      <div className="hero-aurora" aria-hidden="true" />
      <div className="hero-grid" aria-hidden="true" />
      <svg className="hero-globe" viewBox="0 0 520 520" aria-hidden="true">
        <circle cx="260" cy="260" r="198" fill="none" stroke="#8AE1FF" strokeOpacity="0.28" />
        <circle cx="260" cy="260" r="148" fill="none" stroke="#8AE1FF" strokeOpacity="0.18" />
        <ellipse cx="260" cy="260" rx="198" ry="78" fill="none" stroke="#8AE1FF" strokeOpacity="0.22" />
        <ellipse cx="260" cy="260" rx="78" ry="198" fill="none" stroke="#8AE1FF" strokeOpacity="0.22" />
        <path d="M62 260h396M260 62v396" stroke="#8AE1FF" strokeOpacity="0.16" />
        <circle cx="260" cy="260" r="8" fill="#8AE1FF" fillOpacity="0.7" />
      </svg>
      <div className="hero-layout">
        <div className="hero-copy">
          <img className="hero-logo" src={brand.logoDark} alt={brand.logoAlt} width={218} height={92} />
          <p className="hero-kicker">{hero.kicker}</p>
          <p className="hero-salutation">{personalization.salutation}</p>
          <h1 className="hero-title">{hero.title}</h1>
          <p className="hero-year">{hero.year}</p>
          <p className="hero-tagline">{hero.subtitle}</p>
          <p className="hero-org">
            {organization.shortName} — {organization.legalName}
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#letter">
              {hero.scrollCta}
            </a>
            <button className="btn btn-ghost" type="button" onClick={onCelebrate}>
              {hero.celebrateCta}
            </button>
          </div>
        </div>
        <div className="hero-aside">
          <CountdownTimer />
        </div>
      </div>
    </section>
  )
}
