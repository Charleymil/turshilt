import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { greetingConfig } from '../config/greetingConfig'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

const LIGHT_COUNT = 176
const DEFAULT_PITCH = THREE.MathUtils.degToRad(44)
const MIN_PITCH = THREE.MathUtils.degToRad(38)
const MAX_PITCH = THREE.MathUtils.degToRad(52)
const CAMERA_DISTANCE = 8.1
const CAMERA_LOOK_Y = 1.35
const SCENE_SCALE = 1.08
const TUFT_COUNT = 42

interface FairyLights {
  bulbs: THREE.InstancedMesh | null
  glows: THREE.Sprite[]
  phases: Float32Array
  speeds: Float32Array
}

function makeWhiteGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const context = canvas.getContext('2d')
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.22, 'rgba(240,247,255,0.82)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, 64, 64)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function addWhiteFairyLights(
  tree: THREE.Group,
  box: THREE.Box3,
  glowTexture: THREE.CanvasTexture,
  fairy: FairyLights,
) {
  const height = Math.max(box.max.y - box.min.y, 0.001)
  const radius = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * 0.5
  const centerX = (box.min.x + box.max.x) * 0.5
  const centerZ = (box.min.z + box.max.z) * 0.5
  const bulbs = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.046, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
    LIGHT_COUNT,
  )
  const dummy = new THREE.Object3D()
  const white = new THREE.Color('#FFFFFF')

  for (let index = 0; index < LIGHT_COUNT; index += 1) {
    const t = index / (LIGHT_COUNT - 1)
    const y = box.min.y + height * (0.22 + t * 0.68)
    const ring = radius * (1 - t * 0.88) * 0.78
    const angle = index * 2.399963 + (index % 3) * 0.18
    dummy.position.set(centerX + Math.cos(angle) * ring, y, centerZ + Math.sin(angle) * ring)
    dummy.scale.setScalar(0.86 + (index % 5) * 0.05)
    dummy.updateMatrix()
    bulbs.setMatrixAt(index, dummy.matrix)
    bulbs.setColorAt(index, white)

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: index % 2 === 0 ? '#FFFFFF' : '#F0F7FF',
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        opacity: 0.72,
      }),
    )
    glow.position.copy(dummy.position)
    glow.scale.setScalar(0.18)
    tree.add(glow)
    fairy.glows.push(glow)
    fairy.phases[index] = index * 0.73
    fairy.speeds[index] = 1.4 + (index % 7) * 0.18
  }

  bulbs.instanceMatrix.needsUpdate = true
  if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true
  tree.add(bulbs)
  fairy.bulbs = bulbs
}

function makeTuftTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const context = canvas.getContext('2d')
  if (context) {
    const blobs = [
      [64, 70, 34, '#0F4D31'],
      [46, 62, 26, '#1E6B47'],
      [82, 64, 24, '#185C3C'],
      [64, 52, 22, '#247A52'],
    ] as const
    for (const [x, y, radius, color] of blobs) {
      const gradient = context.createRadialGradient(x, y, 2, x, y, radius)
      gradient.addColorStop(0, color)
      gradient.addColorStop(1, 'rgba(15,77,49,0)')
      context.fillStyle = gradient
      context.beginPath()
      context.arc(x, y, radius, 0, Math.PI * 2)
      context.fill()
    }
    const snow = context.createRadialGradient(64, 46, 2, 64, 50, 28)
    snow.addColorStop(0, 'rgba(246,250,255,0.92)')
    snow.addColorStop(0.55, 'rgba(246,250,255,0.28)')
    snow.addColorStop(1, 'rgba(246,250,255,0)')
    context.fillStyle = snow
    context.beginPath()
    context.ellipse(64, 50, 30, 18, 0, 0, Math.PI * 2)
    context.fill()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function gradePinePixels(image: CanvasImageSource, width: number, height: number): THREE.CanvasTexture | null {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) return null
  context.drawImage(image, 0, 0, width, height)
  const pixels = context.getImageData(0, 0, width, height)
  const data = pixels.data
  for (let index = 0; index < data.length; index += 4) {
    const red = data[index]
    const green = data[index + 1]
    const blue = data[index + 2]
    const luma = red * 0.2126 + green * 0.7152 + blue * 0.0722
    const max = Math.max(red, green, blue)
    const min = Math.min(red, green, blue)
    const saturation = max === 0 ? 0 : (max - min) / max
    if (luma > 168 && saturation < 0.38) {
      const lift = Math.min(1, (luma - 168) / 70)
      data[index] = Math.round(red + (248 - red) * (0.62 + lift * 0.32))
      data[index + 1] = Math.round(green + (251 - green) * (0.62 + lift * 0.32))
      data[index + 2] = Math.round(blue + (255 - blue) * (0.62 + lift * 0.32))
    } else if (luma < 148) {
      const tone = luma / 148
      const targetRed = 15 + (24 - 15) * tone
      const targetGreen = 77 + (112 - 77) * tone
      const targetBlue = 49 + (68 - 49) * tone
      data[index] = Math.round(red * 0.16 + targetRed * 0.84)
      data[index + 1] = Math.round(green * 0.16 + targetGreen * 0.84)
      data[index + 2] = Math.round(blue * 0.16 + targetBlue * 0.84)
    }
  }
  context.putImageData(pixels, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function freshenPineMaterials(model: THREE.Object3D, anisotropy: number) {
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    const next = materials.map((material) => {
      const cloned = material.clone()
      if (cloned instanceof THREE.MeshStandardMaterial || cloned instanceof THREE.MeshPhysicalMaterial) {
        cloned.roughness = 0.78
        cloned.metalness = Math.min(cloned.metalness, 0.06)
        const map = cloned.map
        const image = map?.image as (CanvasImageSource & { width?: number; height?: number }) | undefined
        if (map && image && image.width && image.height) {
          const graded = gradePinePixels(image, image.width, image.height)
          if (graded) {
            graded.flipY = map.flipY
            graded.wrapS = map.wrapS
            graded.wrapT = map.wrapT
            graded.anisotropy = anisotropy
            cloned.map = graded
          } else if (map) {
            map.anisotropy = anisotropy
          }
        }
        cloned.needsUpdate = true
      }
      return cloned
    })
    object.material = Array.isArray(object.material) ? next : next[0]
  })
}

