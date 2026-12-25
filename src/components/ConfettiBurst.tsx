import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  rotation: number
  spin: number
  life: number
}

const COLORS = ['#D4AF37', '#F3E5AB', '#8AE1FF', '#FFFFFF', '#005D93']

export function ConfettiBurst({ burstKey }: { burstKey: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (burstKey === 0) return
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const width = window.innerWidth
    const height = window.innerHeight
    canvas.width = Math.floor(width * ratio)
    canvas.height = Math.floor(height * ratio)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    context.setTransform(ratio, 0, 0, ratio, 0, 0)

    const originX = width / 2
    const originY = Math.min(height * 0.62, 560)
    const particles: Particle[] = Array.from({ length: 90 }, () => {
      const angle = Math.random() * Math.PI * 2
      const speed = Math.random() * 7 + 3
      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: Math.random() * 6 + 3,
        color: COLORS[Math.floor(Math.random() * COLORS.length)] ?? '#D4AF37',
        rotation: Math.random() * Math.PI,
        spin: Math.random() * 0.3 - 0.15,
        life: 1,
      }
    })

    let frame = 0
    const tick = () => {
      context.clearRect(0, 0, width, height)
      let alive = false
      for (const particle of particles) {
        particle.life -= 0.012
        if (particle.life <= 0) continue
        alive = true
        particle.vy += 0.12
        particle.x += particle.vx
        particle.y += particle.vy
        particle.rotation += particle.spin
        context.save()
        context.translate(particle.x, particle.y)
        context.rotate(particle.rotation)
        context.globalAlpha = Math.max(particle.life, 0)
        context.fillStyle = particle.color
        context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.6)
        context.restore()
      }
      if (alive) frame = window.requestAnimationFrame(tick)
      else context.clearRect(0, 0, width, height)
    }

    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [burstKey])

  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />
}
