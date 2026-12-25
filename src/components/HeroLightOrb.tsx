import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

const IMAGE_WIDTH = 1920
const IMAGE_HEIGHT = 1080
const TREE = { x: 1288, y: 548 }
const ORBIT_RX = 292
const ORBIT_RY = 318
const ORBIT_MS = 16000
const HOLD_MS = 2500
const RETURN_MS = 1100

interface Point {
  x: number
  y: number
}

function coverPoint(
  imageX: number,
  imageY: number,
  heroWidth: number,
  heroHeight: number,
  objectX: number,
  objectY: number,
): Point {
  const scale = Math.max(heroWidth / IMAGE_WIDTH, heroHeight / IMAGE_HEIGHT)
  const displayWidth = IMAGE_WIDTH * scale
  const displayHeight = IMAGE_HEIGHT * scale
  const offsetX = (heroWidth - displayWidth) * objectX
  const offsetY = (heroHeight - displayHeight) * objectY
  return {
    x: offsetX + imageX * scale,
    y: offsetY + imageY * scale,
  }
}

const START_ANGLE = Math.atan2((220 - TREE.y) / ORBIT_RY, (1572 - TREE.x) / ORBIT_RX)

function orbitPoint(time: number, heroWidth: number, heroHeight: number, objectX: number): Point {
  const angle = START_ANGLE + (time / ORBIT_MS) * Math.PI * 2
  return coverPoint(
    TREE.x + Math.cos(angle) * ORBIT_RX,
    TREE.y + Math.sin(angle) * ORBIT_RY,
    heroWidth,
    heroHeight,
    objectX,
    0.5,
  )
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2
}

export function HeroLightOrb() {
  const orbRef = useRef<HTMLButtonElement | null>(null)
  const washRef = useRef<HTMLDivElement | null>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const orb = orbRef.current
    const wash = washRef.current
    const hero = orb?.closest('.hero')
    if (!orb || !wash || !(hero instanceof HTMLElement)) return

    let frame = 0
    let mode: 'orbit' | 'drag' | 'hold' | 'return' = 'orbit'
    let holdUntil = 0
    let returnStarted = 0
    let returnFrom: Point = { x: 0, y: 0 }
    let current: Point = { x: 0, y: 0 }
    const started = performance.now()

    const objectX = () => (window.matchMedia('(max-width: 859px)').matches ? 0.72 : 0.5)

    const place = (point: Point) => {
      const box = hero.getBoundingClientRect()
      const pad = 36
      current = {
        x: Math.min(box.width - pad, Math.max(pad, point.x)),
        y: Math.min(box.height - pad, Math.max(pad, point.y)),
      }
      const left = `${current.x}px`
      const top = `${current.y}px`
      orb.style.left = left
      orb.style.top = top
      wash.style.left = left
      wash.style.top = top
    }

    const heroPoint = (clientX: number, clientY: number): Point => {
      const box = hero.getBoundingClientRect()
      const pad = 28
      return {
        x: Math.min(box.width - pad, Math.max(pad, clientX - box.left)),
        y: Math.min(box.height - pad, Math.max(pad, clientY - box.top)),
      }
    }

    const tick = (now: number) => {
      const box = hero.getBoundingClientRect()
      const elapsed = reducedMotion ? 0 : now - started
      if (mode === 'orbit') {
        place(orbitPoint(elapsed, box.width, box.height, objectX()))
      } else if (mode === 'hold' && now >= holdUntil) {
        mode = 'return'
        returnStarted = now
        returnFrom = current
      } else if (mode === 'return') {
        const target = orbitPoint(elapsed, box.width, box.height, objectX())
        const t = Math.min(1, (now - returnStarted) / RETURN_MS)
        const eased = easeInOut(t)
        place({
          x: returnFrom.x + (target.x - returnFrom.x) * eased,
          y: returnFrom.y + (target.y - returnFrom.y) * eased,
        })
        if (t >= 1) mode = 'orbit'
      }
      frame = window.requestAnimationFrame(tick)
    }

    const onPointerDown = (event: PointerEvent) => {
      event.preventDefault()
      mode = 'drag'
      orb.classList.add('is-dragging')
      orb.setPointerCapture(event.pointerId)
      place(heroPoint(event.clientX, event.clientY))
    }

    const onPointerMove = (event: PointerEvent) => {
      if (mode !== 'drag') return
      place(heroPoint(event.clientX, event.clientY))
    }

    const onPointerUp = (event: PointerEvent) => {
      if (mode !== 'drag') return
      mode = 'hold'
      holdUntil = performance.now() + HOLD_MS
      orb.classList.remove('is-dragging')
      if (orb.hasPointerCapture(event.pointerId)) orb.releasePointerCapture(event.pointerId)
    }

    place(orbitPoint(0, hero.clientWidth, hero.clientHeight, objectX()))
    frame = window.requestAnimationFrame(tick)
    orb.addEventListener('pointerdown', onPointerDown)
    orb.addEventListener('pointermove', onPointerMove)
    orb.addEventListener('pointerup', onPointerUp)
    orb.addEventListener('pointercancel', onPointerUp)

    return () => {
      window.cancelAnimationFrame(frame)
      orb.removeEventListener('pointerdown', onPointerDown)
      orb.removeEventListener('pointermove', onPointerMove)
      orb.removeEventListener('pointerup', onPointerUp)
      orb.removeEventListener('pointercancel', onPointerUp)
    }
  }, [reducedMotion])

  return (
    <div className="hero-orb-layer">
      <div ref={washRef} className="hero-orb-wash" aria-hidden="true" />
      <button ref={orbRef} className="hero-orb" type="button" aria-label="Гэрлийн бөмбөлгийг чирж хөдөлгөнө үү">
        <span className="hero-orb-halo" aria-hidden="true" />
        <span className="hero-orb-core" aria-hidden="true" />
      </button>
    </div>
  )
}
