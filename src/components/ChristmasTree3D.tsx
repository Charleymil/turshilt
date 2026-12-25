import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { greetingConfig } from '../config/greetingConfig'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

const SUN_RADIUS = 0.48
const ORBIT_CENTER = new THREE.Vector3(0, 1.85, 0)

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
    const dragPoint = new THREE.Vector3()
    const orbitSphere = new THREE.Sphere(ORBIT_CENTER, orbitRadius)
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
        drag.lastX = event.clientX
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
