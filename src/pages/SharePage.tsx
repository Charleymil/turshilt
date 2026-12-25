import { Link } from 'react-router-dom'
import { ShareLinkGenerator } from '../components/ShareLinkGenerator'
import { SnowfallCanvas } from '../components/SnowfallCanvas'
import { greetingConfig } from '../config/greetingConfig'

export function SharePage() {
  const { brand, share } = greetingConfig

  return (
    <div className="page share-page">
      <SnowfallCanvas />
      <div className="share-hero">
        <header className="share-header">
          <img src={brand.logoDark} alt={brand.logoAlt} width={168} height={71} />
          <p className="section-kicker">{share.kicker}</p>
          <h1>{share.title}</h1>
          <p>{share.intro}</p>
          <Link className="btn btn-ghost" to="/">
            {share.backLabel}
          </Link>
        </header>
      </div>
      <main>
        <ShareLinkGenerator />
      </main>
    </div>
  )
}
