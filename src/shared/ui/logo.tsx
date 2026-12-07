import { cn } from '@/shared/lib/cn'

/**
 * SOVA monogram: "SO" letterforms resting on a sofa-like wave, clay accent underneath.
 * Source: assets-src/brand/gemini-svg.svg (cropped to the mark, background removed).
 * Ink parts use currentColor so the mark flips to white on dark surfaces.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="50 128 414 258"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <path
        className="fill-current"
        d="M190 202C184 182 166 172 146 172C128 172 118 180 118 192C118 205 132 212 162 219C208 230 234 244 238 267C218 271 202 277 190 284C188 266 174 258 140 250C94 239 76 220 76 194C76 156 108 136 154 136C200 136 230 156 236 191Z"
      />
      <path
        className="fill-current"
        d="M255 262C250 185 290 136 348 136C408 136 444 176 444 226C444 246 424 252 412 268C400 284 398 312 384 328C368 344 340 342 306 330C274 318 242 320 206 340C172 358 134 362 108 338C92 322 88 292 78 276C72 266 65 262 60 260C70 246 94 246 104 266C116 290 128 308 156 308C186 308 218 276 264 274C304 272 330 296 356 296C378 296 394 272 394 234C394 196 376 176 348 176C320 176 302 198 302 234C302 248 304 260 308 269C290 264 272 262 255 262Z"
      />
      <path
        className="fill-current"
        d="M58 270C68 274 76 286 82 308C90 338 108 358 136 364C152 367 166 365 178 361C158 374 130 378 104 368C74 356 56 326 58 270Z"
      />
      <path
        className="fill-clay"
        d="M194 362C224 334 260 326 298 338C332 349 360 356 384 342C402 332 408 308 414 286C420 264 440 256 454 234C458 280 456 324 434 350C412 374 376 380 338 368C302 356 276 344 246 346C226 348 210 354 194 362Z"
      />
    </svg>
  )
}

/** Mark + lowercase wordmark. */
export function Logo({ tone = 'dark', className }: { tone?: 'dark' | 'light'; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', tone === 'dark' ? 'text-ink' : 'text-white', className)}>
      <LogoMark className="h-7 w-auto" />
      <span className="font-display text-[1.35rem] leading-none font-extrabold tracking-[-0.06em]">sova</span>
    </span>
  )
}
