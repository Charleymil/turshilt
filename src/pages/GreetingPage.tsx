import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { Footer } from '../components/Footer'
import { GreetingLetter } from '../components/GreetingLetter'
import { HeroSection } from '../components/HeroSection'
import { HighlightsSection } from '../components/HighlightsSection'
import { SiteHeader } from '../components/SiteHeader'
import { SnowfallCanvas } from '../components/SnowfallCanvas'
import { VideoGreetings } from '../components/VideoGreetings'
import { greetingConfig } from '../config/greetingConfig'
import { readPersonalization } from '../lib/personalization'

export function GreetingPage() {
  const [params] = useSearchParams()
  const personalization = useMemo(() => readPersonalization(params.toString()), [params])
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
        <VideoGreetings />
        <HighlightsSection />
      </main>
      <div className="closing-banner" aria-hidden="true">
        <img src="/images/isa-gala-winter.jpg" alt="" width={1280} height={720} />
      </div>
      <Footer />
      <span className="sr-only">{greetingConfig.meta.description}</span>
    </div>
  )
}
