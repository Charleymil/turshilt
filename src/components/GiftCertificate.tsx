import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { greetingConfig, type VoucherTierId } from '../config/greetingConfig'
import type { GreetingPersonalization, VoucherSelection } from '../lib/personalization'
import { FireworksCanvas } from './FireworksCanvas'
import { GlobeMotif } from './GlobeMotif'

interface GiftCertificateProps {
  personalization: GreetingPersonalization
  selection: VoucherSelection
}

async function makeQr(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    margin: 1,
    width: 240,
    color: { dark: '#FFFFFF', light: '#001F9E' },
  })
}

export function GiftCertificate({ personalization, selection }: GiftCertificateProps) {
  const { voucher, brand } = greetingConfig
  const locked = selection.mode === 'locked'
  const [previewTier, setPreviewTier] = useState<VoucherTierId>(voucher.defaultTier)
  const tierId = locked ? selection.tierId : previewTier
  const [side, setSide] = useState<'front' | 'back'>('front')
  const [revealed, setRevealed] = useState(false)
  const [burstKey, setBurstKey] = useState(0)
  const [qrSite, setQrSite] = useState('')
  const [qrSocial, setQrSocial] = useState('')

  const tier = useMemo(
    () => voucher.tiers.find((item) => item.id === tierId) ?? voucher.tiers[0],
    [tierId, voucher.tiers],
  )

  useEffect(() => {
    let cancelled = false
    Promise.all([makeQr(voucher.qrUrl), makeQr(voucher.qrSocialUrl)])
      .then(([site, social]) => {
        if (cancelled) return
        setQrSite(site)
        setQrSocial(social)
      })
      .catch(() => {
        if (cancelled) return
        setQrSite('')
        setQrSocial('')
      })
    return () => {
      cancelled = true
    }
  }, [voucher.qrSocialUrl, voucher.qrUrl])

  if (selection.mode === 'hidden' || !tier) return null

  const reveal = () => {
    setRevealed(true)
    setBurstKey((value) => value + 1)
  }

  return (
    <section className="band voucher-section" id="voucher">
      <FireworksCanvas burstKey={burstKey} />
      <div className="section">
        <div className="section-heading">
          <p className="section-kicker">{voucher.kicker}</p>
          <h2>{voucher.title}</h2>
          <p>{voucher.intro}</p>
        </div>

        {!revealed ? (
          <button className="voucher-reveal" type="button" onClick={reveal}>
            <span className="voucher-reveal-kicker">{voucher.frontTitle}</span>
            <strong>{voucher.revealLabel}</strong>
          </button>
        ) : (
          <>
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

            <div className={`voucher-stage is-revealed ${side === 'back' ? 'is-flipped' : ''}`}>
              <article className="voucher-card voucher-front">
                <div className="voucher-front-main">
                  <img
                    className="voucher-logo"
                    src={brand.logoLight}
                    alt={brand.logoAlt}
                    width={168}
                    height={71}
                  />
                  <div className="voucher-front-center">
                    <GlobeMotif />
                    <h3>{voucher.frontTitle}</h3>
                    <p className="voucher-valid">{voucher.validity}</p>
                    {personalization.organizationName ? (
                      <p className="voucher-recipient">
                        {voucher.recipientLabel} {personalization.organizationName}
                      </p>
                    ) : null}
                  </div>
                </div>
                <aside className="voucher-band voucher-band-right">
                  <div className="voucher-pill">
                    {qrSite ? (
                      <img src={qrSite} alt={voucher.qrAlt} width={88} height={88} />
                    ) : (
                      <a href={voucher.qrUrl}>{voucher.qrAlt}</a>
                    )}
                    {qrSocial ? (
                      <img src={qrSocial} alt={voucher.qrSocialAlt} width={88} height={88} />
                    ) : (
                      <a href={voucher.qrSocialUrl}>{voucher.qrSocialAlt}</a>
                    )}
                    <p className="voucher-address">{voucher.stubAddress}</p>
                  </div>
                </aside>
              </article>

              <article className="voucher-card voucher-back">
                <aside className="voucher-band voucher-band-left">
                  <div className="voucher-pill voucher-pill-barcode" aria-hidden="true">
                    <div className="voucher-barcode" />
                  </div>
                </aside>
                <div className="voucher-back-main">
                  <img
                    className="voucher-logo"
                    src={brand.logoLight}
                    alt={brand.logoAlt}
                    width={168}
                    height={71}
                  />
                  <div className="voucher-back-hero">
                    <p className="voucher-course">{voucher.courseLabel}</p>
                    <p className="voucher-amount">{tier.amountLabel}</p>
                    <p className="voucher-kind-short">{voucher.kindShort}</p>
                    <GlobeMotif />
                  </div>
                  <div className="voucher-back-copy">
                    <p className="voucher-tagline">{voucher.backTagline}</p>
                    <p className="voucher-copy">{voucher.backDescription}</p>
                  </div>
                </div>
              </article>
            </div>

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
              <button type="button" onClick={() => setBurstKey((value) => value + 1)}>
                {voucher.replayLabel}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
