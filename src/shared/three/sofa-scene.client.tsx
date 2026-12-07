'use client'

import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react'
import { DirectionalLight, Group, MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { ACTIVE_SOFA_MODEL, LIGHTING, SHADOW_COLOR, VIEW_DIRECTIONS, type LightingPreset, type ViewPreset } from './config'

const TUNING = ACTIVE_SOFA_MODEL.tuning
import { SofaModel } from './sofa-model.client'

export type SofaSceneProps = {
  mode: 'hero' | 'studio'
  fabricHex: string
  widthScale?: number
  view?: ViewPreset
  lighting?: LightingPreset
  /** Increment to snap the studio camera back to the current preset. */
  resetToken?: number
  /** Pause rendering (e.g. while scrolled off-screen). */
  paused?: boolean
  /** Real-time cast shadows from the key light. */
  shadows?: boolean
  /** Key light direction around the sofa in degrees (0 = front, 90 = right). */
  lightAzimuth?: number
  /** Let the key light (and its shadow) follow the pointer. */
  followPointer?: boolean
  onReady?: () => void
  className?: string
}

const FOV = 26

function fitDistance(width: number, height: number, aspect: number, fill: number, heightFactor = 1.9) {
  const vFov = MathUtils.degToRad(FOV)
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect)
  const byWidth = width / fill / (2 * Math.tan(hFov / 2))
  const byHeight = (height * heightFactor) / fill / (2 * Math.tan(vFov / 2))
  return Math.max(byWidth, byHeight)
}

/** Hero: gentle continuous sway + float, small pointer parallax; never captures scroll. */
function HeroRig({ bounds, children }: { bounds: Vector3 | null; children: React.ReactNode }) {
  const group = useRef<Group>(null)
  const { camera, size } = useThree()

  useEffect(() => {
    if (!bounds) return
    const aspect = size.width / size.height
    const isMobile = size.width < 768
    const fill = isMobile ? (aspect < 0.9 ? 0.88 : 0.86) : aspect < 1.3 ? 0.82 : 0.72
    const heightFactor = isMobile ? 1.55 : 1.9
    const lookAtY = isMobile ? 0.44 : 0.62
    const distance = fitDistance(bounds.x, bounds.y, aspect, fill, heightFactor)
    camera.position.set(0, bounds.y * 0.9 + distance * 0.16, distance)
    camera.lookAt(0, bounds.y * lookAtY, 0)
    ;(camera as PerspectiveCamera).updateProjectionMatrix()
  }, [bounds, camera, size])

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    const t = state.clock.elapsedTime
    const sway = Math.sin(t * 0.22) * TUNING.sway
    const targetY = TUNING.heroAngle + sway + state.pointer.x * 0.18
    g.rotation.y = MathUtils.damp(g.rotation.y, targetY, 2.2, delta)
    g.rotation.x = MathUtils.damp(g.rotation.x, -state.pointer.y * 0.035, 2.2, delta)
    g.position.y = Math.sin(t * 0.9) * 0.018
  })

  return <group ref={group}>{children}</group>
}

/** Studio: orbit + zoom with limits, preset camera angles, reset. */
function StudioRig({
  bounds,
  view,
  resetToken,
}: {
  bounds: Vector3 | null
  view: ViewPreset
  resetToken: number
}) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const { camera, size } = useThree()
  const goal = useRef<Vector3 | null>(null)
  const targetVec = useMemo(() => new Vector3(), [])
  const distance = useMemo(() => {
    if (!bounds) return 6
    const aspect = size.width / size.height
    return fitDistance(bounds.x, bounds.y, aspect, aspect < 1 ? 0.92 : 0.72)
  }, [bounds, size])

  useEffect(() => {
    if (!bounds) return
    const dir = new Vector3(...VIEW_DIRECTIONS[view]).normalize()
    goal.current = dir.multiplyScalar(distance).add(new Vector3(0, bounds.y * 0.4, 0))
  }, [bounds, view, resetToken, distance])

  useFrame((_, delta) => {
    const c = controls.current
    if (!goal.current || !bounds || !c) return
    targetVec.set(0, bounds.y * 0.4, 0)
    const factor = 1 - Math.exp(-delta * 4)
    camera.position.lerp(goal.current, factor)
    c.target.lerp(targetVec, factor)
    if (camera.position.distanceTo(goal.current) < 0.01) goal.current = null
    c.update()
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={distance * 0.45}
      maxDistance={distance * 1.5}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onStart={() => {
        goal.current = null
      }}
    />
  )
}

