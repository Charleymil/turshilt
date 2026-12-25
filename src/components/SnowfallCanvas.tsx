import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

type Layer = 'far' | 'mid' | 'near'

interface Flake {
  x: number
  y: number
  r: number
  speed: number
  drift: number
  sway: number
  phase: number
  opacity: number
  ice: boolean
  layer: Layer
}

export function SnowfallCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    let frame = 0
    let flakes: Flake[] = []
    let width = 0
    let height = 0
    let running = true

    const makeFlake = (layer: Layer): Flake => {
      if (layer === 'far') {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.1 + 0.6,
          speed: Math.random() * 0.35 + 0.22,
          drift: Math.random() * 0.25 - 0.05,
          sway: Math.random() * 0.35 + 0.15,
          phase: Math.random() * Math.PI * 2,
          opacity: Math.random() * 0.35 + 0.35,
          ice: Math.random() > 0.7,
          layer,
        }
      }
      if (layer === 'mid') {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.8 + 1.5,
          speed: Math.random() * 0.55 + 0.45,
          drift: Math.random() * 0.4 - 0.08,
          sway: Math.random() * 0.55 + 0.25,
          phase: Math.random() * Math.PI * 2,
          opacity: Math.random() * 0.3 + 0.55,
          ice: Math.random() > 0.55,
          layer,
        }
      }
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 4.5 + 3.2,
        speed: Math.random() * 0.7 + 0.7,
        drift: Math.random() * 0.5 - 0.1,
        sway: Math.random() * 0.8 + 0.35,
        phase: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.22 + 0.28,
        ice: Math.random() > 0.45,
        layer,
      }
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

      const far = Math.round(Math.min(90, Math.max(42, width / 16)))
      const mid = Math.round(Math.min(55, Math.max(24, width / 28)))
      const near = Math.round(Math.min(18, Math.max(8, width / 90)))
      flakes = [
        ...Array.from({ length: far }, () => makeFlake('far')),
        ...Array.from({ length: mid }, () => makeFlake('mid')),
        ...Array.from({ length: near }, () => makeFlake('near')),
      ]
    }

    const draw = () => {
      if (!running) return
      context.clearRect(0, 0, width, height)

      for (const flake of flakes) {
        flake.phase += 0.015
        if (!reducedMotion) {
          flake.y += flake.speed
          flake.x += flake.drift + Math.sin(flake.phase) * flake.sway
          if (flake.y > height + 12) {
            flake.y = -12
            flake.x = Math.random() * width
          }
          if (flake.x > width + 12) flake.x = -12
          if (flake.x < -12) flake.x = width + 12
        }

        const color = flake.ice ? '138, 225, 255' : '255, 255, 255'
        context.beginPath()
        if (flake.layer === 'near') {
          const glow = context.createRadialGradient(
            flake.x,
            flake.y,
            0,
            flake.x,
            flake.y,
            flake.r * 2.4,
          )
          glow.addColorStop(0, `rgba(${color}, ${flake.opacity + 0.25})`)
          glow.addColorStop(0.45, `rgba(${color}, ${flake.opacity})`)
          glow.addColorStop(1, `rgba(${color}, 0)`)
          context.fillStyle = glow
          context.arc(flake.x, flake.y, flake.r * 2.4, 0, Math.PI * 2)
        } else {
          context.fillStyle = `rgba(${color}, ${flake.opacity})`
          context.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2)
        }
        context.fill()
      }

      frame = window.requestAnimationFrame(draw)
    }

    const onVisibility = () => {
      running = document.visibilityState === 'visible'
      if (running) frame = window.requestAnimationFrame(draw)
      else window.cancelAnimationFrame(frame)
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      running = false
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reducedMotion])

  return <canvas ref={canvasRef} className="snowfall-canvas" aria-hidden="true" />
}
