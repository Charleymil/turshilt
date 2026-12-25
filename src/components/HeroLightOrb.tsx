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
const EDGE_ZONE = 80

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
    const page = orb?.closest('.page')
    const hero = document.querySelector('.hero')
    if (!orb || !wash || !(page instanceof HTMLElement) || !(hero instanceof HTMLElement)) return

    let frame = 0
    let mode: 'orbit' | 'drag' | 'hold' | 'return' = 'orbit'
    let holdUntil = 0
    let returnStarted = 0
    let returnFrom: Point = { x: 0, y: 0 }
    let current: Point = { x: 0, y: 0 }
    let pointer = { x: 0, y: 0 }
    const started = performance.now()

    const objectX = () => (window.matchMedia('(max-width: 859px)').matches ? 0.78 : 0.5)

    const pagePoint = (clientX: number, clientY: number): Point => {
      const box = page.getBoundingClientRect()
      return {
        x: clientX - box.left,
        y: clientY - box.top,
      }
    }

    const orbitInPage = (time: number): Point => {
      const heroBox = hero.getBoundingClientRect()
      const pageBox = page.getBoundingClientRect()
      const local = orbitPoint(time, heroBox.width, heroBox.height, objectX())
      const pad = 36
      return {
        x: heroBox.left - pageBox.left + Math.min(heroBox.width - pad, Math.max(pad, local.x)),
        y: heroBox.top - pageBox.top + Math.min(heroBox.height - pad, Math.max(pad, local.y)),
      }
    }

    const lightCards = (docX: number, docY: number) => {
      page.style.setProperty('--sun-doc-x', `${docX}px`)
      page.style.setProperty('--sun-doc-y', `${docY}px`)
      const pageBox = page.getBoundingClientRect()
      page.querySelectorAll<HTMLElement>('.letter-card, .voucher-stage, .voucher-reveal').forEach((card) => {
        const rect = card.getBoundingClientRect()
        card.style.setProperty('--sun-local-x', `${docX - (rect.left - pageBox.left)}px`)
        card.style.setProperty('--sun-local-y', `${docY - (rect.top - pageBox.top)}px`)
      })
    }

    const place = (point: Point) => {
      const pad = 28
      current = {
        x: Math.min(page.clientWidth - pad, Math.max(pad, point.x)),
        y: Math.min(page.scrollHeight - pad, Math.max(pad, point.y)),
      }
      const left = `${current.x}px`
      const top = `${current.y}px`
      orb.style.left = left
      orb.style.top = top
      wash.style.left = left
      wash.style.top = top
      lightCards(current.x, current.y)
    }

    const autoScroll = () => {
      if (mode !== 'drag') return
      if (pointer.y < EDGE_ZONE) {
        window.scrollBy(0, -Math.ceil((EDGE_ZONE - pointer.y) * 0.28))
      } else if (pointer.y > window.innerHeight - EDGE_ZONE) {
        window.scrollBy(0, Math.ceil((pointer.y - (window.innerHeight - EDGE_ZONE)) * 0.28))
      }
      place(pagePoint(pointer.x, pointer.y))
    }

    const tick = (now: number) => {
      const elapsed = reducedMotion ? 0 : now - started
      if (mode === 'drag') {
        autoScroll()
      } else if (mode === 'orbit') {
        place(orbitInPage(elapsed))
      } else if (mode === 'hold' && now >= holdUntil) {
        mode = 'return'
        returnStarted = now
        returnFrom = current
      } else if (mode === 'return') {
        const target = orbitInPage(elapsed)
        const t = Math.min(1, (now - returnStarted) / RETURN_MS)
        const eased = easeInOut(t)
        place({
          x: returnFrom.x + (target.x - returnFrom.x) * eased,
          y: returnFrom.y + (target.y - returnFrom.y) * eased,
        })
        if (t >= 1) mode = 'orbit'
      } else if (mode === 'hold') {
        lightCards(current.x, current.y)
      }
      frame = window.requestAnimationFrame(tick)
    }

    const onPointerDown = (event: PointerEvent) => {
      event.preventDefault()
      mode = 'drag'
      pointer = { x: event.clientX, y: event.clientY }
      orb.classList.add('is-dragging')
      orb.setPointerCapture(event.pointerId)
      place(pagePoint(event.clientX, event.clientY))
    }

    const onPointerMove = (event: PointerEvent) => {
      if (mode !== 'drag') return
      pointer = { x: event.clientX, y: event.clientY }
      place(pagePoint(event.clientX, event.clientY))
    }

    const onPointerUp = (event: PointerEvent) => {
      if (mode !== 'drag') return
      mode = 'hold'
      holdUntil = performance.now() + HOLD_MS
      orb.classList.remove('is-dragging')
      if (orb.hasPointerCapture(event.pointerId)) orb.releasePointerCapture(event.pointerId)
    }

    place(orbitInPage(0))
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
    <div className="page-sun-layer">
      <div className="page-sun-light" aria-hidden="true" />
      <div ref={washRef} className="hero-orb-wash" aria-hidden="true" />
      <button ref={orbRef} className="hero-orb" type="button" aria-label="Нарыг чирж хуудасны аль ч хэсэгт аваачна уу">
        <span className="hero-orb-halo" aria-hidden="true" />
        <span className="hero-orb-core" aria-hidden="true" />
      </button>
    </div>
  )
}
