'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DEFAULT_FABRIC,
  DEFAULT_SIZE,
  FABRIC_PARAM,
  fabrics,
  formatIdr,
  getFabric,
  getSize,
  isFabricId,
  isSizeId,
  priceFor,
  SIZE_PARAM,
  sofaSizes,
  type FabricId,
  type SizeId,
} from '@/content/catalog'
import { buildWhatsAppHref } from '@/shared/config/site'
import { track } from '@/shared/lib/analytics'
import { cn } from '@/shared/lib/cn'
import { useSelection } from '@/shared/lib/selection-store'
import { SofaViewer, useCoarsePointer, useSaveData, useWebGLSupport, type LightingPreset, type ViewPreset } from '@/shared/three'
import { ArrowUpRightIcon, Button, LampIcon, ResetIcon, RotateIcon, SunIcon } from '@/shared/ui'

const VIEWS: readonly { id: ViewPreset; label: string }[] = [
  { id: 'three-quarter', label: '¾' },
  { id: 'front', label: 'Depan' },
  { id: 'side', label: 'Samping' },
  { id: 'top', label: 'Atas' },
]

const BASE_WIDTH_CM = 220

function fitFor(roomCm: number, sofaCm: number) {
  const perSide = Math.round((roomCm - sofaCm) / 2)
  if (perSide < 35) return { perSide, status: 'Ruang ketat', tone: 'text-danger', advice: 'Sisa kiri-kanan di bawah 35 cm. Pertimbangkan ukuran lebih kecil agar sirkulasi lega.' }
  if (perSide <= 95) return { perSide, status: 'Proporsional', tone: 'text-olive-deep', advice: `Sisa ${perSide} cm per sisi, ideal untuk meja samping dan jalur gerak.` }
  return { perSide, status: 'Sangat lega', tone: 'text-ink', advice: `Sisa ${perSide} cm per sisi. Nyaman ditambah armchair, atau pilih Lounge 250 cm.` }
}

