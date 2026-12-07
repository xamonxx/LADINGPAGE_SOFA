'use client'

import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Box3, Color, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Vector2, Vector3, type IUniform } from 'three'
import { ACTIVE_SOFA_MODEL, type SofaModelConfig } from './config'
import { getFabricDetailNormal } from './fabric-detail'

export type SofaModelProps = {
  fabricHex: string
  /** Horizontal stretch relative to the model's authored width (size variants). */
  widthScale?: number
  onBounds?: (size: Vector3) => void
  model?: SofaModelConfig
}

const CORD_SHADE = 0.72
/** Sheen tinted from the fabric colour so grazing highlights stay on-hue. */
const SHEEN_SHADE = 0.55

type Tintable = {
  /** Materials whose `.color` is the fabric colour (slots strategy). */
  fabric: MeshStandardMaterial[]
  cord: MeshStandardMaterial[]
  /** Shader uniforms for the masked atlas strategy. */
  maskTint: IUniform<Color>[]
  /** Physical materials that get a fabric-tinted sheen. */
  sheen: MeshPhysicalMaterial[]
}

/**
 * Masked atlas (Velvet): the build script stored an inverted fabric mask in the base
 * colour alpha and neutralized the fabric pixels. Here we tint only fabric texels,
 * keep walnut untouched, make wood glossier than velvet, and limit sheen to fabric.
 */
function applyMaskedTint(source: MeshStandardMaterial, model: SofaModelConfig, tint: Color) {
  const material = new MeshPhysicalMaterial()
  // Copy only the standard PBR fields (Physical.copy would read missing sheen/clearcoat
  // props from the standard source), then restore the PHYSICAL define it resets.
  MeshStandardMaterial.prototype.copy.call(material, source)
  material.defines = { STANDARD: '', PHYSICAL: '' }
  material.name = source.name
  material.metalness = 0
  material.metalnessMap = null
  material.color.set(1, 1, 1)
  material.sheen = model.tuning.sheen
  material.sheenRoughness = 0.55
  material.transparent = false
  material.alphaTest = 0

  const uniform: IUniform<Color> = { value: tint.clone() }
  const woodRoughness = model.tint.kind === 'mask' ? model.tint.woodRoughness : 0.5

  // Micro fibre detail (fabric only, blended out on walnut in the shader below).
  const detail = getFabricDetailNormal().clone()
  detail.repeat.set(model.tuning.fabricDetailRepeat, model.tuning.fabricDetailRepeat)
  detail.needsUpdate = true
  material.normalMap = detail
  material.normalScale = new Vector2(model.tuning.fabricDetailStrength, model.tuning.fabricDetailStrength)

  // Lacquered walnut: clearcoat masked to wood only.
  material.clearcoat = model.tuning.woodClearcoat
  material.clearcoatRoughness = 0.28

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSovaTint = uniform
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform vec3 uSovaTint;
float sovaMask = 0.0;`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
sovaMask = smoothstep(0.3, 0.7, (1.0 - diffuseColor.a) * 1.004);
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uSovaTint, sovaMask);
diffuseColor.a = 1.0;`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
roughnessFactor = mix(${woodRoughness.toFixed(3)}, roughnessFactor, sovaMask);`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
normal = normalize(mix(nonPerturbedNormal, normal, sovaMask));`,
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
#ifdef USE_SHEEN
material.sheenColor *= sovaMask;
#endif
#ifdef USE_CLEARCOAT
material.clearcoat *= (1.0 - sovaMask);
#endif`,
      )
  }
  material.customProgramCacheKey = () => 'sova-masked-tint'
  return { material, uniform }
}

/**
 * Loads the active sofa model, recentres it on the floor and tints its fabric.
 * Lowline uses separate named fabric materials; Velvet uses a masked atlas shader.
 */
export function SofaModel({ fabricHex, widthScale = 1, onBounds, model = ACTIVE_SOFA_MODEL }: SofaModelProps) {
  const gltf = useGLTF(model.url, false, false)
  const group = useRef<Group>(null)

  const { scene, tintable } = useMemo(() => {
    const clone = gltf.scene.clone(true)
    const found: Tintable = { fabric: [], cord: [], maskTint: [], sheen: [] }
    const cache = new Map<MeshStandardMaterial, MeshStandardMaterial>()
    const seed = new Color(fabricHex)

    clone.traverse((object) => {
      if (!(object instanceof Mesh)) return
      object.castShadow = true
      object.receiveShadow = true
      const source = object.material
      if (!(source instanceof MeshStandardMaterial)) return
      let material = cache.get(source)
      if (!material) {
        if (model.tint.kind === 'mask') {
          const masked = applyMaskedTint(source, model, seed)
          material = masked.material
          found.maskTint.push(masked.uniform)
          found.sheen.push(masked.material)
        } else {
          material = source.clone()
          if (material.name === model.tint.fabric) {
            found.fabric.push(material)
            if (material instanceof MeshPhysicalMaterial) {
              material.sheen = model.tuning.sheen
              found.sheen.push(material)
            }
          }
          if (material.name === model.tint.cord) found.cord.push(material)
        }
        cache.set(source, material)
      }
      object.material = material
    })

    // Recentre: feet on y = 0, centred on x/z, then face the camera.
    const box = new Box3().setFromObject(clone)
    const centre = box.getCenter(new Vector3())
    clone.position.set(-centre.x, -box.min.y, -centre.z)
    const pivot = new Group()
    pivot.add(clone)
    pivot.rotation.y = model.tuning.yaw
    return { scene: pivot, tintable: found }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seed colour only on load; later changes lerp
  }, [gltf.scene, model])

  useLayoutEffect(() => {
    if (!onBounds) return
    const box = new Box3().setFromObject(scene)
    onBounds(box.getSize(new Vector3()))
  }, [scene, onBounds])

  const target = useMemo(() => new Color(fabricHex), [fabricHex])
  const cordTarget = useMemo(() => new Color(fabricHex).multiplyScalar(CORD_SHADE), [fabricHex])
  const sheenTarget = useMemo(() => new Color(fabricHex).multiplyScalar(SHEEN_SHADE), [fabricHex])

  // Seed slot colours on first render so the model never flashes the neutral texture.
  useLayoutEffect(() => {
    tintable.fabric.forEach((m) => m.color.copy(target))
    tintable.cord.forEach((m) => m.color.copy(cordTarget))
    tintable.sheen.forEach((m) => m.sheenColor.copy(sheenTarget))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seed once per loaded scene
  }, [tintable])

  useFrame((_, delta) => {
    const k = 1 - Math.exp(-delta * 6)
    tintable.fabric.forEach((m) => m.color.lerp(target, k))
    tintable.cord.forEach((m) => m.color.lerp(cordTarget, k))
    tintable.maskTint.forEach((u) => u.value.lerp(target, k))
    tintable.sheen.forEach((m) => m.sheenColor.lerp(sheenTarget, k))
    if (group.current) {
      const sx = group.current.scale.x
      group.current.scale.x = sx + (widthScale - sx) * k
    }
  })

  return (
    <group ref={group}>
      <primitive object={scene} />
    </group>
  )
}

useGLTF.preload(ACTIVE_SOFA_MODEL.url, false, false)
