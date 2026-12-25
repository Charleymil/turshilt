import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { greetingConfig, type VoucherTierId } from '../config/greetingConfig'
import type { GreetingPersonalization } from '../lib/personalization'
import type { VoucherSelection } from '../lib/personalization'
import { BrandLogo } from './BrandLogo'
import { GlobeMotif } from './GlobeMotif'

interface GiftCertificateProps {
  personalization: GreetingPersonalization
  selection: VoucherSelection
}

export function GiftCertificate({ personalization, selection }: GiftCertificateProps) {
  const { voucher, brand } = greetingConfig
  const locked = selection.mode === 'locked'
  const [previewTier, setPreviewTier] = useState<VoucherTierId>(voucher.defaultTier)
  const tierId = locked ? selection.tierId : previewTier
  const [side, setSide] = useState<'front' | 'back'>('front')
  const [qrSrc, setQrSrc] = useState('')

  const tier = useMemo(
    () => voucher.tiers.find((item) => item.id === tierId) ?? voucher.tiers[0],
    [tierId, voucher.tiers],
  )

  useEffect(() => {
    let cancelled = false
    QRCode.toDataURL(voucher.qrUrl, {
      margin: 1,
      width: 240,
      color: { dark: '#023667', light: '#FFFFFF' },
    })
      .then((src) => {
        if (!cancelled) setQrSrc(src)
      })
      .catch(() => {
        if (!cancelled) setQrSrc('')
      })
    return () => {
      cancelled = true
    }
  }, [voucher.qrUrl])

  if (selection.mode === 'hidden' || !tier) return null

  return (
    <section className="band voucher-section" id="voucher">
      <div className="section">
        <div className="section-heading">
          <p className="section-kicker">{voucher.kicker}</p>
          <h2>{voucher.title}</h2>
          <p>{voucher.intro}</p>
        </div>

        {locked ? null : (
          <div className="voucher-switcher" role="tablist" aria-label={voucher.switcherLabel}>
            {voucher.tiers.map((item) => (
              <button
                key={item.id}
                className={item.id === tier.id ? 'is-active' : ''}
                type="button"
                onClick={() => setPreviewTier(item.id)}
              >
                {item.amountLabel}
              </button>
            ))}
          </div>
        )}

        <div className="voucher-toolbar">
          <button
            className={side === 'front' ? 'is-active' : ''}
            type="button"
            onClick={() => setSide('front')}
          >
            {voucher.frontLabel}
          </button>
          <button
            className={side === 'back' ? 'is-active' : ''}
            type="button"
            onClick={() => setSide('back')}
          >
            {voucher.backLabel}
          </button>
        </div>

        <div className={`voucher-stage ${side === 'back' ? 'is-flipped' : ''}`}>
          <article className="voucher-card voucher-front">
            <div className="voucher-body">
              <BrandLogo variant="light" width={168} height={71} />
              <GlobeMotif />
              <h3>{voucher.frontTitle}</h3>
              <p className="voucher-amount">{tier.amountLabel}</p>
              <p className="voucher-kind">{voucher.kindLabel}</p>
              {personalization.organizationName ? (
                <p className="voucher-recipient">
                  {voucher.recipientLabel}: {personalization.organizationName}
                </p>
              ) : null}
              <p className="voucher-valid">{voucher.validity}</p>
            </div>
            <aside className="voucher-stub voucher-stub-front">
              <div className="voucher-qr-pill">
                {qrSrc ? (
                  <img className="voucher-qr" src={qrSrc} alt={voucher.qrAlt} width={120} height={120} />
                ) : (
                  <a href={voucher.qrUrl}>{brand.logoAlt}</a>
                )}
              </div>
              <p className="voucher-address">{voucher.stubAddress}</p>
            </aside>
          </article>

          <article className="voucher-card voucher-back">
            <aside className="voucher-stub voucher-stub-back" aria-hidden="true">
              <div className="voucher-barcode" />
            </aside>
            <div className="voucher-body">
              <BrandLogo variant="light" width={168} height={71} />
              <p className="voucher-amount voucher-amount-back">{tier.amountShort}</p>
              <p className="voucher-kind">{voucher.kindLabel}</p>
              <GlobeMotif />
              <p className="voucher-tagline">{voucher.backTagline}</p>
              <p className="voucher-copy">{voucher.backDescription}</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
