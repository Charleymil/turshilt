import { useMemo, useState } from 'react'
import { greetingConfig, type VoucherTierId } from '../config/greetingConfig'
import type { GreetingPersonalization, VoucherSelection } from '../lib/personalization'
import { FestiveDivider } from './FestiveDivider'
import { FireworksCanvas } from './FireworksCanvas'

interface GiftCertificateProps {
  personalization: GreetingPersonalization
  selection: VoucherSelection
}

export function GiftCertificate({ personalization, selection }: GiftCertificateProps) {
  const { voucher, organization } = greetingConfig
  const locked = selection.mode === 'locked'
  const [previewTier, setPreviewTier] = useState<VoucherTierId>(voucher.defaultTier)
  const tierId = locked ? selection.tierId : previewTier
  const [side, setSide] = useState<'front' | 'back'>('front')
  const [revealed, setRevealed] = useState(false)
  const [burstKey, setBurstKey] = useState(0)

  const tier = useMemo(
    () => voucher.tiers.find((item) => item.id === tierId) ?? voucher.tiers[0],
    [tierId, voucher.tiers],
  )

  if (selection.mode === 'hidden' || !tier) return null

  const reveal = () => {
    setRevealed(true)
    setBurstKey((value) => value + 1)
  }


  return (
    <section className="band voucher-section" id="voucher">
      <FireworksCanvas burstKey={burstKey} />
      <div className="section">
        <FestiveDivider />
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

            {personalization.organizationName ? (
              <p className="voucher-recipient">
                {voucher.recipientLabel} {personalization.organizationName}
              </p>
            ) : null}

            <div className={`voucher-stage is-revealed ${side === 'back' ? 'is-flipped' : ''}`}>
              <div className="voucher-flip-inner">
                <div className="voucher-face voucher-face-front">
                  <img className="voucher-art" src={voucher.frontImage} alt={voucher.frontAlt} width={1600} height={707} />
                </div>
                <div className="voucher-face voucher-face-back">
                  <img className="voucher-art" src={tier.backImage} alt={tier.backAlt} width={1600} height={707} />
                </div>
              </div>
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

        <div className="voucher-trainings">
          <a
            className="btn btn-primary"
            href={organization.trainingsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {voucher.trainingsLabel}
          </a>
        </div>
      </div>
    </section>
  )
}
