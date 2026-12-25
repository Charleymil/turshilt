import { useEffect, useRef } from 'react'

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  decay: number
  color: string
  size: number
  glow: number
  crackled: boolean
}

interface Rocket {
  x: number
  y: number
  vx: number
  vy: number
  targetY: number
  color: string
  launchAt: number
  launched: boolean
  trail: Array<{ x: number; y: number }>
}

const COLORS = ['#FFE57F', '#FFFFFF', '#8AE1FF', '#FF4D6D']
const SHOW_MS = 4500

function hexToRgb(color: string): [number, number, number] {
  const value = color.replace('#', '')
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ]
}

function makeGlowSprite(color: string): HTMLCanvasElement {
  const size = 64
  const sprite = document.createElement('canvas')
  sprite.width = size
  sprite.height = size
  const spriteContext = sprite.getContext('2d')
  if (!spriteContext) return sprite
  const [r, g, b] = hexToRgb(color)
  const glow = spriteContext.createRadialGradient(32, 32, 0, 32, 32, 32)
  glow.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`)
  glow.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, 0.55)`)
  glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
  spriteContext.fillStyle = glow
  spriteContext.beginPath()
  spriteContext.arc(32, 32, 32, 0, Math.PI * 2)
  spriteContext.fill()
  return sprite
}

function drawGlow(
  context: CanvasRenderingContext2D,
  sprites: Record<string, HTMLCanvasElement>,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number,
) {
  const sprite = sprites[color] ?? sprites['#FFFFFF']
  if (!sprite) return
  context.globalAlpha = Math.min(Math.max(alpha, 0), 1)
  context.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2)
  context.globalAlpha = 1
}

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

    const sprites = Object.fromEntries(COLORS.map((color) => [color, makeGlowSprite(color)]))
    const burstCount = 6 + Math.floor(Math.random() * 3)
    const rockets: Rocket[] = Array.from({ length: burstCount }, (_, index) => ({
      x: width * (0.12 + ((index + 0.5) / burstCount) * 0.76) + (Math.random() * 36 - 18),
      y: height + 16,
      vx: Math.random() * 1.4 - 0.7,
      vy: -(Math.random() * 2.4 + 9.2),
      targetY: height * (0.12 + Math.random() * 0.34),
      color: COLORS[index % COLORS.length] ?? '#FFFFFF',
      launchAt: (SHOW_MS - 900) * (index / Math.max(burstCount - 1, 1)),
      launched: false,
      trail: [],
    }))
    const sparks: Spark[] = []
    const started = performance.now()
    let last = started
    let frame = 0

    const explode = (rocket: Rocket) => {
      const count = 90 + Math.floor(Math.random() * 41)
      drawGlow(context, sprites, rocket.x, rocket.y, 78, rocket.color, 0.95)
      drawGlow(context, sprites, rocket.x, rocket.y, 34, '#FFFFFF', 0.9)
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.18
        const speed = (Math.random() * 4.2 + 3.4) * 1.95
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.008 + Math.random() * 0.005,
          color: Math.random() > 0.28 ? rocket.color : COLORS[Math.floor(Math.random() * COLORS.length)] ?? '#FFFFFF',
          size: Math.random() * 2.4 + 1.8,
          glow: Math.random() * 10 + 12,
          crackled: false,
        })
      }
    }

    const crackle = (spark: Spark) => {
      spark.crackled = true
      const bits = 5 + Math.floor(Math.random() * 4)
      for (let i = 0; i < bits; i += 1) {
        const angle = Math.random() * Math.PI * 2
        const speed = Math.random() * 2.4 + 0.8
        sparks.push({
          x: spark.x,
          y: spark.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.7,
          decay: 0.028 + Math.random() * 0.02,
          color: Math.random() > 0.4 ? '#FFFFFF' : spark.color,
          size: Math.random() * 1.3 + 0.8,
          glow: Math.random() * 6 + 6,
          crackled: true,
        })
      }
    }

    const tick = (now: number) => {
      context.clearRect(0, 0, width, height)
      context.globalCompositeOperation = 'lighter'
      const elapsed = now - started
      const dt = Math.min((now - last) / 16.67, 2.4)
      last = now

      for (const rocket of rockets) {
        if (rocket.launched || elapsed < rocket.launchAt) continue
        rocket.launched = true
      }

      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const rocket = rockets[i]
        if (!rocket?.launched) continue
        rocket.x += rocket.vx * dt
        rocket.y += rocket.vy * dt
        rocket.vy += 0.038 * dt
        rocket.trail.push({ x: rocket.x, y: rocket.y })
        if (rocket.trail.length > 14) rocket.trail.shift()

        rocket.trail.forEach((point, index) => {
          const fade = (index + 1) / rocket.trail.length
          drawGlow(context, sprites, point.x, point.y, 7 + fade * 8, rocket.color, fade * 0.7)
        })
        drawGlow(context, sprites, rocket.x, rocket.y, 16, '#FFFFFF', 0.95)
        context.beginPath()
        context.fillStyle = rocket.color
        context.arc(rocket.x, rocket.y, 3.1, 0, Math.PI * 2)
        context.fill()

        if (rocket.y <= rocket.targetY || rocket.vy >= -1) {
          explode(rocket)
          rockets.splice(i, 1)
        }
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const spark = sparks[i]
        if (!spark) continue
        spark.life -= spark.decay * dt
        spark.vy += 0.028 * dt
        spark.vx *= 0.992 ** dt
        spark.x += spark.vx * dt
        spark.y += spark.vy * dt
        if (spark.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        if (!spark.crackled && spark.life < 0.52) {
          if (Math.random() > 0.82) crackle(spark)
          else spark.crackled = true
        }
        const alpha = Math.max(spark.life, 0)
        drawGlow(context, sprites, spark.x, spark.y, spark.glow * (0.55 + alpha * 0.7), spark.color, alpha)
        context.globalAlpha = alpha
        context.beginPath()
        context.fillStyle = spark.life > 0.55 ? '#FFFFFF' : spark.color
        context.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2)
        context.fill()
        context.globalAlpha = 1
      }

      const waiting = rockets.some((rocket) => !rocket.launched)
      if (elapsed < SHOW_MS + 2800 && (waiting || rockets.length > 0 || sparks.length > 0)) {
        frame = window.requestAnimationFrame(tick)
      } else {
        context.globalCompositeOperation = 'source-over'
        context.clearRect(0, 0, width, height)
      }
    }

    frame = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(frame)
      context.globalCompositeOperation = 'source-over'
      context.clearRect(0, 0, width, height)
    }
  }, [burstKey])

  return <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />
}
