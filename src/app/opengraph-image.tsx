import { ImageResponse } from 'next/og'

export const alt = 'SOVA Series 01 — sofa berangka kayu solid'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const IVORY = '#e9e3da'
const INK = '#111111'
const TERRACOTTA = '#a83227'

/** Brand mark (assets-src/brand/gemini-svg.svg without its tile background). */
const MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="50 128 414 258" width="414" height="258" fill="none"> <path d="M190 202 C184 182 166 172 146 172 C128 172 118 180 118 192 C118 205 132 212 162 219 C208 230 234 244 238 267 C218 271 202 277 190 284 C188 266 174 258 140 250 C94 239 76 220 76 194 C76 156 108 136 154 136 C200 136 230 156 236 191 Z" fill="#141414" /> <path d="M255 262 C250 185 290 136 348 136 C408 136 444 176 444 226 C444 246 424 252 412 268 C400 284 398 312 384 328 C368 344 340 342 306 330 C274 318 242 320 206 340 C172 358 134 362 108 338 C92 322 88 292 78 276 C72 266 65 262 60 260 C70 246 94 246 104 266 C116 290 128 308 156 308 C186 308 218 276 264 274 C304 272 330 296 356 296 C378 296 394 272 394 234 C394 196 376 176 348 176 C320 176 302 198 302 234 C302 248 304 260 308 269 C290 264 272 262 255 262 Z" fill="#141414" /> <path d="M58 270 C68 274 76 286 82 308 C90 338 108 358 136 364 C152 367 166 365 178 361 C158 374 130 378 104 368 C74 356 56 326 58 270 Z" fill="#141414" /> <path d="M194 362 C224 334 260 326 298 338 C332 349 360 356 384 342 C402 332 408 308 414 286 C420 264 440 256 454 234 C458 280 456 324 434 350 C412 374 376 380 338 368 C302 356 276 344 246 346 C226 348 210 354 194 362 Z" fill="#A95B38" /> </svg>`
const MARK_SRC = `data:image/svg+xml;utf8,${encodeURIComponent(MARK_SVG)}`

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: IVORY,
          color: INK,
          padding: '56px 64px',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 14, fontWeight: 700, fontSize: 30 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img */}
            <img src={MARK_SRC} width={83} height={52} alt="" />
            sova
          </span>
          <span style={{ color: TERRACOTTA }}>Series 01</span>
        </div>
        <div style={{ display: 'flex', fontSize: 300, fontWeight: 800, letterSpacing: '-0.07em', lineHeight: 0.8 }}>
          sova
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28 }}>
          <span>Bentuk Keindahan, Hadirkan Kenyamanan</span>
          <span style={{ opacity: 0.6 }}>Rangka kayu solid · Kain water-repellent</span>
        </div>
      </div>
    ),
    { ...size },
  )
}
