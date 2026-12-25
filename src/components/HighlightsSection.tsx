import { useEffect, useRef, useState } from 'react'
import { greetingConfig, type HighlightConfig } from '../config/greetingConfig'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

function AnimatedStat({ item }: { item: HighlightConfig }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const [value, setValue] = useState(0)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setStarted(true)
      },
      { threshold: 0.4 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!started || reducedMotion) return

    const duration = 1400
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - (1 - progress) ** 3
      setValue(Math.round(item.value * eased))
      if (progress < 1) frame = window.requestAnimationFrame(tick)
    }

    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [item.value, reducedMotion, started])

  const shown = reducedMotion ? item.value : value
  const display =
    item.id === 'accreditation'
      ? 'ISO 9001'
      : `${shown.toLocaleString('mn-MN')}${item.suffix}`

  return (
    <div className="stat-card" ref={ref}>
      <strong>{display}</strong>
      <span>{item.label}</span>
      <p>{item.detail}</p>
    </div>
  )
}

export function HighlightsSection() {
  const { highlights, highlightsSection } = greetingConfig

  return (
    <section className="band band-glacier" id="highlights">
      <div className="section">
        <div className="section-heading">
          <p className="section-kicker">{highlightsSection.kicker}</p>
          <h2>{highlightsSection.title}</h2>
          <p>{highlightsSection.intro}</p>
        </div>
        <div className="stat-grid">
          {highlights.map((item) => (
            <AnimatedStat item={item} key={item.id} />
          ))}
        </div>
      </div>
    </section>
  )
}
