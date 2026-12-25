import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

interface Flake {
  x: number
  y: number
  r: number
  speed: number
  drift: number
  opacity: number
  twinkle: number
  kind: 'snow' | 'star'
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

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * ratio)
      canvas.height = Math.floor(height * ratio)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(ratio, 0, 0, ratio, 0, 0)

      const count = Math.round(Math.min(140, Math.max(48, width / 12)))
      flakes = Array.from({ length: count }, (_, index) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.2 + 0.6,
        speed: Math.random() * 0.7 + 0.25,
        drift: Math.random() * 0.6 - 0.3,
        opacity: Math.random() * 0.55 + 0.25,
        twinkle: Math.random() * Math.PI * 2,
        kind: index % 5 === 0 ? 'star' : 'snow',
      }))
    }

    const draw = () => {
      if (!running) return
      context.clearRect(0, 0, width, height)

      for (const flake of flakes) {
        flake.twinkle += 0.02
        if (!reducedMotion) {
          flake.y += flake.speed
          flake.x += flake.drift + Math.sin(flake.twinkle) * 0.25
          if (flake.y > height + 8) {
            flake.y = -8
            flake.x = Math.random() * width
          }
          if (flake.x > width + 8) flake.x = -8
          if (flake.x < -8) flake.x = width + 8
        }

        const glow = flake.opacity * (0.65 + Math.sin(flake.twinkle) * 0.35)
        context.beginPath()
        if (flake.kind === 'star') {
          context.fillStyle = `rgba(243, 229, 171, ${glow})`
          context.arc(flake.x, flake.y, flake.r * 0.7, 0, Math.PI * 2)
        } else {
          context.fillStyle = `rgba(232, 244, 255, ${glow})`
          context.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2)
        }
        context.fill()
      }

      frame = window.requestAnimationFrame(draw)
    }

    const onVisibility = () => {
      running = document.visibilityState === 'visible'
      if (running) {
        frame = window.requestAnimationFrame(draw)
      } else {
        window.cancelAnimationFrame(frame)
      }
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
