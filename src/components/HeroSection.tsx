import { greetingConfig } from '../config/greetingConfig'
import type { GreetingPersonalization } from '../lib/personalization'
import { ChristmasTree3D } from './ChristmasTree3D'
import { CountdownTimer } from './CountdownTimer'

interface HeroSectionProps {
  personalization: GreetingPersonalization
  onCelebrate: () => void
}

export function HeroSection({ personalization, onCelebrate }: HeroSectionProps) {
  const { hero } = greetingConfig

  return (
    <section className="hero" id="top">
      <img
        className="hero-photo"
        src="/images/isa-hero-winter.jpg"
        alt=""
        width={1280}
        height={720}
      />
      <div className="hero-fade" aria-hidden="true" />
      <div className="hero-layout">
        <div className="hero-inner">
          <p className="hero-kicker">{hero.kicker}</p>
          <h1 className="hero-title">{hero.title}</h1>
          <p className="hero-year">{hero.year}</p>
          <p className="hero-sub">{personalization.salutation}</p>
          <p className="hero-sub">{hero.subtitle}</p>
          {personalization.note ? <p className="hero-sub">{personalization.note}</p> : null}
          <div className="hero-actions">
            <a className="btn btn-primary" href="#letter">
              {hero.scrollCta}
            </a>
            <button className="hero-text-link" type="button" onClick={onCelebrate}>
              {hero.celebrateCta}
            </button>
          </div>
        </div>
        <ChristmasTree3D />
      </div>
      <div className="hero-countdown">
        <CountdownTimer />
      </div>
    </section>
  )
}
