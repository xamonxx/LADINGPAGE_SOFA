/**
 * 3D asset + scene configuration shared by the hero showcase and the studio viewer.
 *
 * Switching models: set NEXT_PUBLIC_SOFA_MODEL=lowline (or velvet) in .env.local and
 * rebuild. The previous design is also snapshotted in backups/design-v1-lowline.
 */

export type ViewPreset = 'three-quarter' | 'front' | 'side' | 'top'
export type LightingPreset = 'studio' | 'warm'

/** How the fabric colour is applied to a model. */
export type TintStrategy =
  /** Separate named fabric materials; tint with material.color (Lowline). */
  | { kind: 'slots'; fabric: string; cord?: string }
  /** One baked atlas; inverted fabric mask stored in base-colour alpha (Velvet). */
  | { kind: 'mask'; woodRoughness: number }

export type SceneTuning = {
  /** Multiplies the preset exposure. */
  exposure: number
  keyIntensity: number
  /** Back light that separates the silhouette from the ivory background. */
  rimIntensity: number
  envIntensity: number
  shadowOpacity: number
  shadowBlur: number
  /** Velvet sheen on fabric (0 disables). */
  sheen: number
  /** Correction so the model's front faces +Z (camera side). */
  yaw: number
  /** Resting hero angle (negative = three-quarter view from the right). */
  heroAngle: number
  /** Hero idle sway amplitude (radians). */
  sway: number
  /** Procedural fibre normal map tiling across the fabric atlas (mask models). */
  fabricDetailRepeat: number
  fabricDetailStrength: number
  /** Clearcoat on exposed wood (mask models). */
  woodClearcoat: number
  /** Real-time shadow from the key light (self-shadowing + floor). */
  shadowMapOpacity: number
}

export type SofaModelConfig = {
  id: SofaModelId
  url: string
  tint: TintStrategy
  tuning: SceneTuning
  /** Footer/studio credit line. */
  credit: string
}

export const SOFA_MODELS = {
  lowline: {
    id: 'lowline',
    url: '/models/sofa-lowline.glb',
    tint: {
      kind: 'slots',
      fabric: 'Textile | original woven or leather PBR',
      cord: 'Upholstery | matching tailored cord',
    },
    tuning: {
      exposure: 1,
      keyIntensity: 1.6,
      rimIntensity: 0,
      envIntensity: 1,
      shadowOpacity: 0.5,
      shadowBlur: 2.6,
      sheen: 0.45,
      yaw: 0,
      heroAngle: -0.42,
      sway: 0.42,
      fabricDetailRepeat: 0,
      fabricDetailStrength: 0,
      woodClearcoat: 0,
      shadowMapOpacity: 0.28,
    },
    credit: 'Pratinjau 3D memakai model CC0 dari Innerscene; warna akhir dikonfirmasi saat konsultasi.',
  },
  velvet: {
    id: 'velvet',
    url: '/models/sofa-velvet-walnut.glb',
    tint: { kind: 'mask', woodRoughness: 0.42 },
    tuning: {
      exposure: 0.98,
      keyIntensity: 2,
      rimIntensity: 2.2,
      envIntensity: 0.95,
      shadowOpacity: 0.64,
      shadowBlur: 2,
      sheen: 0.5,
      yaw: 0,
      heroAngle: -0.16,
      sway: 0.3,
      fabricDetailRepeat: 34,
      fabricDetailStrength: 0.55,
      woodClearcoat: 0.6,
      shadowMapOpacity: 0.32,
    },
    credit: 'Pratinjau 3D memakai model ilustrasi beludru-walnut; bentuk dan warna akhir dikonfirmasi saat konsultasi.',
  },
} as const satisfies Record<string, SofaModelConfig>

export type SofaModelId = 'lowline' | 'velvet'

function resolveActiveModel(): SofaModelConfig {
  const requested = process.env.NEXT_PUBLIC_SOFA_MODEL
  if (requested === 'lowline' || requested === 'velvet') return SOFA_MODELS[requested]
  return SOFA_MODELS.velvet
}

export const ACTIVE_SOFA_MODEL: SofaModelConfig = resolveActiveModel()

/** Camera direction per preset (normalized at runtime), relative to the sofa centre. */
export const VIEW_DIRECTIONS: Record<ViewPreset, readonly [number, number, number]> = {
  'three-quarter': [0.62, 0.36, 1],
  front: [0, 0.22, 1],
  side: [1, 0.24, 0.12],
  top: [0.2, 1.4, 0.7],
}

export const LIGHTING: Record<
  LightingPreset,
  { key: string; fill: string; rim: string; ambient: number; env: number; exposure: number }
> = {
  studio: { key: '#ffffff', fill: '#e9edf2', rim: '#fff4e6', ambient: 0.35, env: 1, exposure: 1 },
  warm: { key: '#ffd9ad', fill: '#ffe7cc', rim: '#ffcf99', ambient: 0.3, env: 0.85, exposure: 1.05 },
}

export const SHADOW_COLOR = '#1a1611'
