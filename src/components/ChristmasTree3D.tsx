import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeSunTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const context = canvas.getContext('2d')
  if (context) {
    const glow = context.createRadialGradient(128, 128, 8, 128, 128, 124)
    glow.addColorStop(0, 'rgba(255, 229, 163, 0.95)')
    glow.addColorStop(0.22, 'rgba(245, 158, 11, 0.55)')
    glow.addColorStop(0.55, 'rgba(245, 158, 11, 0.16)')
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
    camera.position.set(0.15, 2.15, 8.2)
    camera.lookAt(0, 2.05, 0)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)

    const rand = mulberry32(2027)
    const tree = new THREE.Group()
    scene.add(tree)

    const bark = new THREE.MeshStandardMaterial({
      color: 0x3a271c,
      roughness: 0.92,
      metalness: 0.02,
    })
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.16, 1.15, 10), bark)
    trunk.position.y = 0.2
    tree.add(trunk)

    for (let i = 0; i < 5; i += 1) {
      const angle = (i / 5) * Math.PI * 2 + 0.3
      const root = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.07, 0.42, 6), bark)
      root.position.set(Math.cos(angle) * 0.16, -0.28, Math.sin(angle) * 0.16)
      root.rotation.z = Math.cos(angle) * 0.85
      root.rotation.x = Math.sin(angle) * 0.85
      tree.add(root)
    }

    const needleColors = [0x0b241a, 0x133527, 0x1b4332]
    const needleMat = new THREE.MeshStandardMaterial({
      color: 0x133527,
      roughness: 0.78,
      metalness: 0.02,
    })
    const snowMat = new THREE.MeshStandardMaterial({
      color: 0xeef6ff,
      roughness: 0.62,
      metalness: 0.04,
      emissive: 0x8ae1ff,
      emissiveIntensity: 0.04,
    })

    const needleCount = 860
    const snowCount = 420
    const needles = new THREE.InstancedMesh(new THREE.ConeGeometry(0.045, 0.16, 5), needleMat, needleCount)
    const snows = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 7, 6), snowMat, snowCount)
    needles.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    snows.instanceMatrix.setUsage(THREE.DynamicDrawUsage)

    const dummy = new THREE.Object3D()
    const needleColor = new THREE.Color()
    let needleIndex = 0
    let snowIndex = 0
    const branchMat = new THREE.MeshStandardMaterial({
      color: 0x1a3328,
      roughness: 0.84,
    })

    const whorls = 20
    for (let w = 0; w < whorls; w += 1) {
      const t = w / (whorls - 1)
      const y = 0.42 + t * 4.15
      const reach = THREE.MathUtils.lerp(1.28, 0.1, t ** 0.82)
      const branches = 5 + (w % 4)
      for (let b = 0; b < branches; b += 1) {
        const yaw = (b / branches) * Math.PI * 2 + (rand() - 0.5) * 0.35 + w * 0.17
        const length = reach * (0.86 + rand() * 0.22)
        const droop = 0.18 + rand() * 0.22 + (1 - t) * 0.12
        const branch = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.028, length, 5),
          branchMat,
        )
        branch.position.set(Math.cos(yaw) * length * 0.42, y - droop * 0.35, Math.sin(yaw) * length * 0.42)
        branch.rotation.z = Math.PI / 2 - droop
        branch.rotation.y = -yaw
        tree.add(branch)

        const clusters = 4 + Math.floor(rand() * 3)
        for (let c = 0; c < clusters; c += 1) {
          const along = 0.18 + (c / clusters) * 0.78
          const px = Math.cos(yaw) * length * along
          const pz = Math.sin(yaw) * length * along
          const py = y - droop * along * length * 0.55

          if (needleIndex < needleCount) {
            dummy.position.set(px, py - 0.03, pz)
            dummy.rotation.set(0.7 + rand() * 0.4, yaw, (rand() - 0.5) * 0.5)
            dummy.scale.setScalar(0.85 + rand() * 0.45)
            dummy.updateMatrix()
            needles.setMatrixAt(needleIndex, dummy.matrix)
            needleColor.setHex(needleColors[Math.floor(rand() * needleColors.length)] ?? 0x133527)
            needles.setColorAt(needleIndex, needleColor)
            needleIndex += 1
          }

          if (snowIndex < snowCount && rand() > 0.18) {
            dummy.position.set(px, py + 0.055, pz)
            dummy.rotation.set(0, rand() * Math.PI, 0)
            dummy.scale.set(1.15 + rand() * 0.5, 0.42 + rand() * 0.18, 0.95 + rand() * 0.35)
            dummy.updateMatrix()
            snows.setMatrixAt(snowIndex, dummy.matrix)
            snowIndex += 1
          }
        }
      }
    }

    dummy.position.set(0, 4.62, 0)
    dummy.rotation.set(0, 0, 0)
    dummy.scale.set(0.7, 1.3, 0.7)
    dummy.updateMatrix()
    if (snowIndex < snowCount) {
      snows.setMatrixAt(snowIndex, dummy.matrix)
      snowIndex += 1
    }

    needles.count = needleIndex
    snows.count = snowIndex
    needles.instanceMatrix.needsUpdate = true
    snows.instanceMatrix.needsUpdate = true
    if (needles.instanceColor) needles.instanceColor.needsUpdate = true
    tree.add(needles)
    tree.add(snows)

    const sparkMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.2,
      roughness: 0.3,
    })
    const sparks: THREE.Mesh[] = []
    for (let i = 0; i < 22; i += 1) {
      const t = 0.12 + rand() * 0.75
      const y = 0.5 + t * 3.8
      const radius = THREE.MathUtils.lerp(1.05, 0.16, t)
      const angle = rand() * Math.PI * 2
      const spark = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), sparkMat.clone())
      spark.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
      tree.add(spark)
      sparks.push(spark)
    }

    const sunTexture = makeSunTexture()
    const sun = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sunTexture,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    sun.position.set(2.35, 3.55, -0.4)
    sun.scale.set(2.8, 2.8, 1)
    scene.add(sun)

    const hemi = new THREE.HemisphereLight(0x8ae1ff, 0x0c3b66, 0.72)
    scene.add(hemi)
    const rim = new THREE.DirectionalLight(0xffd580, 2.4)
    rim.position.set(4.2, 5.4, 1.6)
    scene.add(rim)
    const sunPoint = new THREE.PointLight(0xffd580, 16, 14)
    sunPoint.position.set(2.4, 3.6, 0.8)
    scene.add(sunPoint)

    const pointer = { x: 0, y: 0 }
    const drag = { active: false, lastX: 0, yaw: 0 }
    const onPointerMove = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1
      if (drag.active) {
        drag.yaw += (event.clientX - drag.lastX) * 0.008
        drag.lastX = event.clientX
      }
    }
    const onPointerDown = (event: PointerEvent) => {
      drag.active = true
      drag.lastX = event.clientX
      mount.setPointerCapture(event.pointerId)
    }
    const onPointerUp = (event: PointerEvent) => {
      drag.active = false
      if (mount.hasPointerCapture(event.pointerId)) mount.releasePointerCapture(event.pointerId)
    }
    mount.addEventListener('pointermove', onPointerMove)
    mount.addEventListener('pointerdown', onPointerDown)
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
      if (!reducedMotion) {
        tree.rotation.y = t * 0.12 + drag.yaw + pointer.x * 0.12
        tree.rotation.x = pointer.y * 0.05
        sparks.forEach((spark, index) => {
          const material = spark.material as THREE.MeshStandardMaterial
          material.emissiveIntensity = 0.7 + Math.sin(t * 2.4 + index) * 0.45
        })
      } else {
        tree.rotation.y = drag.yaw
      }
      renderer.render(scene, camera)
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      mount.removeEventListener('pointermove', onPointerMove)
      mount.removeEventListener('pointerdown', onPointerDown)
      mount.removeEventListener('pointerup', onPointerUp)
      mount.removeEventListener('pointercancel', onPointerUp)
      renderer.dispose()
      renderer.domElement.remove()
      sunTexture.dispose()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.InstancedMesh) {
          object.geometry.dispose()
          const material = object.material
          if (Array.isArray(material)) material.forEach((item) => item.dispose())
          else material.dispose()
        }
        if (object instanceof THREE.Sprite) object.material.dispose()
      })
    }
  }, [reducedMotion])

  return <div className="hero-tree" ref={mountRef} aria-hidden="true" />
}
