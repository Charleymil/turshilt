import { useEffect } from 'react'
import { greetingConfig, type GreetingCardConfig } from '../config/greetingConfig'
import { resolveVideoUrl } from '../lib/video'

interface GreetingModalProps {
  card: GreetingCardConfig | null
  onClose: () => void
}

export function GreetingModal({ card, onClose }: GreetingModalProps) {
  useEffect(() => {
    if (!card) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [card, onClose])

  if (!card) return null

  const video = resolveVideoUrl(card.videoUrl)

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="greeting-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="modal-close" type="button" onClick={onClose} aria-label={greetingConfig.ui.close}>
          ×
        </button>
        <p className="section-kicker">
          {card.number} · {card.kicker}
        </p>
        <h2 id="greeting-modal-title">{card.title}</h2>

        {video.kind === 'youtube' ? (
          <div className="video-frame">
            <iframe
              src={video.src}
              title={card.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : null}

        {video.kind === 'mp4' ? (
          <div className="video-frame">
            <video src={video.src} poster={card.posterUrl || undefined} controls playsInline />
          </div>
        ) : null}

        <div className="modal-body">
          {card.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </div>
  )
}
