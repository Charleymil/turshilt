import { greetingConfig } from '../config/greetingConfig'
import type { GreetingPersonalization } from '../lib/personalization'

interface GreetingLetterProps {
  personalization: GreetingPersonalization
}

export function GreetingLetter({ personalization }: GreetingLetterProps) {
  const { letter, brand } = greetingConfig
  const { signature } = letter

  return (
    <section className="section" id="letter">
      <div className="section-heading">
        <p className="section-kicker">{letter.kicker}</p>
        <h2>{letter.title}</h2>
      </div>

      <article className="letter-card">
        <div className="letter-card-top">
          <img src={brand.logoLight} alt={brand.logoAlt} width={180} height={76} />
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
          {signature.photoUrl ? (
            <img
              className="signature-photo"
              src={signature.photoUrl}
              alt={signature.photoAlt}
              width={72}
              height={72}
            />
          ) : null}
          {signature.directorName ? (
            <>
              <strong>{signature.directorName}</strong>
              <span>{signature.directorTitle}</span>
            </>
          ) : null}
          <strong>{signature.teamName}</strong>
          <span>{signature.organizationName}</span>
        </footer>
      </article>
    </section>
  )
}