export function Studio() {
  const [fabricId, setFabricId] = useSelection<FabricId>(FABRIC_PARAM, DEFAULT_FABRIC, isFabricId)
  const [sizeId, setSizeId] = useSelection<SizeId>(SIZE_PARAM, DEFAULT_SIZE, isSizeId)
  const fabric = getFabric(fabricId)
  const size = getSize(sizeId)
  const price = priceFor(fabricId, sizeId)

  const webgl = useWebGLSupport()
  const saveData = useSaveData()
  const [chosenMode, setMode] = useState<'3d' | 'photo' | null>(null)
  const mode = chosenMode ?? (saveData ? 'photo' : '3d')
  const [view, setView] = useState<ViewPreset>('three-quarter')
  const [lighting, setLighting] = useState<LightingPreset>('studio')
  const [resetToken, setResetToken] = useState(0)
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)
  const [touchUnlocked, setTouchUnlocked] = useState(false)
  const coarse = useCoarsePointer()
  const [visible, setVisible] = useState(true)
  const [roomCm, setRoomCm] = useState(360)
  const [shadows, setShadows] = useState(true)
  const [lightAzimuth, setLightAzimuth] = useState(35)
  const [followPointer, setFollowPointer] = useState(false)
  const viewer = useRef<HTMLDivElement>(null)

  const can3d = webgl === true && !failed
  const show3d = can3d && mode === '3d'
  const fit = fitFor(roomCm, size.widthCm)

  useEffect(() => {
    const el = viewer.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const onReady = useCallback(() => setReady(true), [])
  const onError = useCallback(() => setFailed(true), [])

  // Studio render of the curved walnut model. Contained (never cropped) inside a frame
  // that follows the render's own 35:12 ratio; on phones the frame is taller and the
  // letterbox uses the render's backdrop colour so it reads as one image.
  const photo = (
    <Image
      key={fabric.id}
      src={fabric.render}
      alt={`Render studio sofa lengkung berangka walnut dengan kain ${fabric.name}`}
      fill
      sizes="(max-width: 1024px) 100vw, 62vw"
      quality={85}
      placeholder="blur"
      className="object-contain object-bottom sm:object-center"
    />
  )

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Viewer */}
      <div className="lg:col-span-8">
        <div className="lg:sticky lg:top-24">
          <div className="relative">
            <div
              ref={viewer}
              className={cn(
                'relative overflow-hidden rounded-[var(--radius-panel)] shadow-card transition-[background-color] duration-500',
                show3d
                  ? 'aspect-[4/3] max-h-[58svh] bg-[radial-gradient(80%_70%_at_50%_45%,var(--color-ivory-soft),var(--color-ivory-deep))] sm:aspect-[16/11] sm:max-h-none'
                  : 'aspect-[35/20] sm:aspect-[35/12]',
              )}
              style={show3d ? undefined : { backgroundColor: fabric.renderBg }}
            >
              {show3d ? (
                <>
                  <SofaViewer
                    mode="studio"
                    fabricHex={fabric.tintHex}
                    widthScale={size.widthCm / BASE_WIDTH_CM}
                    view={view}
                    lighting={lighting}
                    resetToken={resetToken}
                    shadows={shadows}
                    lightAzimuth={lightAzimuth}
                    followPointer={followPointer}
                    paused={!visible}
                    onReady={onReady}
                    onError={onError}
                    fallback={photo}
                    className={cn('!absolute inset-0', coarse && !touchUnlocked && 'pointer-events-none')}
                  />
                  {!ready ? (
                    <p className="absolute inset-0 flex items-center justify-center text-sm text-muted" role="status">
                      Memuat model 3D…
                    </p>
                  ) : null}
                  {coarse && !touchUnlocked && ready ? (
                    <button
                      type="button"
                      onClick={() => setTouchUnlocked(true)}
                      className="absolute inset-x-0 bottom-4 mx-auto inline-flex min-h-11 w-max cursor-pointer items-center gap-2 rounded-full bg-ink/85 px-4 py-2.5 text-sm text-white backdrop-blur sm:bottom-20"
                    >
                      <RotateIcon size={16} /> Ketuk untuk memutar
                    </button>
                  ) : null}
                </>
              ) : (
                photo
              )}

              {/* Top-left: product + honesty label */}
              <div
                data-studio-meta
                className="pointer-events-none absolute top-3 left-3 flex max-w-[calc(100%-8.75rem)] flex-col gap-1 sm:top-4 sm:left-4 sm:max-w-[calc(100%-9.5rem)]"
              >
                <span className="max-w-full truncate rounded-full bg-ivory-soft/90 px-3 py-1 text-xs font-medium tabular-nums backdrop-blur">
                  {fabric.code} · {size.label} · {size.widthCm} cm
                </span>
                {show3d ? (
                  <span className="hidden w-max rounded-full bg-ivory-soft/70 px-3 py-1 text-[0.6875rem] text-muted backdrop-blur sm:inline-block">
                    Pratinjau 3D generik, warna final dikonfirmasi saat konsultasi
                  </span>
                ) : null}
              </div>

              {/* Top-right: 3D / photo switch */}
              {can3d ? (
                <div
                  role="group"
                  aria-label="Mode tampilan"
                  data-studio-mode
                  className="absolute top-3 right-3 flex rounded-full bg-ink p-1 text-xs font-medium sm:top-4 sm:right-4"
                >
                  {(['3d', 'photo'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={mode === m}
                      onClick={() => setMode(m)}
                      className={cn(
                        'min-h-11 cursor-pointer rounded-full px-3.5 transition-colors sm:min-h-9',
                        mode === m ? 'bg-ivory text-ink' : 'text-white/70 hover:text-white',
                      )}
                    >
                      {m === '3d' ? '3D' : 'Foto'}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Camera & lighting toolbar: below viewer on mobile, overlaid at bottom on sm+ */}
            {show3d ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 sm:pointer-events-none sm:absolute sm:inset-x-3 sm:bottom-3 sm:mt-0">
                <div role="group" aria-label="Sudut kamera" className="flex rounded-full bg-ivory-soft/90 p-1 backdrop-blur sm:pointer-events-auto">
                  {VIEWS.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      aria-pressed={view === v.id}
                      onClick={() => {
                        setView(v.id)
                        setResetToken((t) => t + 1)
                      }}
                      className={cn(
                        'min-h-11 min-w-11 cursor-pointer rounded-full px-3 text-xs font-medium transition-colors sm:min-h-9 sm:min-w-9',
                        view === v.id ? 'bg-ink text-white' : 'hover:bg-ink/10',
                      )}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 sm:pointer-events-auto">
                  <button
                    type="button"
                    aria-pressed={lighting === 'warm'}
                    aria-label={lighting === 'warm' ? 'Cahaya hangat aktif, ganti ke cahaya studio' : 'Ganti ke cahaya hangat'}
                    onClick={() => setLighting((l) => (l === 'warm' ? 'studio' : 'warm'))}
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-ivory-soft/90 backdrop-blur hover:bg-white"
                  >
                    {lighting === 'warm' ? <LampIcon size={17} /> : <SunIcon size={17} />}
                  </button>
                  <button
                    type="button"
                    aria-label="Kembalikan sudut kamera"
                    onClick={() => setResetToken((t) => t + 1)}
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-ivory-soft/90 backdrop-blur hover:bg-white"
                  >
                    <ResetIcon size={17} />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
          {show3d ? (
            <div className="mt-3 space-y-1 sm:mt-5">
              <p className="text-xs text-muted sm:hidden">Pratinjau 3D generik, warna final dikonfirmasi saat konsultasi.</p>
              <p className="text-xs text-muted">Seret untuk memutar · scroll atau cubit untuk zoom · pilih sudut di bawah viewer.</p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Configuration panel */}
      <div className="space-y-10 lg:col-span-4">
        <fieldset>
          <legend className="type-label">Kain</legend>
          <div className="mt-3 grid grid-cols-5 gap-3 p-1">
            {fabrics.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === fabricId}
                aria-label={item.name}
                onClick={() => {
                  setFabricId(item.id)
                  track('fabric_change', { fabricId: item.id, origin: 'studio' })
                }}
                className={cn(
                  'aspect-square cursor-pointer rounded-2xl shadow-swatch ring-offset-[3px] ring-offset-ivory transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-swatch-hover',
                  item.swatchClass,
                  item.id === fabricId && 'ring-2 ring-ink',
                )}
              />
            ))}
          </div>
          <p className="mt-3 text-sm">
            <span className="font-semibold">{fabric.name}</span>
            <span className="text-muted"> · {fabric.weave}, {fabric.weight}</span>
          </p>
        </fieldset>

        <fieldset>
          <legend className="type-label">Ukuran</legend>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {sofaSizes.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === sizeId}
                onClick={() => {
                  setSizeId(item.id)
                  track('dimension_toggle', { size: item.id })
                }}
                className={cn(
                  'flex min-h-16 cursor-pointer flex-col items-start justify-center rounded-2xl border px-3 text-left transition-colors',
                  item.id === sizeId ? 'border-ink bg-ink text-white' : 'border-line-strong hover:border-ink',
                )}
              >
                <span className="text-sm font-semibold">{item.label}</span>
                <span className={cn('text-xs tabular-nums', item.id === sizeId ? 'text-white/65' : 'text-muted')}>{item.widthCm} cm</span>
              </button>
            ))}
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {[
              ['Lebar × dalam', `${size.widthCm} × ${size.depthCm} cm`],
              ['Tinggi total', `${size.heightCm} cm`],
              ['Tinggi dudukan', `${size.seatHeightCm} cm`],
              ['Pintu minimal', `${size.minDoorCm} cm (kaki dilepas)`],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="font-medium tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </fieldset>

        {show3d ? (
          <fieldset>
            <legend className="type-label">Cahaya & bayangan</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={shadows}
                onClick={() => setShadows((value) => !value)}
                className={cn(
                  'min-h-11 cursor-pointer rounded-full border px-4 text-sm transition-colors',
                  shadows ? 'border-ink bg-ink text-white' : 'border-line-strong hover:border-ink',
                )}
              >
                Bayangan {shadows ? 'aktif' : 'mati'}
              </button>
              <button
                type="button"
                aria-pressed={followPointer}
                disabled={!shadows}
                onClick={() => setFollowPointer((value) => !value)}
                className={cn(
                  'min-h-11 cursor-pointer rounded-full border px-4 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-45',
                  followPointer ? 'border-ink bg-ink text-white' : 'border-line-strong hover:border-ink',
                )}
              >
                Mode interaktif
              </button>
            </div>
            <label htmlFor="light-azimuth" className="mt-4 flex items-center justify-between text-sm">
              <span className="text-muted">Arah cahaya</span>
              <span className="tabular-nums">{lightAzimuth}°</span>
            </label>
            <input
              id="light-azimuth"
              type="range"
              min={-180}
              max={180}
              step={5}
              value={lightAzimuth}
              disabled={!shadows || followPointer}
              onChange={(event) => setLightAzimuth(Number(event.target.value))}
              aria-valuetext={`${lightAzimuth} derajat`}
              className="mt-2 w-full cursor-pointer accent-ink disabled:cursor-not-allowed disabled:opacity-45"
            />
            <p className="mt-2 text-xs text-muted">
              {followPointer
                ? 'Gerakkan kursor di atas viewer: cahaya dan bayangan mengikuti.'
                : 'Geser untuk melihat bayangan sofa jatuh dari arah lain.'}
            </p>
          </fieldset>
        ) : null}

        <div>
          <label htmlFor="room-width" className="type-label flex items-center justify-between">
            <span>Lebar dinding ruang Anda</span>
            <span className="tabular-nums">{(roomCm / 100).toFixed(1)} m</span>
          </label>
          <input
            id="room-width"
            type="range"
            min={240}
            max={540}
            step={10}
            value={roomCm}
            onChange={(event) => setRoomCm(Number(event.target.value))}
            aria-valuetext={`${roomCm} sentimeter`}
            className="mt-3 w-full cursor-pointer accent-ink"
          />
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-ivory-deep">
            <div
              className="mx-auto h-full rounded-full bg-ink transition-[width] duration-500"
              style={{ width: `${Math.min(100, (size.widthCm / roomCm) * 100)}%` }}
            />
          </div>
          <p className={cn('mt-3 text-sm font-semibold', fit.tone)} aria-live="polite">
            {fit.status}
          </p>
          <p className="mt-1 text-sm text-muted">{fit.advice}</p>
        </div>

        <div className="rounded-[var(--radius-card)] bg-ink p-6 text-white shadow-card">
          <p className="type-label text-white/55">Harga {size.label} · {fabric.name}</p>
          <p className="mt-2 font-display text-4xl font-extrabold tracking-[-0.05em] tabular-nums">{formatIdr(price)}</p>
          <p className="mt-1 text-sm text-white/60">atau sekitar {formatIdr(Math.round(price / 12))}/bulan, cicilan 12 bulan</p>
          <div className="mt-6 flex flex-col gap-3">
            <Button href={`/konsultasi?${FABRIC_PARAM}=${fabricId}`} variant="light" arrow className="justify-between">
              Konsultasi gratis
            </Button>
            <a
              href={buildWhatsAppHref(
                `Halo SOVA, saya tertarik ${size.label} (${size.widthCm} cm) kain ${fabric.name}. Bisa dibantu cek ukuran ruang saya?`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('whatsapp_click', { origin: 'studio' })}
              className="inline-flex min-h-11 items-center gap-2 text-sm text-white/80 hover:text-white"
            >
              Tanya ukuran custom lewat WhatsApp <ArrowUpRightIcon size={15} />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
