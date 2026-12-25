import { useState } from 'react'
import { greetingConfig, type GreetingCardConfig } from '../config/greetingConfig'
import { resolveVideoUrl } from '../lib/video'
import { GreetingModal } from './GreetingModal'

export function VideoGreetings() {
  const { cards, cardsSection } = greetingConfig
  const [active, setActive] = useState<GreetingCardConfig | null>(null)

  return (
    <section className="band band-navy" id="greetings">
      <div className="section">
        <div className="section-heading">
          <p className="section-kicker">{cardsSection.kicker}</p>
          <h2>{cardsSection.title}</h2>
          <p>{cardsSection.intro}</p>
        </div>

        <div className="card-grid">
          {cards.map((card) => {
            const hasVideo = resolveVideoUrl(card.videoUrl).kind !== 'none'
            return (
              <button
                className="greeting-card"
                type="button"
                key={card.id}
                onClick={() => setActive(card)}
              >
                <span className="greeting-card-number">{card.number}</span>
                <span className="greeting-card-kicker">{card.kicker}</span>
                <strong>{card.title}</strong>
                <span className="greeting-card-summary">{card.summary}</span>
                <span className="greeting-card-status">
                  {hasVideo ? greetingConfig.ui.videoGreeting : card.statusLabel}
                </span>
                <span className="greeting-card-open">{card.openLabel}</span>
              </button>
            )
          })}
        </div>

        <GreetingModal card={active} onClose={() => setActive(null)} />
      </div>
    </section>
  )
}
