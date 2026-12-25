import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { greetingConfig } from '../config/greetingConfig'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

function makeSunTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const context = canvas.getContext('2d')
  if (context) {
    const glow = context.createRadialGradient(128, 128, 6, 128, 128, 124)
    glow.addColorStop(0, 'rgba(255, 243, 196, 1)')
    glow.addColorStop(0.18, 'rgba(255, 210, 125, 0.85)')
    glow.addColorStop(0.42, 'rgba(245, 158, 11, 0.38)')
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)')
    context.fillStyle = glow
    context.fillRect(0, 0, 256, 256)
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