function StudioLights({ preset }: { preset: LightingPreset }) {
  const l = LIGHTING[preset]
  return (
    <>
      <ambientLight intensity={l.ambient} />
      {TUNING.rimIntensity > 0 ? (
        <directionalLight position={[-2.5, 3, -5]} intensity={TUNING.rimIntensity} color={l.rim} />
      ) : null}
      <Environment resolution={128} environmentIntensity={l.env * TUNING.envIntensity}>
        <Lightformer form="rect" intensity={2.4} color={l.key} position={[0, 4, 1]} scale={[8, 3, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.2} color={l.fill} position={[-5, 1.5, 2]} scale={[3, 4, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={0.9} color={l.fill} position={[5, 1.2, -1]} scale={[3, 3, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="circle" intensity={0.6} color={l.key} position={[0, 1, -6]} scale={4} />
      </Environment>
    </>
  )
}

/**
 * Key light that casts the real shadow. Its azimuth comes from the studio slider, or —
 * in interactive mode — from the pointer, damped so the shadow glides instead of jumping.
 */
function KeyLight({
  preset,
  bounds,
  azimuth,
  followPointer,
  castShadow,
}: {
  preset: LightingPreset
  bounds: Vector3 | null
  azimuth: number
  followPointer: boolean
  castShadow: boolean
}) {
  const light = useRef<DirectionalLight>(null)
  const current = useRef({ az: MathUtils.degToRad(azimuth), el: MathUtils.degToRad(52) })
  const size = useThree((state) => state.size)
  const mapSize = size.width < 700 ? 1024 : 2048
  const extent = bounds ? Math.max(bounds.x, bounds.z) * 0.9 + 0.4 : 3

  useEffect(() => {
    const l = light.current
    if (!l) return
    const cam = l.shadow.camera
    cam.left = -extent
    cam.right = extent
    cam.top = extent
    cam.bottom = -extent
    cam.near = 0.5
    cam.far = 30
    cam.updateProjectionMatrix()
    l.shadow.needsUpdate = true
  }, [extent])

  useFrame((state, delta) => {
    const l = light.current
    if (!l) return
    const targetAz = followPointer
      ? MathUtils.degToRad(azimuth) + state.pointer.x * 1.1
      : MathUtils.degToRad(azimuth)
    const targetEl = followPointer ? MathUtils.degToRad(52 + state.pointer.y * 18) : MathUtils.degToRad(52)
    current.current.az = MathUtils.damp(current.current.az, targetAz, 3, delta)
    current.current.el = MathUtils.damp(current.current.el, targetEl, 3, delta)
    const r = 8
    const { az, el } = current.current
    l.position.set(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, Math.cos(az) * Math.cos(el) * r)
  })

  return (
    <directionalLight
      ref={light}
      intensity={TUNING.keyIntensity}
      color={LIGHTING[preset].key}
      castShadow={castShadow}
      shadow-mapSize={[mapSize, mapSize]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.025}
    />
  )
}

/** Invisible floor that only shows the real cast shadow. */
function ShadowCatcher({ bounds, visible }: { bounds: Vector3 | null; visible: boolean }) {
  const size = bounds ? Math.max(bounds.x, bounds.z) * 4 : 12
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 0]} receiveShadow visible={visible}>
      <planeGeometry args={[size, size]} />
      <shadowMaterial transparent opacity={TUNING.shadowMapOpacity} />
    </mesh>
  )
}

function Exposure({ preset }: { preset: LightingPreset }) {
  const get = useThree((state) => state.get)
  useEffect(() => {
    const state = get()
    state.gl.toneMappingExposure = LIGHTING[preset].exposure * TUNING.exposure
    state.invalidate()
  }, [get, preset])
  return null
}

function ReadySignal({ onReady }: { onReady?: () => void }) {
  useEffect(() => {
    onReady?.()
  }, [onReady])
  return null
}

export default function SofaScene({
  mode,
  fabricHex,
  widthScale = 1,
  view = 'three-quarter',
  lighting = 'studio',
  resetToken = 0,
  paused = false,
  shadows = true,
  lightAzimuth = 35,
  followPointer = false,
  onReady,
  className,
}: SofaSceneProps) {
  const [bounds, setBounds] = useState<Vector3 | null>(null)
  const handleBounds = useCallback((size: Vector3) => setBounds(size.clone()), [])

  const model = (
    <SofaModel fabricHex={fabricHex} widthScale={widthScale} onBounds={handleBounds} />
  )

  return (
    <Canvas
      className={className}
      shadows="soft"
      dpr={[1, 1.5]}
      frameloop={paused ? 'never' : 'always'}
      camera={{ fov: FOV, near: 0.1, far: 60, position: [0, 1.2, 7] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <StudioLights preset={lighting} />
      <KeyLight
        preset={lighting}
        bounds={bounds}
        azimuth={lightAzimuth}
        followPointer={followPointer}
        castShadow={shadows}
      />
      <Exposure preset={lighting} />
      <Suspense fallback={null}>
        {mode === 'hero' ? <HeroRig bounds={bounds}>{model}</HeroRig> : model}
        <ShadowCatcher bounds={bounds} visible={shadows} />
        <ContactShadows
          key={widthScale}
          position={[0, 0.001, 0]}
          scale={bounds ? Math.max(bounds.x, bounds.z) * 2.2 : 6}
          frames={1}
          resolution={256}
          blur={TUNING.shadowBlur}
          opacity={(mode === 'hero' ? TUNING.shadowOpacity : TUNING.shadowOpacity * 0.85) * (shadows ? 0.75 : 1)}
          far={1.6}
          color={SHADOW_COLOR}
        />
        <ReadySignal onReady={onReady} />
      </Suspense>
      {mode === 'studio' ? <StudioRig bounds={bounds} view={view} resetToken={resetToken} /> : null}
    </Canvas>
  )
}
