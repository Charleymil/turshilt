import { greetingConfig } from '../config/greetingConfig'
import { BrandLogo } from './BrandLogo'
import { FestiveDivider } from './FestiveDivider'
import type { GreetingPersonalization } from '../lib/personalization'

interface GreetingLetterProps {
  personalization: GreetingPersonalization
}

export function GreetingLetter({ personalization }: GreetingLetterProps) {
  const { letter } = greetingConfig
  const { signature } = letter

  return (
    <section className="band" id="letter">
      <div className="section">
        <FestiveDivider />
        <div className="section-heading">
          <p className="section-kicker">{letter.kicker}</p>
          <h2>{letter.title}</h2>
        </div>

        <article className="letter-card">
          <div className="letter-card-top">
            <BrandLogo width={180} height={76} />
            <span className="letter-seal" aria-hidden="true">
              2027
            </span>
          </div>

          <p className="letter-salutation">{personalization.salutation},</p>

          {letter.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}

          {personalization.note ? (
            <blockquote className="letter-note">
              <span>{letter.noteLabel}</span>
              <p>{personalization.note}</p>
            </blockquote>
          ) : null}

          <footer className="letter-signature">
            <p>{signature.closing}</p>
            <div className="signature-block">
              {signature.photoUrl ? (
                <img
                  className="signature-photo"
                  src={signature.photoUrl}
                  alt={signature.photoAlt}
                  width={84}
                  height={84}
                />
              ) : (
                <div className="signature-photo-slot" aria-hidden="true">
                  ISA
                </div>
              )}
              <div className="signature-copy">
                {signature.signatureUrl ? (
                  <img
                    className="signature-mark"
                    src={signature.signatureUrl}
                    alt=""
                    width={220}
                    height={42}
                  />
                ) : (
                  <span className="signature-line" aria-hidden="true" />
                )}
                {signature.directorName ? <strong>{signature.directorName}</strong> : null}
                <span>{signature.directorTitle}</span>
                <strong>{signature.teamName}</strong>
                <span>{signature.organizationName}</span>
              </div>
            </div>
          </footer>
        </article>
      </div>
    </section>
  )
}
