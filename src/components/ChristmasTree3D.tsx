import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { greetingConfig } from '../config/greetingConfig'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

function makeSunTexture(): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context) {
    const cx = size / 2
    const cy = size / 2

    // Soft outer corona.
    const corona = context.createRadialGradient(cx, cy, 112, cx, cy, 252)
    corona.addColorStop(0, 'rgba(255, 238, 190, 0.9)')
    corona.addColorStop(0.22, 'rgba(255, 190, 92, 0.48)')
    corona.addColorStop(0.58, 'rgba(255, 132, 48, 0.13)')
    corona.addColorStop(1, 'rgba(255, 132, 48, 0)')
    context.fillStyle = corona
    context.fillRect(0, 0, size, size)

    // Fine radial rays around the solar disc.
    context.save()
    context.translate(cx, cy)
    for (let i = 0; i < 72; i += 1) {
      const angle = (i / 72) * Math.PI * 2
      const inner = 112 + (i % 4) * 3
      const outer = 145 + (i % 5) * 13
      context.beginPath()
      context.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner)
      context.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer)
      context.strokeStyle = i % 3 === 0
        ? 'rgba(255, 218, 145, 0.2)'
        : 'rgba(255, 177, 91, 0.1)'
      context.lineWidth = i % 4 === 0 ? 2 : 1
      context.stroke()
    }
    context.restore()

    // Bright, warm solar disc with a restrained surface texture.
    const disc = context.createRadialGradient(cx - 34, cy - 38, 8, cx, cy, 116)
    disc.addColorStop(0, '#fffdf0')
    disc.addColorStop(0.28, '#fff0bd')
    disc.addColorStop(0.68, '#ffc66e')
    disc.addColorStop(0.9, '#f59b42')
    disc.addColorStop(1, 'rgba(235, 116, 38, 0.92)')
    context.beginPath()
    context.arc(cx, cy, 116, 0, Math.PI * 2)
    context.fillStyle = disc
    context.fill()

    context.save()
    context.beginPath()
    context.arc(cx, cy, 110, 0, Math.PI * 2)
    context.clip()
    for (let i = 0; i < 18; i += 1) {
      const y = 40 + i * 25
      context.beginPath()
      context.ellipse(cx + Math.sin(i * 1.7) * 24, y, 62 + (i % 4) * 10, 3 + (i % 3), -0.16, 0, Math.PI * 2)
      context.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.07)' : 'rgba(198, 91, 35, 0.055)'
      context.fill()
    }
    context.restore()

    // Subtle luminous rim.
    context.beginPath()
    context.arc(cx, cy, 117, 0, Math.PI * 2)
    context.strokeStyle = 'rgba(255, 248, 218, 0.78)'
    context.lineWidth = 3
    context.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function ChristmasTree3D() {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const [ready, setReady] = useState(false)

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
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50)
    camera.position.set(0.1, 2.05, 7.6)
    camera.lookAt(0, 1.9, 0)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)

    const tree = new THREE.Group()
    scene.add(tree)

    const sunTexture = makeSunTexture()
    const sun = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sunTexture,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    sun.position.set(2.15, 3.35, 0.4)
    sun.scale.set(2.4, 2.4, 1)
    scene.add(sun)

    const sunHit = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false }),
    )
    sunHit.position.copy(sun.position)
    scene.add(sunHit)

    const hemi = new THREE.HemisphereLight(0x8ae1ff, 0x0d3b66, 0.78)
    scene.add(hemi)
    const rim = new THREE.DirectionalLight(0xffd27d, 2.6)
    scene.add(rim)
    const sunPoint = new THREE.PointLight(0xffd27d, 18, 16)
    scene.add(sunPoint)

    const syncLights = () => {
      rim.position.copy(sun.position)
      sunPoint.position.copy(sun.position)
      sunHit.position.copy(sun.position)
    }
    syncLights()

    const loader = new GLTFLoader()
    let disposed = false
    loader.load(
      '/models/snow-pine.glb',
      (gltf) => {
        if (disposed) return
        const model = gltf.scene
        model.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.castShadow = false
            object.receiveShadow = false
          }
        })
        tree.add(model)
        setReady(true)
      },
      undefined,
      () => {
        setReady(true)
      },
    )

    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2()
    const dragPlane = new THREE.Plane()
    const dragPoint = new THREE.Vector3()
    const drag = {
      mode: 'none' as 'none' | 'sun' | 'tree',
      lastX: 0,
      yaw: 0,
    }

    const setPointer = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect()
      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    }

    const hitSun = (event: PointerEvent) => {
      setPointer(event)
      raycaster.setFromCamera(pointerNdc, camera)
      return raycaster.intersectObject(sunHit, false).length > 0
    }

    const onPointerDown = (event: PointerEvent) => {
      drag.lastX = event.clientX
      drag.mode = hitSun(event) ? 'sun' : 'tree'
      mount.style.cursor = drag.mode === 'sun' ? 'grabbing' : 'grab'
      mount.setPointerCapture(event.pointerId)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (drag.mode === 'none') {
        mount.style.cursor = hitSun(event) ? 'grab' : 'grab'
        return
      }
      if (drag.mode === 'tree') {
        drag.yaw += (event.clientX - drag.lastX) * 0.008
        drag.lastX = event.clientX
        return
      }
      setPointer(event)
      raycaster.setFromCamera(pointerNdc, camera)
      dragPlane.setFromNormalAndCoplanarPoint(
        camera.getWorldDirection(new THREE.Vector3()).negate(),
        sun.position,
      )
      if (raycaster.ray.intersectPlane(dragPlane, dragPoint)) {
        sun.position.set(
          THREE.MathUtils.clamp(dragPoint.x, -2.6, 2.8),
          THREE.MathUtils.clamp(dragPoint.y, 0.6, 4.4),
          THREE.MathUtils.clamp(dragPoint.z, -1.2, 1.6),
        )
        syncLights()
      }
    }

    const onPointerUp = (event: PointerEvent) => {
      drag.mode = 'none'
      mount.style.cursor = 'grab'
      if (mount.hasPointerCapture(event.pointerId)) mount.releasePointerCapture(event.pointerId)
    }

    mount.style.cursor = 'grab'
    mount.addEventListener('pointerdown', onPointerDown)
    mount.addEventListener('pointermove', onPointerMove)
    mount.addEventListener('pointerup', onPointerUp)
    mount.addEventListener('pointercancel', onPointerUp)

    const resize = () => {
      const width = mount.clientWidth || 320
      const height = mount.clientHeight || 420
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    resize()
    window.addEventListener('resize', resize)

    let frame = 0
    const started = performance.now()
    const tick = (now: number) => {
      const t = (now - started) / 1000
      if (!reducedMotion && drag.mode !== 'tree') {
        tree.rotation.y = t * 0.12 + drag.yaw
      } else {
        tree.rotation.y = drag.yaw
      }
      renderer.render(scene, camera)
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)

    return () => {
      disposed = true
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      mount.removeEventListener('pointerdown', onPointerDown)
      mount.removeEventListener('pointermove', onPointerMove)
      mount.removeEventListener('pointerup', onPointerUp)
      mount.removeEventListener('pointercancel', onPointerUp)
      renderer.dispose()
      renderer.domElement.remove()
      sunTexture.dispose()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          const material = object.material
          if (Array.isArray(material)) material.forEach((item) => item.dispose())
          else material.dispose()
        }
        if (object instanceof THREE.Sprite) object.material.dispose()
      })
    }
  }, [reducedMotion])

  return (
    <div className={`hero-tree-wrap ${ready ? 'is-ready' : ''}`}>
      <div className="hero-tree" ref={mountRef} aria-hidden="true" />
      <p className="hero-tree-hint">{greetingConfig.hero.treeHint}</p>
    </div>
  )
}
