import { greetingConfig } from '../config/greetingConfig'
import type { GreetingPersonalization } from '../lib/personalization'
import { ChristmasTree3D } from './ChristmasTree3D'
import { CountdownTimer } from './CountdownTimer'

interface HeroSectionProps {
  personalization: GreetingPersonalization
  hasVoucher: boolean
  onCelebrate: () => void
}

export function HeroSection({ personalization, hasVoucher, onCelebrate }: HeroSectionProps) {
  const { hero } = greetingConfig

  const scrollTo = (selector: string) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' })
  }

  const celebrate = () => {
    if (hasVoucher && document.querySelector('#voucher')) {
      onCelebrate()
      scrollTo('#voucher')
      return
    }
    scrollTo('#letter')
  }

  return (
    <section className="hero" id="top">
      <div className="hero-layout">
        <div className="hero-inner">
          <h1 className="hero-title">
            <span>Шинэ оны</span>
            <span>мэнд хүргэе!</span>
          </h1>
          <p className="hero-year">{hero.year}</p>
          <p className="hero-sub">{personalization.salutation}</p>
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
            <button className="hero-btn hero-btn-secondary" type="button" onClick={celebrate}>
              {hero.celebrateCta}
            </button>
          </div>
          <div className="hero-countdown">
            <CountdownTimer />
          </div>
        </div>
        <ChristmasTree3D />
      </div>
    </section>
  )
}
