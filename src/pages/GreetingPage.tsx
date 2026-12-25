import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AmbientMusicPlayer } from '../components/AmbientMusicPlayer'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { Footer } from '../components/Footer'
import { GiftCertificate } from '../components/GiftCertificate'
import { GreetingLetter } from '../components/GreetingLetter'
import { HeroLightOrb } from '../components/HeroLightOrb'
import { HeroSection } from '../components/HeroSection'
import { HeroSnowfall } from '../components/HeroSnowfall'
import { SiteHeader } from '../components/SiteHeader'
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
      <SiteHeader />
      <main>
        <HeroSection
          personalization={personalization}
          hasVoucher={Boolean(issued && tierId)}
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
      <Footer />
      <HeroSnowfall />
      <HeroLightOrb />
      <AmbientMusicPlayer />
      <span className="sr-only">{greetingConfig.meta.description}</span>
    </div>
  )
}
