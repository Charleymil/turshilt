import { useEffect, useRef } from 'react'

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
  size: number
}

interface Rocket {
  x: number
  y: number
  vx: number
  vy: number
  targetY: number
  color: string
}

const COLORS = ['#F5C542', '#8AE1FF', '#FFFFFF', '#E23A45', '#FFD978']

export function FireworksCanvas({ burstKey }: { burstKey: number }) {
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

    const rockets: Rocket[] = Array.from({ length: 7 }, (_, index) => ({
      x: width * (0.18 + (index % 5) * 0.16) + (Math.random() * 40 - 20),
      y: height + 10,
      vx: Math.random() * 1.2 - 0.6,
      vy: -(Math.random() * 3.2 + 8.4),
      targetY: height * (0.18 + Math.random() * 0.28),
      color: COLORS[index % COLORS.length] ?? '#FFFFFF',
    }))
    const sparks: Spark[] = []
    const started = performance.now()
    let frame = 0

    const explode = (rocket: Rocket) => {
      const count = 42 + Math.floor(Math.random() * 18)
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2
        const speed = Math.random() * 3.4 + 1.4
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color: Math.random() > 0.35 ? rocket.color : COLORS[Math.floor(Math.random() * COLORS.length)] ?? '#FFFFFF',
          size: Math.random() * 2.2 + 1.2,
        })
      }
    }

    const tick = (now: number) => {
      context.clearRect(0, 0, width, height)
      const elapsed = now - started

      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const rocket = rockets[i]
        if (!rocket) continue
        rocket.x += rocket.vx
        rocket.y += rocket.vy
        rocket.vy += 0.045
        context.beginPath()
        context.fillStyle = rocket.color
        context.arc(rocket.x, rocket.y, 2.2, 0, Math.PI * 2)
        context.fill()
        if (rocket.y <= rocket.targetY || rocket.vy >= -1) {
          explode(rocket)
          rockets.splice(i, 1)
        }
      }

      for (const spark of sparks) {
        spark.life -= 0.012
        spark.vy += 0.035
        spark.x += spark.vx
        spark.y += spark.vy
        if (spark.life <= 0) continue
        context.globalAlpha = Math.max(spark.life, 0)
        context.beginPath()
        context.fillStyle = spark.color
        context.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2)
        context.fill()
      }
      context.globalAlpha = 1

      if (elapsed < 3800 && (rockets.length > 0 || sparks.some((spark) => spark.life > 0))) {
        frame = window.requestAnimationFrame(tick)
      } else {
        context.clearRect(0, 0, width, height)
      }
    }

    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [burstKey])

  return <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />
}
