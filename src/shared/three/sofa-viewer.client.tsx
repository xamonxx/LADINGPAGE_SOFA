'use client'

import dynamic from 'next/dynamic'
import { Component, type ReactNode } from 'react'
import type { SofaSceneProps } from './sofa-scene.client'

/**
 * Lazy WebGL entry point. three.js / R3F / drei live in a separate chunk that is only
 * fetched when a viewer mounts (Next 16: `ssr: false` must be called from a client module).
 */
const LazyScene = dynamic<SofaSceneProps>(() => import('./sofa-scene.client'), {
  ssr: false,
  loading: () => null,
})

type BoundaryProps = { fallback: ReactNode; onError?: () => void; children: ReactNode }

class ViewerBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.warn('[3d] viewer failed, showing photo fallback', error instanceof Error ? error.message : error)
    this.props.onError?.()
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export type SofaViewerProps = SofaSceneProps & {
  /** Rendered if WebGL or the model fails (e.g. the product photo). */
  fallback: ReactNode
  onError?: () => void
}

export function SofaViewer({ fallback, onError, ...props }: SofaViewerProps) {
  return (
    <ViewerBoundary fallback={fallback} onError={onError}>
      <LazyScene {...props} />
    </ViewerBoundary>
  )
}
