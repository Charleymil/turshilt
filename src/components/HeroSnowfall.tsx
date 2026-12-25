import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

interface Flake {
  x: number
  y: number
  r: number
  speed: number
  drift: number
  phase: number
}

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
    const flakes: Flake[] = Array.from({ length: 45 }, () => ({
      x: 0,
      y: 0,
      r: 0.7 + Math.random() * 1.1,
      speed: 0.18 + Math.random() * 0.22,
      drift: 0.08 + Math.random() * 0.12,
      phase: Math.random() * Math.PI * 2,
    }))

    const region = () => ({
      left: width * 0.52,
      right: width * 0.88,
      top: 0,
      bottom: height * 0.65,
    })

    const place = (flake: Flake, anywhere: boolean) => {
      const box = region()
      flake.x = box.left + Math.random() * (box.right - box.left)
      flake.y = anywhere ? box.top + Math.random() * (box.bottom - box.top) : box.top - Math.random() * 12
    }

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.floor(width * ratio)
      canvas.height = Math.floor(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      flakes.forEach((flake) => place(flake, true))
    }

    const draw = () => {
      context.clearRect(0, 0, width, height)
      const box = region()
      for (const flake of flakes) {
        flake.phase += 0.012
        if (!reducedMotion) {
          flake.y += flake.speed
          flake.x += Math.sin(flake.phase) * flake.drift
          if (flake.y > box.bottom || flake.x < box.left || flake.x > box.right) place(flake, false)
        }
        context.beginPath()
        context.fillStyle = 'rgba(255,255,255,0.72)'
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

  return <canvas ref={canvasRef} className="hero-snowfall" aria-hidden="true" />
}
