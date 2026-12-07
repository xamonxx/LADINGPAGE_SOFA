import { getAnatomyLayers } from '@/content/anatomy'
import { AnatomyExplorer } from './anatomy-explorer.client'

export function AnatomySection() {
  return (
    <section aria-label="Empat lapisan konstruksi" className="bg-ivory pb-24 sm:pb-32">
      <div className="shell">
        <AnatomyExplorer layers={getAnatomyLayers()} />
      </div>
    </section>
  )
}
