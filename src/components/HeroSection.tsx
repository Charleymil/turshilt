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
      <div className="hero-ornament" aria-hidden="true" />
      <div className="hero-inner">
        <img className="hero-logo" src={brand.logoDark} alt={brand.logoAlt} width={218} height={92} />
        <p className="hero-kicker">{hero.kicker}</p>
        <p className="hero-salutation">{personalization.salutation}</p>
        <h1 className="hero-title">{hero.title}</h1>
        <p className="hero-year">{hero.year}</p>
        <p className="hero-tagline">{hero.subtitle}</p>
        <p className="hero-org">
          {organization.shortName} — {organization.legalName}
        </p>
        <CountdownTimer />
        <div className="hero-actions">
          <a className="btn btn-gold" href="#letter">
            {hero.scrollCta}
          </a>
          <button className="btn btn-ghost" type="button" onClick={onCelebrate}>
            {hero.celebrateCta}
          </button>
        </div>
      </div>
    </section>
  )
}
