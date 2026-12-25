import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

interface VoucherCard3DProps {
  frontSrc: string
  backSrc: string
  frontAlt: string
  backAlt: string
  spinToken: number
}

const CARD_WIDTH = 2.26
const CARD_HEIGHT = 1
const CARD_THICKNESS = 0.035
const CARD_RADIUS = 0.048
const MAX_PITCH = THREE.MathUtils.degToRad(22)

function roundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = -height / 2
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return shape
}

function normalizeShapeUVs(geometry: THREE.BufferGeometry, width: number, height: number) {
  const position = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')
  for (let i = 0; i < uv.count; i += 1) {
    uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5)
  }
  uv.needsUpdate = true
}

function configureTexture(texture: THREE.Texture, anisotropy: number) {
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = anisotropy
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
}

function makeFaceMaterial(map: THREE.Texture | null): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    map,
    color: 0xffffff,
    toneMapped: false,
  })
}

export function VoucherCard3D({
  frontSrc,
  backSrc,
  frontAlt,
  backAlt,
  spinToken,
}: VoucherCard3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const [failed] = useState(() => {
    try {
      const canvas = document.createElement('canvas')
      return !(canvas.getContext('webgl2') || canvas.getContext('webgl'))
    } catch {
      return true
    }
  })
  const poseRef = useRef({ yaw: 0, pitch: 0 })
  const spinTokenRef = useRef(spinToken)
  const backSrcRef = useRef(backSrc)
  const loadBackRef = useRef<(url: string) => void>(() => {})
  const requestSpinRef = useRef<() => void>(() => {})

  useEffect(() => {
    backSrcRef.current = backSrc
    loadBackRef.current(backSrc)
  }, [backSrc])

  useEffect(() => {
    if (spinToken === spinTokenRef.current) return
    spinTokenRef.current = spinToken
    requestSpinRef.current()
  }, [spinToken])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20)
    camera.position.set(0, 0.02, 3.18)
    camera.lookAt(0, 0, 0)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.NoToneMapping
    mount.appendChild(renderer.domElement)

    const anisotropy = renderer.capabilities.getMaxAnisotropy()
    const loader = new THREE.TextureLoader()
    const card = new THREE.Group()
    scene.add(card)

    const bodyGeometry = new THREE.ExtrudeGeometry(roundedRectShape(CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS), {
      depth: CARD_THICKNESS,
      bevelEnabled: true,
      bevelThickness: 0.0035,
      bevelSize: 0.004,
      bevelSegments: 3,
      curveSegments: 10,
    })
    bodyGeometry.translate(0, 0, -CARD_THICKNESS / 2)
    const body = new THREE.Mesh(
      bodyGeometry,
      new THREE.MeshStandardMaterial({
        color: 0x0c5f95,
        roughness: 0.34,
        metalness: 0.22,
      }),
    )
    card.add(body)

    const frontGeometry = new THREE.ShapeGeometry(roundedRectShape(CARD_WIDTH - 0.01, CARD_HEIGHT - 0.01, CARD_RADIUS - 0.004), 12)
    normalizeShapeUVs(frontGeometry, CARD_WIDTH - 0.01, CARD_HEIGHT - 0.01)
    const backGeometry = frontGeometry.clone()

    const frontMaterial = makeFaceMaterial(null)
    const backMaterial = makeFaceMaterial(null)
    const front = new THREE.Mesh(frontGeometry, frontMaterial)
    front.position.z = CARD_THICKNESS / 2 + 0.0042
    const back = new THREE.Mesh(backGeometry, backMaterial)
    back.position.z = -(CARD_THICKNESS / 2 + 0.0042)
    back.rotation.y = Math.PI
    card.add(front, back)

    const sheenGeometry = frontGeometry.clone()
    const sheenMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xf7fbff,
      transparent: true,
      opacity: 0.07,
      roughness: 0.08,
      metalness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      depthWrite: false,
    })
    const frontSheen = new THREE.Mesh(sheenGeometry, sheenMaterial)
    frontSheen.position.z = front.position.z + 0.0015
    const backSheen = new THREE.Mesh(sheenGeometry, sheenMaterial)
    backSheen.position.z = back.position.z - 0.0015
    backSheen.rotation.y = Math.PI
    card.add(frontSheen, backSheen)

    scene.add(new THREE.AmbientLight(0xffffff, 1.18))
    scene.add(new THREE.HemisphereLight(0xf4fbff, 0x8ae1ff, 0.62))
    const key = new THREE.DirectionalLight(0xffffff, 1.35)
    key.position.set(-1.4, 1.6, 2.4)
    scene.add(key)
    const fill = new THREE.DirectionalLight(0xd7efff, 0.55)
    fill.position.set(1.8, -0.4, 1.6)
    scene.add(fill)
    const sheenLight = new THREE.PointLight(0xfff1c9, 1.35, 8)
    sheenLight.position.set(0.85, 0.55, 1.8)
    scene.add(sheenLight)

    let disposed = false
    let frontTexture: THREE.Texture | null = null
    let backTexture: THREE.Texture | null = null

    const applyMap = (material: THREE.MeshBasicMaterial, texture: THREE.Texture) => {
      material.map = texture
      material.needsUpdate = true
    }

    loader.load(frontSrc, (texture) => {
      if (disposed) {
        texture.dispose()
        return
      }
      configureTexture(texture, anisotropy)
      frontTexture?.dispose()
      frontTexture = texture
      applyMap(frontMaterial, texture)
    })

    const loadBack = (url: string) => {
      loader.load(url, (texture) => {
        if (disposed) {
          texture.dispose()
          return
        }
        configureTexture(texture, anisotropy)
        backTexture?.dispose()
        backTexture = texture
        applyMap(backMaterial, texture)
      })
    }
    loadBackRef.current = loadBack
    loadBack(backSrcRef.current)

    const drag = {
      active: false,
      lastX: 0,
      lastY: 0,
      lastTime: 0,
      yawVel: 0,
      pitchVel: 0,
    }
    const emitBreeze = (speed: number) => {
      window.dispatchEvent(new CustomEvent('isa-sun-breeze', { detail: { speed } }))
    }
    const spin = {
      active: false,
      from: 0,
      to: 0,
      started: 0,
    }
    const entrance = {
      started: performance.now(),
      duration: reducedMotion ? 1 : 1100,
    }

    requestSpinRef.current = () => {
      spin.active = true
      spin.from = poseRef.current.yaw
      spin.to = poseRef.current.yaw + Math.PI
      spin.started = performance.now()
      drag.yawVel = 0
      emitBreeze(980)
    }

    const onPointerDown = (event: PointerEvent) => {
      drag.active = true
      drag.lastX = event.clientX
      drag.lastY = event.clientY
      drag.lastTime = performance.now()
      drag.yawVel = 0
      drag.pitchVel = 0
      spin.active = false
      mount.style.cursor = 'grabbing'
      mount.setPointerCapture(event.pointerId)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!drag.active) return
      const dx = event.clientX - drag.lastX
      const dy = event.clientY - drag.lastY
      const now = performance.now()
      const elapsed = Math.max(16, now - drag.lastTime)
      emitBreeze((Math.hypot(dx, dy) / elapsed) * 1000)
      drag.lastX = event.clientX
      drag.lastY = event.clientY
      drag.lastTime = now
      poseRef.current.yaw += dx * 0.0065
      poseRef.current.pitch = THREE.MathUtils.clamp(
        poseRef.current.pitch + dy * 0.0045,
        -MAX_PITCH,
        MAX_PITCH,
      )
      drag.yawVel = dx * 0.0065
      drag.pitchVel = dy * 0.0045
    }

    const onPointerUp = (event: PointerEvent) => {
      drag.active = false
      emitBreeze(0)
      mount.style.cursor = 'grab'
      if (mount.hasPointerCapture(event.pointerId)) mount.releasePointerCapture(event.pointerId)
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        poseRef.current.yaw -= 0.18
        event.preventDefault()
      } else if (event.key === 'ArrowRight') {
        poseRef.current.yaw += 0.18
        event.preventDefault()
      } else if (event.key === 'ArrowUp') {
        poseRef.current.pitch = THREE.MathUtils.clamp(poseRef.current.pitch - 0.08, -MAX_PITCH, MAX_PITCH)
        event.preventDefault()
      } else if (event.key === 'ArrowDown') {
        poseRef.current.pitch = THREE.MathUtils.clamp(poseRef.current.pitch + 0.08, -MAX_PITCH, MAX_PITCH)
        event.preventDefault()
      }
    }

    mount.style.cursor = 'grab'
    mount.tabIndex = 0
    mount.addEventListener('pointerdown', onPointerDown)
    mount.addEventListener('pointermove', onPointerMove)
    mount.addEventListener('pointerup', onPointerUp)
    mount.addEventListener('pointercancel', onPointerUp)
    mount.addEventListener('keydown', onKeyDown)

    const resize = () => {
      const width = mount.clientWidth || 320
      const height = mount.clientHeight || 220
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(mount)

    let frame = 0
    const tick = (now: number) => {
      const entranceT = Math.min((now - entrance.started) / entrance.duration, 1)
      const eased = 1 - (1 - entranceT) ** 3
      const swoopYaw = reducedMotion ? 0 : (1 - eased) * -1.35
      const swoopY = reducedMotion ? 0 : (1 - eased) * -0.28
      const swoopScale = reducedMotion ? 1 : 0.62 + eased * 0.38

      if (spin.active) {
        const t = Math.min((now - spin.started) / 900, 1)
        const spinEase = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
        poseRef.current.yaw = spin.from + (spin.to - spin.from) * spinEase
        if (t >= 1) {
          spin.active = false
          emitBreeze(0)
        } else {
          emitBreeze(720 + Math.sin(t * Math.PI) * 420)
        }
      } else if (!drag.active) {
        poseRef.current.yaw += drag.yawVel
        poseRef.current.pitch = THREE.MathUtils.clamp(
          poseRef.current.pitch + drag.pitchVel,
          -MAX_PITCH,
          MAX_PITCH,
        )
        drag.yawVel *= 0.94
        drag.pitchVel *= 0.9
        if (Math.abs(drag.yawVel) < 0.0002) drag.yawVel = 0
        if (Math.abs(drag.pitchVel) < 0.0002) drag.pitchVel = 0
      }

      const idle = reducedMotion || drag.active ? 0 : now / 1000
      card.rotation.y = poseRef.current.yaw + swoopYaw
      card.rotation.x = poseRef.current.pitch
      card.rotation.z = reducedMotion ? 0 : Math.sin(idle * 0.55) * 0.018
      card.position.y = swoopY + (reducedMotion ? 0 : Math.sin(idle * 0.9) * 0.028)
      card.scale.setScalar(swoopScale)
      sheenLight.position.x = Math.sin(poseRef.current.yaw) * 1.1 + 0.35

      renderer.render(scene, camera)
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)

    return () => {
      disposed = true
      emitBreeze(0)
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      mount.removeEventListener('pointerdown', onPointerDown)
      mount.removeEventListener('pointermove', onPointerMove)
      mount.removeEventListener('pointerup', onPointerUp)
      mount.removeEventListener('pointercancel', onPointerUp)
      mount.removeEventListener('keydown', onKeyDown)
      loadBackRef.current = () => {}
      requestSpinRef.current = () => {}
      renderer.dispose()
      renderer.domElement.remove()
      frontTexture?.dispose()
      backTexture?.dispose()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          const material = object.material
          if (Array.isArray(material)) material.forEach((item) => item.dispose())
          else material.dispose()
        }
      })
    }
  }, [frontSrc, reducedMotion])

  if (failed) {
    return (
      <img
        className="voucher-art"
        src={frontSrc}
        alt={`${frontAlt}. ${backAlt}`}
        width={1600}
        height={707}
      />
    )
  }

  return (
    <div
      className="voucher-canvas"
      ref={mountRef}
      role="img"
      aria-label={`${frontAlt}. ${backAlt}`}
    />
  )
}
