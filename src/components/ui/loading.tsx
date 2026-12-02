/** Diadaptasi dari Cyclopedia-New/app/components/ui/Loading.tsx. */
import { useEffect, useState, type CSSProperties } from 'react'
import { fontStyle } from '../../lib/font'

export function Spinner({ className = 'h-5 w-5', color = 'text-loading' }: { className?: string; color?: string }) {
  return (
    <svg className={`animate-spin ${color} ${className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  )
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[var(--color-muted)] ${className}`} />
}

export interface ProgressBarProps {
  progress: number
  className?: string
  color?: 'primary' | 'danger' | 'warning' | 'success' | string
}

export function ProgressBar({ progress, className = '', color }: ProgressBarProps) {
  const colorClass = color === 'danger'
    ? 'bg-[color:var(--color-danger)]'
    : color === 'warning'
    ? 'bg-[color:var(--color-warning)]'
    : color === 'success'
    ? 'bg-[color:var(--color-success)]'
    : color === 'primary'
    ? 'bg-[color:var(--color-primary)]'
    : 'bg-loading'

  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-muted)] ${className}`}>
      <div
        className={`h-1.5 rounded-full ${color ? colorClass : 'bg-loading'} transition-all duration-300 ease-out`}
        style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
      />
    </div>
  )
}

/**
 * Efek komet reusable -- dipakai di ProgressBarWithValue (Line bar) dan SpinnerWithValue
 * (Circle). Positioning pakai top:50%/left:50% + margin negatif (BUKAN transform:translate)
 * -- request eksplisit "pake margin-top aja". Bola (kepala komet, posisi progress) TETAP
 * fill biru solid seperti semula -- border-putih/fill-putih itu punya .comet-particle
 * (serpihan), BUKAN bola (dikoreksi 2026-07-28, sempat salah taruh style itu di bola).
 * Partikel di-render SETELAH bola dalam DOM + z-index (lihat .comet-particle di
 * ui-kit.css) supaya SELALU tampak di depan bola, tidak pernah ketutup.
 */
function CometTrail({
  ballSize = 14,
  trailLength = 28,
  angleDeg = 0,
  showBallBorder = true,
  hideBall = false,
}: {
  ballSize?: number
  trailLength?: number
  angleDeg?: number
  /** Border putih di bola -- default true (Line bar). Circle minta dihilangkan (2026-07-28). */
  showBallBorder?: boolean
  /** Sembunyikan bola bawaan -- dipakai saat konsumen render bola sendiri terpisah (mis.
   * ProgressBarWithValue butuh bola hoverable+angka di dalamnya, ekor/partikel tetap dari
   * CometTrail supaya tidak terganggu animasi hover). Default false (bola tetap tampil). */
  hideBall?: boolean
}) {
  // trailLength dulu FIXED 28px (h-7 w-7) di semua konteks -- di SpinnerWithValue (circle),
  // ekor sepanjang itu menjorok keluar dari lengkungan ring, kelihatan "kepotong"/nongol di
  // luar stroke (dilaporkan 2026-07-28). Line bar (lurus, banyak ruang datar) tetap pakai
  // ekor panjang; circle butuh ekor lebih pendek.
  // angleDeg -- dikembalikan (sempat dihapus total, ternyata Circle BUTUH ini supaya ekor
  // ikut kurva melingkar, dilaporkan 2026-07-28: "arahnya tidak mengikuti circle yang
  // melingkar"). Line bar pakai default 0 (ekor ke kiri, tidak perlu rotate).
  return (
    <div
      className="pointer-events-none absolute left-1/2"
      style={{
        width: trailLength,
        height: trailLength,
        marginLeft: -trailLength / 2,
        top: '50%',
        marginTop: -trailLength / 2,
        transform: angleDeg ? `rotate(${angleDeg}deg)` : undefined,
      }}
    >
      {/* Tail dibalikin ke ukuran/opacity semula (width ballSize*1.5, height ballSize*0.95,
          opacity-70) -- request 2026-07-28 sebelumnya untuk kecilkan tail dibatalkan,
          sekarang yang dikecilkan cuma ballSize bola-nya sendiri (lihat pemanggilan
          CometTrail di Line bar/Circle). */}
      <div
        className="absolute right-1/2 rounded-full opacity-70"
        style={{
          width: ballSize * 1.5,
          height: ballSize * 0.95,
          top: '50%',
          marginTop: -(ballSize * 0.95) / 2,
          background: 'linear-gradient(to left, var(--color-loading), transparent)',
        }}
      />
      {/* Bola -- kepala komet, fill biru solid, TIDAK ikut animasi/z-index khusus (default
          di belakang partikel, sesuai urutan DOM). Circle: border dihilangkan total
          (showBallBorder=false) -- request eksplisit 2026-07-28 "untuk circle border di
          hilangkan aja". Line bar tetap border-1 putih (default showBallBorder=true).
          hideBall -- skip render sepenuhnya kalau konsumen pakai bola custom sendiri. */}
      {!hideBall && (
        <div
          className={`absolute left-1/2 rounded-full bg-loading shadow-sm ${showBallBorder ? 'border border-white' : ''}`}
          style={{ width: ballSize, height: ballSize, top: '50%', marginLeft: -ballSize / 2, marginTop: -ballSize / 2 }}
        />
      )}
      {/* Partikel -- DI BAWAH JSX-nya bola supaya di DOM order lebih belakang (default
          stacking context render di atas), PLUS z-index eksplisit di .comet-particle
          (ui-kit.css) sebagai jaminan ganda supaya selalu di depan bola. */}
      {/* Ukuran partikel diperbesar (dari 2-3px jadi 4-5px) -- request eksplisit 2026-07-28
          "besarin aja sparkle2 meteorid nya". */}
      <span className="comet-particle h-[5px] w-[5px]" style={{ top: 'calc(50% - 3px)', right: '50%', animationDelay: '0s', ['--comet-y' as string]: '-2px' } as CSSProperties} />
      <span className="comet-particle h-[4px] w-[4px]" style={{ top: 'calc(50% + 2px)', right: '50%', animationDelay: '0.2s', ['--comet-y' as string]: '2px' } as CSSProperties} />
      <span className="comet-particle h-[3.5px] w-[3.5px]" style={{ top: 'calc(50% - 1px)', right: '50%', animationDelay: '0.45s', ['--comet-y' as string]: '-3px' } as CSSProperties} />
      <span className="comet-particle h-[4px] w-[4px]" style={{ top: 'calc(50% + 1px)', right: '50%', animationDelay: '0.65s', ['--comet-y' as string]: '3px' } as CSSProperties} />
    </div>
  )
}

/**
 * Progress ring -- keliling lingkarannya terisi sesuai persentase progress (pola donut
 * chart), dengan angka % di tengah. stroke-dasharray/dashoffset dihitung dari circumference
 * lingkaran (2*PI*r) -- satu-satunya cara native SVG untuk progress ring tanpa canvas/
 * library tambahan.
 *
 * 4 mode animation (2026-07-28):
 * - 'default': ring diam total, dot kecil statis di ujung progress (penanda posisi, tanpa
 *   animasi apapun).
 * - 'pulse': dot di ujung ber-animate-ping (ripple menyebar-memudar, Tailwind built-in).
 * - 'comet': efek komet (ekor+partikel menyebar, implementasi sebelumnya) -- default lama,
 *   sekarang jadi salah satu dari beberapa pilihan.
 * - 'spinning': SELURUH svg (bukan cuma arc progress) rotate continuous (animate-spin) --
 *   ring donut penuh (track+isi) tetap kelihatan bentuknya, beda dari Spinner biasa yang
 *   cuma arc pendek berputar.
 */
export interface SpinnerWithValueProps {
  /** 0-100. */
  progress: number
  size?: number
  strokeWidth?: number
  className?: string
  animation?: 'default' | 'pulse' | 'comet' | 'spinning'
}

export function SpinnerWithValue({ progress, size = 56, strokeWidth = 5, className = '', animation = 'comet' }: SpinnerWithValueProps) {
  const clamped = Math.min(100, Math.max(0, progress))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - clamped / 100)

  // Posisi dot di ujung stroke progress -- sudut dihitung dari jam 12 (bukan jam 3), karena
  // svg di-rotate -90deg supaya progress mulai dari atas (pola umum progress ring). 0% =
  // titik di jam 12 (tidak terlihat, dashoffset penuh), 100% = kembali ke jam 12 dari arah
  // berlawanan. Dipakai oleh mode default/pulse/comet -- TIDAK dipakai mode spinning (dot
  // tidak relevan saat seluruh ring berputar).
  const angleRad = (clamped / 100) * 2 * Math.PI - Math.PI / 2
  const dotX = size / 2 + radius * Math.cos(angleRad)
  const dotY = size / 2 + radius * Math.sin(angleRad)
  // Arah ekor komet = tangensial (tegak lurus radius, mengarah ke titik yang BARU DILEWATI
  // di sepanjang kurva, bukan menusuk lurus keluar/dalam) -- cuma dipakai mode 'comet'.
  const cometAngleDeg = (angleRad * 180) / Math.PI + 90

  const showDot = clamped > 0 && clamped < 100 && animation !== 'spinning'

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className={`-rotate-90 ${animation === 'spinning' ? 'animate-spin' : ''}`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={strokeWidth} className="text-[color:var(--color-muted)]" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="text-loading transition-[stroke-dashoffset] duration-300 ease-out"
        />
      </svg>
      {showDot && animation === 'comet' && (
        <div className="absolute h-0 w-0 transition-[left,top] duration-300 ease-out" style={{ left: dotX, top: dotY }}>
          <CometTrail ballSize={7} trailLength={16} angleDeg={cometAngleDeg} showBallBorder={false} />
        </div>
      )}
      {showDot && (animation === 'default' || animation === 'pulse') && (
        <div
          className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-loading transition-[left,top] duration-300 ease-out"
          style={{ left: dotX, top: dotY }}
        >
          {animation === 'pulse' && <span className="absolute inset-0 animate-ping rounded-full bg-loading opacity-75" />}
        </div>
      )}
      {/* Angka % disembunyikan saat spinning -- ring-nya sendiri berputar terus, angka
          statis di tengah yang diam kontras aneh dengan ring yang muter (dan progress
          "seberapa jauh" jadi kurang relevan saat mode ini dipakai buat "lagi proses"
          generik, bukan progress presisi). */}
      {animation !== 'spinning' && (
        <span className="absolute text-[color:var(--color-background-foreground)]" style={{...fontStyle('small-text'), fontWeight: 600}}>{Math.round(clamped)}%</span>
      )}
    </div>
  )
}

/**
 * Skeleton dengan teks "Loading" + titik animasi (1->3 berulang) di tengah -- progress
 * opsional, kalau diisi tampil "Loading N%". animation="default": BG diam, cuma titik
 * "..." yang animasi. animation="pulse": BG animate-pulse DITAMBAH titik animasi (teks
 * lain -- "Loading" dan angka % -- TIDAK ikut fade pulse, cuma BG-nya) -- request
 * eksplisit 2026-07-28: "yang di animasikan cmn BG nya aja textnya jangan dianimasikan
 * secara pulsa, tapi dianimasikan titik '...' itu akan bergerak dari titik satu ke titik
 * tiga berulang". Titik dihitung via useState+setInterval (bukan CSS keyframe) karena
 * butuh 4 STATE DISKRIT (0/1/2/3 titik), bukan interpolasi kontinyu yang jadi ranah CSS.
 */
export interface SkeletonWithValueProps {
  /** 0-100, opsional -- kalau diisi tampil "Loading N%", kalau tidak cuma "Loading". */
  progress?: number
  label?: string
  className?: string
  animation?: 'default' | 'pulse'
}

export function SkeletonWithValue({ progress, label = 'Loading', className = 'h-8 w-40', animation = 'default' }: SkeletonWithValueProps) {
  const [dotCount, setDotCount] = useState(1)

  useEffect(() => {
    const interval = setInterval(() => {
      setDotCount((prev) => (prev >= 3 ? 1 : prev + 1))
    }, 400)
    return () => clearInterval(interval)
  }, [])

  const suffix = progress === undefined ? '' : ` ${Math.round(Math.min(100, Math.max(0, progress)))}%`

  return (
    <div className={`relative flex items-center justify-center overflow-hidden rounded-md bg-[var(--color-skeleton)] ${animation === 'pulse' ? 'animate-pulse' : ''} ${className}`}>
      <span className="text-[color:var(--color-skeleton-foreground)]" style={fontStyle('caption')}>
        {label}
        {/* Lebar titik di-reserve pakai inline-block w-3 -- tanpa ini teks di sebelahnya
            (suffix %) ikut geser kiri-kanan setiap dotCount berubah, karena "..." vs "." vs
            ".." punya lebar beda. */}
        <span className="inline-block w-3 text-left">{'.'.repeat(dotCount)}</span>
        {suffix}
      </span>
    </div>
  )
}

/**
 * Progress bar dengan handle bulat di ujung progress, angka % tampil di atas handle.
 * Beda dari ProgressBar biasa (bar polos tanpa indikator posisi) -- dipakai saat user perlu
 * lihat titik progress persis + nilainya, mirip slider yang "jalan sendiri" (bukan
 * draggable, murni display).
 */
/**
 * 4 mode animation (2026-07-28), sama seperti SpinnerWithValue:
 * - 'default': dot statis di ujung progress, tanpa hover-zoom.
 * - 'pulse': dot dengan animate-ping (ripple).
 * - 'comet': efek komet lengkap (ekor+partikel+bola hoverable membesar dengan angka di
 *   dalamnya) -- default lama, sekarang salah satu pilihan.
 * - 'spinning': track bar dapat border marching-ants (dashed bergerak), TIDAK ada dot/bola
 *   sama sekali -- progress tetap keliatan dari lebar fill, tapi indikator "sedang proses"
 *   dari border yang jalan, bukan dari titik di ujung.
 */
export interface ProgressBarWithValueProps {
  /** 0-100. */
  progress: number
  className?: string
  animation?: 'default' | 'pulse' | 'comet' | 'spinning'
}

const COMET_BALL_SIZE = 10
// Bola membesar 2.2x saat hover -- cukup besar supaya angka % di dalamnya kebaca (text-[9px]
// muat di ballSize*2.2 = 22px), tidak berlebihan sampai nutup progress bar lain di sekitarnya.
const COMET_BALL_HOVER_SCALE = 2.2

export function ProgressBarWithValue({ progress, className = '', animation = 'comet' }: ProgressBarWithValueProps) {
  const clamped = Math.min(100, Math.max(0, progress))
  const [isHovering, setIsHovering] = useState(false)

  return (
    // pt-5 -- ruang untuk dot/bola di atas track bar (mode comet butuh headroom bola
    // membesar saat hover, mode lain juga dikasih ruang sama supaya posisi track konsisten
    // saat animation di-switch).
    // onMouseEnter/Leave di container ini -- cuma relevan untuk mode 'comet' (hover-zoom),
    // tidak berefek apapun di mode lain (isHovering tidak dibaca di luar comet).
    <div
      className={`relative w-full pt-5 ${className}`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-muted)]">
        <div
          className={`relative h-1.5 overflow-hidden rounded-full bg-loading transition-all duration-300 ease-out ${animation === 'spinning' ? 'shimmer-sweep' : ''}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {(animation === 'default' || animation === 'pulse' || animation === 'comet') && (
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-300 ease-out"
          style={{ left: `${clamped}%`, top: 23 }}
        >
          {animation === 'comet' && (
            <div className="relative h-3.5 w-3.5">
              <CometTrail ballSize={COMET_BALL_SIZE} showBallBorder={false} hideBall />
              {/* z-index: 2 -- .comet-particle (ui-kit.css) punya z-index:1, bola+angka
                  HARUS di atasnya supaya sparkle tidak menutupi angka. */}
              <div
                className="absolute left-1/2 top-1/2 z-[2] flex cursor-default items-center justify-center overflow-hidden rounded-full bg-loading shadow-sm transition-transform duration-300"
                style={{
                  width: COMET_BALL_SIZE,
                  height: COMET_BALL_SIZE,
                  marginLeft: -COMET_BALL_SIZE / 2,
                  marginTop: -COMET_BALL_SIZE / 2,
                  transform: isHovering ? `scale(${COMET_BALL_HOVER_SCALE})` : 'scale(1)',
                  // Bounce -- overshoot ringan (sama seperti Modal animation="bounce").
                  transitionTimingFunction: isHovering ? 'cubic-bezier(0.34, 1.35, 0.64, 1)' : 'ease-in',
                }}
              >
                <span
                  className="whitespace-nowrap text-[4.5px] font-bold leading-none text-white transition-opacity duration-150"
                  style={{ opacity: isHovering ? 1 : 0, transitionDelay: isHovering ? '120ms' : '0ms', transform: 'translateY(0.5px)' }}
                >
                  {Math.round(clamped)}
                </span>
              </div>
            </div>
          )}
          {(animation === 'default' || animation === 'pulse') && (
            <div className="relative h-2.5 w-2.5 rounded-full bg-loading">
              {animation === 'pulse' && <span className="absolute inset-0 animate-ping rounded-full bg-loading opacity-75" />}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

