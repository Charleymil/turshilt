export interface CountdownParts {
  totalMs: number
  days: number
  hours: number
  minutes: number
  seconds: number
  isComplete: boolean
}

export function getCountdownParts(targetIso: string, nowMs = Date.now()): CountdownParts {
  const targetMs = Date.parse(targetIso)
  const totalMs = Number.isFinite(targetMs) ? Math.max(0, targetMs - nowMs) : 0
  const totalSeconds = Math.floor(totalMs / 1000)

  return {
    totalMs,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    isComplete: totalMs <= 0,
  }
}

export function padCountdown(value: number, minDigits = 2): string {
  return String(value).padStart(minDigits, '0')
}
