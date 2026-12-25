import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { getSunPosition, setSunPosition, subscribeSunPosition, type SunViewport } from '../lib/sunPosition'

const RAYS = [0, 30, 60, 90, 120, 150]

export function SiteSun() {
  const [sun, setSun] = useState<SunViewport>(() => getSunPosition())
  const dragging = useRef(false)

  useEffect(() => subscribeSunPosition(setSun), [])

  const moveTo = (clientX: number, clientY: number) => {
    setSunPosition({
      x: clientX / window.innerWidth,
      y: clientY / window.innerHeight,
    })
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    dragging.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    moveTo(event.clientX, event.clientY)
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!dragging.current) return
    moveTo(event.clientX, event.clientY)
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    dragging.current = false
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return (
    <>
      <div
        className="site-sun-wash"
        aria-hidden="true"
        style={{ ['--sun-x' as string]: `${sun.x * 100}%`, ['--sun-y' as string]: `${sun.y * 100}%` }}
      />
      <button
        className="site-sun"
        type="button"
        aria-label="Нарыг чирж гэрлийг тохируулна уу"
        style={{ left: `${sun.x * 100}%`, top: `${sun.y * 100}%` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <span className="site-sun-halo" aria-hidden="true" />
        <svg className="site-sun-rays" viewBox="0 0 64 64" aria-hidden="true">
          {RAYS.map((angle) => (
            <g key={angle} transform={`rotate(${angle} 32 32)`}>
              <line x1="32" y1="8" x2="32" y2="18" />
              <line x1="32" y1="46" x2="32" y2="56" />
            </g>
          ))}
        </svg>
        <span className="site-sun-core" aria-hidden="true" />
      </button>
    </>
  )
}
