import { greetingConfig } from '../config/greetingConfig'
import type { GreetingPersonalization } from '../lib/personalization'
import { CountdownTimer } from './CountdownTimer'
import { HeroLightOrb } from './HeroLightOrb'
import { HeroSnowfall } from './HeroSnowfall'

interface HeroSectionProps {
  personalization: GreetingPersonalization
  hasVoucher: boolean
  onCelebrate: () => void
}

export function HeroSection({ personalization, hasVoucher, onCelebrate }: HeroSectionProps) {
  const { hero, organization } = greetingConfig

  const scrollTo = (selector: string) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' })
  }

  const celebrate = () => {
    onCelebrate()
    scrollTo(hasVoucher ? '#voucher' : '#letter')
  }

  return (
    <section className="hero" id="top">
      <img
        className="hero-photo"
        src="/images/isa-hero-final.jpg"
        alt=""
        width={1920}
        height={1080}
      />
      <div className="hero-fade" aria-hidden="true" />
      <HeroSnowfall />
      <HeroLightOrb />
      <div className="hero-layout">
        <div className="hero-inner">
          <h1 className="hero-title">
            <span>Шинэ оны</span>
            <span>мэнд хүргэе</span>
          </h1>
          <p className="hero-year">{hero.year}</p>
          <p className="hero-sub">{personalization.salutation}</p>
          <p className="hero-sub">{hero.subtitle}</p>
          {personalization.note ? <p className="hero-sub">{personalization.note}</p> : null}
          <div className="hero-actions">
            <a
              className="hero-btn hero-btn-primary"
              href="#letter"
              onClick={(event) => {
                event.preventDefault()
                scrollTo('#letter')
              }}
            >
              {hero.scrollCta}
            </a>
            {hasVoucher ? (
              <button className="hero-btn hero-btn-secondary" type="button" onClick={celebrate}>
                {hero.celebrateCta}
              </button>
            ) : (
              <a className="hero-btn hero-btn-secondary" href={organization.trainingsUrl} target="_blank" rel="noopener noreferrer">
                {hero.celebrateCta}
              </a>
            )}
          </div>
          <div className="hero-countdown">
            <CountdownTimer />
          </div>
        </div>
      </div>
    </section>
  )
}
