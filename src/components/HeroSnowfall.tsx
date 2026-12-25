import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

interface Flake {
  x: number
  y: number
  r: number
  speed: number
  drift: number
  phase: number
  opacity: number
}

const FLAKE_COUNT = 78
const LIGHT_RADIUS = 280

export function HeroSnowfall() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    let frame = 0
    let width = 0
    let height = 0
    const flakes: Flake[] = Array.from({ length: FLAKE_COUNT }, () => ({
      x: 0,
      y: 0,
      r: 0.7 + Math.random() * 1.15,
      speed: 0.16 + Math.random() * 0.22,
      drift: 0.08 + Math.random() * 0.14,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.24 + Math.random() * 0.1,
    }))

    const place = (flake: Flake, anywhere: boolean) => {
      flake.x = Math.random() * width
      flake.y = anywhere ? Math.random() * height : -Math.random() * 16
    }

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * ratio)
      canvas.height = Math.floor(height * ratio)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      flakes.forEach((flake) => place(flake, true))
    }

    const sunViewport = () => {
      const page = document.querySelector('.page')
      if (!(page instanceof HTMLElement)) return null
      const docX = Number.parseFloat(page.style.getPropertyValue('--sun-doc-x'))
      const docY = Number.parseFloat(page.style.getPropertyValue('--sun-doc-y'))
      if (!Number.isFinite(docX) || !Number.isFinite(docY)) return null
      const box = page.getBoundingClientRect()
      return { x: docX + box.left, y: docY + box.top }
    }

    const draw = () => {
      context.clearRect(0, 0, width, height)
      const sun = sunViewport()
      for (const flake of flakes) {
        flake.phase += 0.01
        if (!reducedMotion) {
          flake.y += flake.speed
          flake.x += Math.sin(flake.phase) * flake.drift
          if (flake.y > height + 8 || flake.x < -8 || flake.x > width + 8) place(flake, false)
        }

        let opacity = flake.opacity
        let glow = 0
        if (sun) {
          const dx = flake.x - sun.x
          const dy = flake.y - sun.y
          const distance = Math.hypot(dx, dy)
          if (distance < LIGHT_RADIUS) {
            const lit = 1 - distance / LIGHT_RADIUS
            opacity = flake.opacity + (0.92 - flake.opacity) * lit
            glow = 4 + lit * 6
          }
        }

        if (glow > 0) {
          context.beginPath()
          context.fillStyle = `rgba(235, 246, 255, ${Math.min(1, opacity * 0.45)})`
          context.arc(flake.x, flake.y, flake.r + glow * 0.35, 0, Math.PI * 2)
          context.fill()
        }
        context.beginPath()
        context.fillStyle = `rgba(255, 255, 255, ${Math.min(1, opacity)})`
        context.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2)
        context.fill()
      }
      frame = window.requestAnimationFrame(draw)
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [reducedMotion])

  return <canvas ref={canvasRef} className="page-snowfall" aria-hidden="true" />
}
