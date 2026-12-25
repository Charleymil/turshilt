import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { Footer } from '../components/Footer'
import { GiftCertificate } from '../components/GiftCertificate'
import { GreetingLetter } from '../components/GreetingLetter'
import { HeroSection } from '../components/HeroSection'
import { SiteHeader } from '../components/SiteHeader'
import { SnowfallCanvas } from '../components/SnowfallCanvas'
import { greetingConfig } from '../config/greetingConfig'
import { readPersonalization, readVoucherSelection } from '../lib/personalization'
import { readVoucherCode } from '../lib/voucherClaim'

export function GreetingPage() {
  const [params] = useSearchParams()
  const personalization = useMemo(() => readPersonalization(params.toString()), [params])
  const voucher = useMemo(() => readVoucherSelection(params.toString()), [params])
  const voucherCode = useMemo(() => readVoucherCode(params.toString()), [params])
  const [burstKey, setBurstKey] = useState(0)

  return (
    <div className="page">
      <SnowfallCanvas />
      <ConfettiBurst burstKey={burstKey} />
      <SiteHeader />
      <main>
        <HeroSection
          personalization={personalization}
          onCelebrate={() => setBurstKey((value) => value + 1)}
        />
        <GreetingLetter personalization={personalization} />
        <GiftCertificate
          personalization={personalization}
          selection={voucher}
          voucherCode={voucherCode}
        />
      </main>
      <div className="closing-banner" aria-hidden="true">
        <img src="/images/isa-gala-winter.jpg" alt="" width={1280} height={720} />
      </div>
      <Footer />
      <span className="sr-only">{greetingConfig.meta.description}</span>
    </div>
  )
}
