import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { greetingConfig } from '../config/greetingConfig'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

const SUN_RADIUS = 0.48
const ORBIT_CENTER = new THREE.Vector3(0, 1.85, 0)
const LIGHT_COUNT = 176
const DEFAULT_PITCH = THREE.MathUtils.degToRad(42)
const MIN_PITCH = THREE.MathUtils.degToRad(36)
const MAX_PITCH = THREE.MathUtils.degToRad(42)
const CAMERA_DISTANCE = 9.1
const CAMERA_LOOK_Y = 1.72

const sunVertexShader = `
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldPosition = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const sunFragmentShader = `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
          mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
      mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
          mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(p);
      p = p * 2.03 + vec3(1.7, 9.2, 3.1);
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec3 p = normalize(vWorldPosition) * 2.6;
    float turbulence = fbm(p + vec3(uTime * 0.07, uTime * 0.04, -uTime * 0.03));
    float cells = fbm(p * 2.4 - vec3(uTime * 0.05));
    vec3 core = vec3(1.0, 0.984, 0.922);
    vec3 gold = vec3(0.988, 0.827, 0.302);
    vec3 amber = vec3(0.961, 0.620, 0.043);
    vec3 limb = vec3(0.918, 0.345, 0.047);
    vec3 color = mix(gold, amber, smoothstep(0.18, 0.72, turbulence));
    color = mix(color, core, smoothstep(0.32, 0.86, cells) * 0.78);
    color = mix(color, amber, smoothstep(0.55, 0.95, turbulence) * 0.35);
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0)), 0.0), 1.55);
    color = mix(color, limb, fresnel * 0.78);
    color += core * 0.22;
    gl_FragColor = vec4(color, 1.0);
  }
`

const glowVertexShader = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const glowFragmentShader = `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float facing = abs(dot(normalize(vNormal), normalize(vViewDir)));
    float glow = pow(smoothstep(0.34, 0.98, facing), 1.35);
    gl_FragColor = vec4(uColor, glow * uIntensity);
  }