function addFoliageTufts(tree: THREE.Group, box: THREE.Box3, texture: THREE.CanvasTexture) {
  const height = Math.max(box.max.y - box.min.y, 0.001)
  const radius = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * 0.5
  const centerX = (box.min.x + box.max.x) * 0.5
  const centerZ = (box.min.z + box.max.z) * 0.5
  for (let index = 0; index < TUFT_COUNT; index += 1) {
    const t = index / (TUFT_COUNT - 1)
    const y = box.min.y + height * (0.2 + t * 0.7)
    const ring = radius * (1 - t * 0.86) * 0.9
    const angle = index * 2.399963 + 0.4
    const tuft = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        opacity: 0.78,
      }),
    )
    tuft.position.set(centerX + Math.cos(angle) * ring, y, centerZ + Math.sin(angle) * ring)
    tuft.scale.set(0.34 + (index % 4) * 0.04, 0.26 + (index % 3) * 0.03, 1)
    tree.add(tuft)
  }
}

function makeSnowGroundTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const context = canvas.getContext('2d')
  if (context) {
    const snow = context.createRadialGradient(256, 256, 12, 256, 256, 168)
    snow.addColorStop(0, 'rgba(232, 239, 246, 0.94)')
    snow.addColorStop(0.34, 'rgba(214, 226, 236, 0.62)')
    snow.addColorStop(0.62, 'rgba(176, 196, 214, 0.16)')
    snow.addColorStop(0.84, 'rgba(120, 146, 170, 0.03)')
    snow.addColorStop(1, 'rgba(8, 18, 34, 0)')
    context.fillStyle = snow
    context.fillRect(0, 0, 512, 512)
    for (let index = 0; index < 900; index += 1) {
      const x = Math.random() * 512
      const y = Math.random() * 512
      const dist = Math.hypot(x - 256, y - 256) / 256
      if (dist > 0.58) continue
      context.fillStyle = `rgba(255,255,255,${0.04 + Math.random() * 0.08})`
      context.fillRect(x, y, 1.4, 1.4)
    }
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function placeSunLight(light: THREE.DirectionalLight, mount: HTMLElement) {
  const page = mount.closest('.page')
  if (!(page instanceof HTMLElement)) return
  const docX = Number.parseFloat(page.style.getPropertyValue('--sun-doc-x'))
  const docY = Number.parseFloat(page.style.getPropertyValue('--sun-doc-y'))
  if (!Number.isFinite(docX) || !Number.isFinite(docY)) return
  const pageBox = page.getBoundingClientRect()
  const mountBox = mount.getBoundingClientRect()
  const localX = docX - (mountBox.left - pageBox.left)
  const localY = docY - (mountBox.top - pageBox.top)
  const nx = mountBox.width > 0 ? localX / mountBox.width - 0.5 : 0.3
  const ny = mountBox.height > 0 ? localY / mountBox.height - 0.5 : -0.2
  light.position.set(nx * 8.6, Math.max(1.6, 3.2 - ny * 4.4), 2.6 - ny * 1.2)
  light.target.position.set(0, 0.45, 0)
  light.target.updateMatrixWorld()
}

function twinkleFairyLights(fairy: FairyLights, time: number) {
  const bulbs = fairy.bulbs
  if (!bulbs) return
  const white = new THREE.Color('#FFFFFF')
  const pearl = new THREE.Color('#F0F7FF')
  for (let index = 0; index < LIGHT_COUNT; index += 1) {
    const wave = 0.5 + 0.5 * Math.sin(time * fairy.speeds[index] + fairy.phases[index])
    const brightness = time === 0 ? 1 : 0.9 + wave * 0.1
    bulbs.setColorAt(index, (index % 2 === 0 ? white : pearl).clone().multiplyScalar(brightness))
    const glow = fairy.glows[index]
    if (glow) glow.material.opacity = 0.45 + brightness * 0.5
  }
  if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true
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
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50)
    let cameraPitch = DEFAULT_PITCH
    const applyCamera = () => {
      camera.position.set(
        1.35,
        CAMERA_LOOK_Y + Math.sin(cameraPitch) * CAMERA_DISTANCE,
        Math.cos(cameraPitch) * CAMERA_DISTANCE,
      )
      camera.lookAt(0, CAMERA_LOOK_Y, 0)
    }
    applyCamera()

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    mount.appendChild(renderer.domElement)

    const stage = new THREE.Group()
    stage.scale.setScalar(SCENE_SCALE)
    stage.position.y = -0.72
    scene.add(stage)

    const tree = new THREE.Group()
    stage.add(tree)

    const anisotropy = renderer.capabilities.getMaxAnisotropy()
    const groundTexture = makeSnowGroundTexture()
    groundTexture.anisotropy = anisotropy
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(2.35, 72),
      new THREE.MeshStandardMaterial({
        map: groundTexture,
        transparent: true,
        roughness: 0.94,
        metalness: 0,
        depthWrite: false,
      }),
    )
    ground.rotation.x = -Math.PI / 2
    ground.position.y = 0.01
    ground.receiveShadow = true
    stage.add(ground)

    const hemi = new THREE.HemisphereLight(0xd7e6f4, 0x1a3348, 0.72)
    scene.add(hemi)
    const rim = new THREE.DirectionalLight(0xf4f7fb, 2.15)
    rim.castShadow = true
    rim.shadow.mapSize.set(1024, 1024)
    rim.shadow.camera.near = 0.5
    rim.shadow.camera.far = 18
    rim.shadow.camera.left = -4.5
    rim.shadow.camera.right = 4.5
    rim.shadow.camera.top = 4.5
    rim.shadow.camera.bottom = -4.5
    rim.shadow.bias = -0.0007
    rim.shadow.radius = 3.5
    scene.add(rim)
    scene.add(rim.target)

    placeSunLight(rim, mount)

    const glowTexture = makeWhiteGlowTexture()
    const tuftTexture = makeTuftTexture()
    const fairy = {
      bulbs: null as THREE.InstancedMesh | null,
      glows: [] as THREE.Sprite[],
      phases: new Float32Array(LIGHT_COUNT),
      speeds: new Float32Array(LIGHT_COUNT),
    }

    const loader = new GLTFLoader()
    let disposed = false
    loader.load(
      '/models/snow-pine.glb',
      (gltf) => {
        if (disposed) return
        const model = gltf.scene
        model.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.castShadow = true
            object.receiveShadow = true
          }
        })
        freshenPineMaterials(model, anisotropy)
        tree.add(model)
        tree.updateMatrixWorld(true)
        const box = new THREE.Box3().setFromObject(model)
        ground.position.y = box.min.y + 0.01
        addWhiteFairyLights(tree, box, glowTexture, fairy)
        addFoliageTufts(tree, box, tuftTexture)
        setReady(true)
      },
      undefined,
      () => {
        setReady(true)
      },
    )

    const drag = {
      active: false,
      lastX: 0,
      lastY: 0,
      yaw: 0,
    }

    const onPointerDown = (event: PointerEvent) => {
      drag.active = true
      drag.lastX = event.clientX
      drag.lastY = event.clientY
      mount.style.cursor = 'grabbing'
      mount.setPointerCapture(event.pointerId)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!drag.active) return
      drag.yaw += (event.clientX - drag.lastX) * 0.008
      cameraPitch = THREE.MathUtils.clamp(
        cameraPitch + (event.clientY - drag.lastY) * 0.0032,
        MIN_PITCH,
        MAX_PITCH,
      )
      drag.lastX = event.clientX
      drag.lastY = event.clientY
      applyCamera()
    }

    const onPointerUp = (event: PointerEvent) => {
      drag.active = false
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
      placeSunLight(rim, mount)
      twinkleFairyLights(fairy, reducedMotion ? 0 : t)
      if (!reducedMotion && !drag.active) {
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
      glowTexture.dispose()
      tuftTexture.dispose()
      groundTexture.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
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
