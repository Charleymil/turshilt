import { Link, useSearchParams } from 'react-router-dom'
import { greetingConfig } from '../config/greetingConfig'
import { readVoucherSelection } from '../lib/personalization'
import { BrandLogo } from './BrandLogo'

export function SiteHeader() {
  const { nav, share, organization } = greetingConfig
  const [params] = useSearchParams()
  const voucher = readVoucherSelection(params.toString())

  return (
    <header className="site-header">
      <a className="site-brand" href="#top">
        <BrandLogo width={132} height={56} />
      </a>
      <nav className="site-nav" aria-label="Цэс">
        <a href="#letter">{nav.letter}</a>
        {voucher.mode !== 'hidden' ? <a href="#voucher">{nav.voucher}</a> : null}
        <a href={organization.trainingsUrl} target="_blank" rel="noopener noreferrer">
          {nav.trainings}
        </a>
        <a href="#contact">{nav.contact}</a>
      </nav>
      <Link className="btn btn-primary header-cta" to="/share">
        {share.headerCta}
      </Link>
    </header>
  )
}
