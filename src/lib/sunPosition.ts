export interface SunViewport {
  x: number
  y: number
}

const EVENT_NAME = 'isa-sun-move'
const DEFAULT_SUN: SunViewport = { x: 0.82, y: 0.2 }

let current: SunViewport = { ...DEFAULT_SUN }

export function getSunPosition(): SunViewport {
  return current
}

export function setSunPosition(next: SunViewport): void {
  current = {
    x: Math.min(0.96, Math.max(0.04, next.x)),
    y: Math.min(0.94, Math.max(0.06, next.y)),
  }
  window.dispatchEvent(new CustomEvent<SunViewport>(EVENT_NAME, { detail: current }))
}

export function subscribeSunPosition(listener: (position: SunViewport) => void): () => void {
  const onMove = (event: Event) => {
    listener((event as CustomEvent<SunViewport>).detail)
  }
  window.addEventListener(EVENT_NAME, onMove)
  listener(current)
  return () => window.removeEventListener(EVENT_NAME, onMove)
}
