import { useEffect, useState } from 'react'
import { getCountdownParts, type CountdownParts } from '../lib/countdown'

export function useCountdown(targetIso: string): CountdownParts {
  const [parts, setParts] = useState(() => getCountdownParts(targetIso))

  useEffect(() => {
    const tick = () => setParts(getCountdownParts(targetIso))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [targetIso])

  return parts
}
