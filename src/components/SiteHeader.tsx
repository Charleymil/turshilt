import { useSearchParams } from 'react-router-dom'
import { greetingConfig } from '../config/greetingConfig'
import { readVoucherCode } from '../lib/voucherClaim'
import { BrandLogo } from './BrandLogo'

export function SiteHeader() {
  const { nav, organization } = greetingConfig
  const [params] = useSearchParams()
  const voucherCode = readVoucherCode(params.toString())

  return (
    <header className="site-header">
      <a className="site-brand" href="#top">
        <BrandLogo width={132} height={56} />
      </a>
      <nav className="site-nav" aria-label="Цэс">
        <a href="#letter">{nav.letter}</a>
        {voucherCode ? <a href="#voucher">{nav.voucher}</a> : null}
        <a href={organization.trainingsUrl} target="_blank" rel="noopener noreferrer">
          {nav.trainings}
        </a>
        <a href="#footer">{nav.contact}</a>
      </nav>
      <span className="site-header-spacer" aria-hidden="true" />
    </header>
  )
}
