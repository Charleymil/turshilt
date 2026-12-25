import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { Footer } from '../components/Footer'
import { GiftCertificate } from '../components/GiftCertificate'
import { GreetingLetter } from '../components/GreetingLetter'
import { HeroSection } from '../components/HeroSection'
import { SiteHeader } from '../components/SiteHeader'
import { SiteSun } from '../components/SiteSun'
import { greetingConfig, type VoucherTierId } from '../config/greetingConfig'
import { readPersonalization } from '../lib/personalization'
import { lookupVoucher, readVoucherCode, type VoucherLookup } from '../lib/voucherClaim'

export function GreetingPage() {
  const [params] = useSearchParams()
  const personalization = useMemo(() => readPersonalization(params.toString()), [params])
  const voucherCode = useMemo(() => readVoucherCode(params.toString()), [params])
  const [burstKey, setBurstKey] = useState(0)
  const [issued, setIssued] = useState<VoucherLookup | null>(null)

  useEffect(() => {
    let cancelled = false
    setIssued(null)
    if (!voucherCode) return
    void lookupVoucher(voucherCode).then((result) => {
      if (!cancelled) setIssued(result)
    })
    return () => {
      cancelled = true
    }
  }, [voucherCode])

  const amount = issued?.amount
  const tierId: VoucherTierId | null =
    amount === '100' || amount === '300' || amount === '400' ? amount : null

  return (
    <div className="page">
      <ConfettiBurst burstKey={burstKey} />
      <SiteSun />
      <SiteHeader />
      <main>
        <HeroSection
          personalization={personalization}
          onCelebrate={() => setBurstKey((value) => value + 1)}
        />
        <GreetingLetter personalization={personalization} />
        {issued && tierId ? (
          <GiftCertificate
            personalization={personalization}
            amount={tierId}
            voucherCode={issued.code}
            organizationName={issued.organization}
          />
        ) : (
          <div className="voucher-trainings">
            <a
              className="btn btn-primary"
              href={greetingConfig.organization.trainingsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {greetingConfig.voucher.trainingsLabel}
            </a>
          </div>
        )}
      </main>
      <div className="closing-banner" aria-hidden="true">
        <img src="/images/isa-gala-winter.jpg" alt="" width={1280} height={720} />
      </div>
      <Footer />
      <span className="sr-only">{greetingConfig.meta.description}</span>
    </div>
  )
}
