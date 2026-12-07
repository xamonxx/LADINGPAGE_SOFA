/** Fabric identifiers without image imports, safe for server actions and schemas. */
export const FABRIC_IDS = [
  'terracotta',
  'oat-linen',
  'forest-moss',
  'stone-slate',
  'umber-earth',
] as const

export type FabricId = (typeof FABRIC_IDS)[number]

export function isFabricId(value: string): value is FabricId {
  return (FABRIC_IDS as readonly string[]).includes(value)
}

export const FABRIC_NAMES: Record<FabricId, string> = {
  terracotta: 'Terracotta Clay',
  'oat-linen': 'Oat Linen',
  'forest-moss': 'Forest Moss',
  'stone-slate': 'Stone Slate',
  'umber-earth': 'Umber Earth',
}
