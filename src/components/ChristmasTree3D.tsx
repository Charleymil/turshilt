import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

export function ChristmasTree3D() {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const reducedMotion = usePrefersReducedMotion()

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
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40)
    camera.position.set(0, 1.15, 6.4)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    mount.appendChild(renderer.domElement)

    const tree = new THREE.Group()
    scene.add(tree)

    const foliage = new THREE.MeshStandardMaterial({
      color: 0x0f6b62,
      roughness: 0.55,
      metalness: 0.08,
      emissive: 0x023667,
      emissiveIntensity: 0.18,
    })
    const frost = new THREE.MeshStandardMaterial({
      color: 0x8ae1ff,
      roughness: 0.35,
      metalness: 0.12,
      transparent: true,
      opacity: 0.22,
    })

    const layers = [
      { y: 0.15, r: 1.55, h: 1.35 },
      { y: 0.95, r: 1.22, h: 1.2 },
      { y: 1.68, r: 0.92, h: 1.05 },
      { y: 2.32, r: 0.62, h: 0.9 },
    ]

    for (const layer of layers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(layer.r, layer.h, 18), foliage)
      cone.position.y = layer.y
      tree.add(cone)
      const frostCone = new THREE.Mesh(new THREE.ConeGeometry(layer.r * 0.92, layer.h * 0.92, 18), frost)
      frostCone.position.y = layer.y + 0.04
      tree.add(frostCone)
    }

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.2, 0.55, 10),
      new THREE.MeshStandardMaterial({ color: 0x3b2a1d, roughness: 0.8 }),
    )
    trunk.position.y = -0.55
    tree.add(trunk)

    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.2, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfde68a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.4,
        roughness: 0.25,
      }),
    )
    star.position.y = 2.95
    tree.add(star)

    const lightColors = [0xfde68a, 0xf59e0b, 0xffffff, 0x8ae1ff]
    const lights: THREE.Mesh[] = []
    for (let i = 0; i < 90; i += 1) {
      const t = i / 90
      const y = -0.15 + t * 2.7
      const radius = 1.45 * (1 - t * 0.78)
      const angle = t * Math.PI * 10
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 8),
        new THREE.MeshStandardMaterial({
          color: lightColors[i % lightColors.length],
          emissive: lightColors[i % lightColors.length],
          emissiveIntensity: 1.1,
        }),
      )
      bulb.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
      tree.add(bulb)
      lights.push(bulb)
    }

    const glow = new THREE.Mesh(
      new THREE.CircleGeometry(1.7, 32),
      new THREE.MeshBasicMaterial({
        color: 0xf6d365,
        transparent: true,
        opacity: 0.16,
      }),
    )
    glow.rotation.x = -Math.PI / 2
    glow.position.y = -0.82
    tree.add(glow)

    scene.add(new THREE.AmbientLight(0x8ae1ff, 0.55))
    const key = new THREE.PointLight(0xfde68a, 18, 12)
    key.position.set(1.4, 3.2, 2.4)
    scene.add(key)
    const fill = new THREE.PointLight(0x8ae1ff, 10, 12)
    fill.position.set(-2.2, 1.4, 2)
    scene.add(fill)

    const pointer = { x: 0, y: 0 }
    const onPointer = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1
    }
    mount.addEventListener('pointermove', onPointer)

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
      if (!reducedMotion) {
        tree.rotation.y = t * 0.35 + pointer.x * 0.35
        tree.rotation.x = pointer.y * 0.12
        star.rotation.y = t * 0.8
        lights.forEach((bulb, index) => {
          const material = bulb.material as THREE.MeshStandardMaterial
          material.emissiveIntensity = 0.7 + Math.sin(t * 3 + index) * 0.55
        })
      }
      renderer.render(scene, camera)
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      mount.removeEventListener('pointermove', onPointer)
      renderer.dispose()
      renderer.domElement.remove()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          const material = object.material
          if (Array.isArray(material)) material.forEach((item) => item.dispose())
          else material.dispose()
        }
      })
    }
  }, [reducedMotion])

  return <div className="hero-tree" ref={mountRef} aria-hidden="true" />
}
