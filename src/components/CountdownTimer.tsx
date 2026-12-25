import { greetingConfig } from '../config/greetingConfig'
import { useCountdown } from '../hooks/useCountdown'
import { padCountdown } from '../lib/countdown'

export function CountdownTimer() {
  const { countdown, hero } = greetingConfig
  const parts = useCountdown(countdown.targetIso)

  if (parts.isComplete) {
    return (
      <div className="welcome-banner" role="status">
        <p className="welcome-kicker">{hero.kicker}</p>
        <h2>{hero.welcomeBanner}</h2>
        <p>{hero.welcomeLead}</p>
      </div>
    )
  }

  const units = [
    { label: countdown.units.days, value: padCountdown(parts.days, parts.days > 99 ? 3 : 2) },
    { label: countdown.units.hours, value: padCountdown(parts.hours) },
    { label: countdown.units.minutes, value: padCountdown(parts.minutes) },
    { label: countdown.units.seconds, value: padCountdown(parts.seconds) },
  ]

  return (
    <div className="countdown" aria-live="polite">
      <p className="countdown-label">{hero.countdownLabel}</p>
      <div className="countdown-grid">
        {units.map((unit) => (
          <div className="countdown-cell" key={unit.label}>
            <strong>{unit.value}</strong>
            <span>{unit.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
