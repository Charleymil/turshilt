import { Link } from 'react-router-dom'
import { ShareLinkGenerator } from '../components/ShareLinkGenerator'
import { VoucherClaimsTable } from '../components/VoucherClaimsTable'
import { greetingConfig } from '../config/greetingConfig'
import { BrandLogo } from '../components/BrandLogo'
import { SiteSun } from '../components/SiteSun'

export function SharePage() {
  const { share } = greetingConfig

  return (
    <div className="page share-page">
      <SiteSun />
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
