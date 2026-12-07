/**
 * Customer testimonials. Intentionally empty: only add quotes the client can verify
 * (real customer, written consent, linked project). The section hides itself while empty.
 */
export type Testimonial = {
  id: string
  quote: string
  name: string
  context: string
  projectId?: string
}

export const testimonials: readonly Testimonial[] = []
