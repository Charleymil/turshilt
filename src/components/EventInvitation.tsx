import { greetingConfig } from '../config/greetingConfig'

export function EventInvitation() {
  const { event } = greetingConfig
  if (!event.enabled) return null

  return (
    <section className="band event-invite" id="invitation">
      <img
        className="invite-photo"
        src="/images/isa-gala-winter.jpg"
        alt=""
        width={1280}
        height={720}
      />
      <div className="invite-fade" aria-hidden="true" />
      <div className="section">
        <div className="section-heading">
          <p className="section-kicker">{event.kicker}</p>
          <h2>{event.title}</h2>
          <p>{event.intro}</p>
        </div>

        <div className="event-meta">
          <div>
            <span>{greetingConfig.ui.date}</span>
            <strong>{event.dateLabel}</strong>
          </div>
          <div>
            <span>{greetingConfig.ui.time}</span>
            <strong>{event.timeLabel}</strong>
          </div>
        </div>

        <div className="event-layout">
          <div className="timeline-card">
            <h3>{event.programTitle}</h3>
            <ol className="timeline">
              {event.program.map((step, index) => (
                <li key={`${step.time}-${step.title}`}>
                  <span className="timeline-index">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <time>{step.time}</time>
                    <strong>{step.title}</strong>
                    <p>{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <aside className="venue-card">
            <p className="section-kicker">{greetingConfig.ui.venue}</p>
            <h3>{event.venueName}</h3>
            <p>{event.venueAddress}</p>
            <a className="btn btn-primary" href={event.mapsUrl} target="_blank" rel="noreferrer">
              {event.mapsLabel}
            </a>
          </aside>
        </div>
      </div>
    </section>
  )
}
