import { Link } from 'react-router-dom'
import { ShareLinkGenerator } from '../components/ShareLinkGenerator'
import { VoucherClaimsTable } from '../components/VoucherClaimsTable'
import { SnowfallCanvas } from '../components/SnowfallCanvas'
import { greetingConfig } from '../config/greetingConfig'
import { BrandLogo } from '../components/BrandLogo'

export function SharePage() {
  const { share } = greetingConfig

  return (
    <div className="page share-page">
      <SnowfallCanvas />
      <header className="share-header">
        <BrandLogo width={168} height={71} />
        <p className="section-kicker">{share.kicker}</p>
        <h1>{share.title}</h1>
        <p>{share.intro}</p>
        <Link className="btn btn-ghost" to="/">
          {share.backLabel}
        </Link>
      </header>
      <main>
        <ShareLinkGenerator />
        <VoucherClaimsTable />
      </main>
    </div>
  )
}
