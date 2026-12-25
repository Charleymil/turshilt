import { Link } from 'react-router-dom'
import { greetingConfig } from '../config/greetingConfig'

export function Footer() {
  const { brand, footer, organization } = greetingConfig

  return (
    <footer className="site-footer" id="contact">
      <img src={brand.logoDark} alt={brand.logoAlt} width={168} height={71} />
      <p className="footer-blessing">{footer.blessing}</p>
      <p className="footer-tagline">{organization.tagline}</p>
      <address>
        {organization.address}
        <br />
        <a href={`mailto:${organization.email}`}>{organization.email}</a>
        <span aria-hidden="true"> · </span>
        <a href={organization.website} target="_blank" rel="noreferrer">
          {footer.websiteLabel}
        </a>
      </address>
      <p className="footer-copy">{footer.copyright}</p>
      <Link className="footer-share" to="/share">
        {footer.shareLinkLabel}
      </Link>
    </footer>
  )
}