`

interface FairyLights {
  bulbs: THREE.InstancedMesh | null
  glows: THREE.Sprite[]
  phases: Float32Array
  speeds: Float32Array
  star: THREE.Sprite | null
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

function makeStarTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const context = canvas.getContext('2d')
  if (context) {
    context.translate(64, 64)
    const glow = context.createRadialGradient(0, 0, 0, 0, 0, 28)
    glow.addColorStop(0, 'rgba(255,255,255,1)')
    glow.addColorStop(1, 'rgba(255,255,255,0)')
    context.fillStyle = glow
    context.beginPath()
    context.arc(0, 0, 28, 0, Math.PI * 2)
    context.fill()
    context.strokeStyle = 'rgba(255,255,255,0.95)'
    context.lineWidth = 3
    context.lineCap = 'round'
    for (const angle of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) {
      context.beginPath()
      context.moveTo(Math.cos(angle) * 8, Math.sin(angle) * 8)
      context.lineTo(Math.cos(angle) * 58, Math.sin(angle) * 58)
      context.moveTo(Math.cos(angle) * 8, Math.sin(angle) * 8)
      context.lineTo(-Math.cos(angle) * 58, -Math.sin(angle) * 58)
      context.stroke()
    }
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function addWhiteFairyLights(
  tree: THREE.Group,
  box: THREE.Box3,
  glowTexture: THREE.CanvasTexture,
  starTexture: THREE.CanvasTexture,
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

  const star = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: starTexture,
      color: '#FFFFFF',
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      opacity: 0.95,
    }),
  )
  star.position.set(centerX, box.max.y + 0.02, centerZ)
  star.scale.setScalar(0.62)
  tree.add(star)
  fairy.star = star

  const tip = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
  )
  tip.position.copy(star.position)
  tree.add(tip)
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
  if (fairy.star) {
    const sparkle = time === 0 ? 1 : 0.78 + 0.22 * (0.5 + 0.5 * Math.sin(time * 2.4))
    fairy.star.material.opacity = sparkle
    fairy.star.scale.setScalar(0.52 + sparkle * 0.16)
  }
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
    mount.appendChild(renderer.domElement)

    const tree = new THREE.Group()
    scene.add(tree)

    const sun = new THREE.Group()
    sun.position.set(1.12, 2.92, 0.7)
    scene.add(sun)

    const sunUniforms = { uTime: { value: 0 } }
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(SUN_RADIUS, 64, 64),
      new THREE.ShaderMaterial({
        uniforms: sunUniforms,
        vertexShader: sunVertexShader,
        fragmentShader: sunFragmentShader,
        toneMapped: false,
      }),
    )
    sun.add(sunCore)

    const corona = new THREE.Mesh(
      new THREE.SphereGeometry(SUN_RADIUS * 1.42, 48, 48),
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color('#F59E0B') },
          uIntensity: { value: 0.55 },
        },
        vertexShader: glowVertexShader,
        fragmentShader: glowFragmentShader,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    )
    sun.add(corona)

    const glowShell = new THREE.Mesh(
      new THREE.SphereGeometry(SUN_RADIUS * 1.72, 32, 32),
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color('#FCD34D') },
          uIntensity: { value: 0.38 },
        },
        vertexShader: glowVertexShader,
        fragmentShader: glowFragmentShader,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    )
    sun.add(glowShell)

    const sunHit = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 16, 16),
      new THREE.MeshBasicMaterial({ visible: false }),
    )
    sun.add(sunHit)

    const hemi = new THREE.HemisphereLight(0x8ae1ff, 0x0d3b66, 0.78)
    scene.add(hemi)
    const rim = new THREE.DirectionalLight(0xffd27d, 2.6)
    scene.add(rim)
    const sunPoint = new THREE.PointLight(0xffd27d, 18, 16)
    scene.add(sunPoint)

    const orbitRadius = sun.position.distanceTo(ORBIT_CENTER)
    const syncLights = () => {
      rim.position.copy(sun.position)
      sunPoint.position.copy(sun.position)
    }
    syncLights()

    const placeSunOnArc = (point: THREE.Vector3) => {
      const direction = point.clone().sub(ORBIT_CENTER)
      if (direction.lengthSq() < 0.0001) return
      direction.normalize()
      direction.x = THREE.MathUtils.clamp(direction.x, -0.86, 0.62)
      direction.y = THREE.MathUtils.clamp(direction.y, -0.02, 0.62)
      direction.normalize()
      sun.position.copy(ORBIT_CENTER).addScaledVector(direction, orbitRadius)
      syncLights()
    }

    const glowTexture = makeWhiteGlowTexture()
    const starTexture = makeStarTexture()
    const fairy = {
      bulbs: null as THREE.InstancedMesh | null,
      glows: [] as THREE.Sprite[],
      phases: new Float32Array(LIGHT_COUNT),
      speeds: new Float32Array(LIGHT_COUNT),
      star: null as THREE.Sprite | null,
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
            object.castShadow = false
            object.receiveShadow = false
          }
        })
        tree.add(model)
        tree.updateMatrixWorld(true)
        addWhiteFairyLights(tree, new THREE.Box3().setFromObject(model), glowTexture, starTexture, fairy)
        setReady(true)
      },
      undefined,
      () => {
        setReady(true)
      },
    )

    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2()
    const dragPoint = new THREE.Vector3()
    const orbitSphere = new THREE.Sphere(ORBIT_CENTER, orbitRadius)
    const drag = {
      mode: 'none' as 'none' | 'sun' | 'tree',
      lastX: 0,
      lastY: 0,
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
      drag.lastY = event.clientY
      drag.mode = hitSun(event) ? 'sun' : 'tree'
      mount.style.cursor = 'grabbing'
      mount.setPointerCapture(event.pointerId)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (drag.mode === 'none') {
        mount.style.cursor = hitSun(event) ? 'grab' : 'grab'
        return
      }
      if (drag.mode === 'tree') {
        drag.yaw += (event.clientX - drag.lastX) * 0.008
        cameraPitch = THREE.MathUtils.clamp(
          cameraPitch + (event.clientY - drag.lastY) * 0.0032,
          MIN_PITCH,
          MAX_PITCH,
        )
        drag.lastX = event.clientX
        drag.lastY = event.clientY
        applyCamera()
        return
      }
      setPointer(event)
      raycaster.setFromCamera(pointerNdc, camera)
      if (raycaster.ray.intersectSphere(orbitSphere, dragPoint)) {
        placeSunOnArc(dragPoint)
        return
      }
      raycaster.ray.closestPointToPoint(ORBIT_CENTER, dragPoint)
      placeSunOnArc(dragPoint)
    }

    const onPointerUp = (event: PointerEvent) => {
      drag.mode = 'none'
      mount.style.cursor = hitSun(event) ? 'grab' : 'grab'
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
      if (!reducedMotion) {
        sunUniforms.uTime.value = t
        sunCore.rotation.y = t * 0.12
        corona.rotation.y = t * 0.04
        glowShell.rotation.y = -t * 0.03
      }
      twinkleFairyLights(fairy, reducedMotion ? 0 : t)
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
      glowTexture.dispose()
      starTexture.dispose()
      renderer.dispose()
      renderer.domElement.remove()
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
