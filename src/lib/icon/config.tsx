import * as React from 'react'

/**
 * Icon registry global -- SATU sumber kebenaran untuk semua icon "chrome" (struktural,
 * bawaan komponen kit -- bukan konten arbitrary yang dipilih consumer per-instance) di
 * seluruh @deweb/ui-kit. Default lucide-react (2026-07-29). Consumer (Panel/Portal) bisa
 * GANTI SEBAGIAN ATAU SELURUH set icon ke library lain (Heroicons, Font Awesome, custom
 * SVG, dst) dengan panggil `setIconLibrary()` SEKALI di entry point (main.tsx), sebelum
 * render pertama -- semua komponen baca dari module-level state ini, tidak perlu bungkus
 * <Provider> di root App.
 *
 * EXTENSIBLE (2026-07-29, request eksplisit "harus luas, dan bisa di custom tambah
 * sendiri"): `IconLibrary` adalah index signature terbuka (`[key: string]: IconComponent`),
 * BUKAN union tertutup -- key bawaan (mail, chevronRight, dst) sudah type-safe lewat
 * `IconLibraryKey` union di bawah (autocomplete jalan), tapi consumer/komponen custom
 * bebas nambah key BARU yang belum pernah didefinisikan kit ini lewat `setIconLibrary({
 * myCustomIcon: MyIcon })` lalu ambil via `getIconLibrary().myCustomIcon` -- tidak perlu
 * ubah file ini untuk nambah icon baru.
 *
 * Kenapa module-level state (bukan React Context): kit ini sudah konsisten pola fungsi/
 * komponen polos tanpa Provider di tempat lain (Select, CalendarInput, dst semua
 * controlled via props) -- nambah 1 Context cuma untuk icon akan jadi satu-satunya
 * pengecualian pola, sementara override icon TIDAK butuh reaktivitas per-render (di-set
 * sekali di awal, tidak pernah berubah runtime di tengah sesi).
 */
export type IconComponent = React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>

/** Key bawaan kit -- dipakai internal oleh komponen (Input, Accordion, Breadcrumb, Alert,
 * Toast, Tabs, Modal, dst). Referensi untuk autocomplete/type-check, BUKAN batasan --
 * lihat `IconLibrary` (index signature) untuk key custom di luar daftar ini. */
export type IconLibraryKey =
  | 'mail'
  | 'phone'
  | 'phoneCall'
  | 'megaphone'
  | 'link'
  | 'unlink'
  | 'lock'
  | 'hash'
  | 'text'
  | 'color'
  | 'chevronLeft'
  | 'chevronRight'
  | 'chevronUp'
  | 'chevronDown'
  | 'listFilter'
  | 'filter'
  | 'slidersHorizontal'
  | 'plus'
  | 'minus'
  | 'close'
  | 'check'
  | 'trash'
  | 'trash2'
  | 'trash-2'
  | 'save'
  | 'search'
  | 'moreHorizontal'
  | 'moreVertical'
  | 'statusSuccess'
  | 'heart'
  | 'thumbsUp'
  | 'thumbsDown'
  | 'statusError'
  | 'statusWarning'
  | 'statusInfo'
  | 'rows3'
  | 'layoutGrid'
  | 'table2'
  | 'calendar'
  | 'listSortAscending'
  | 'listSortDescending'
  | 'listSortNeutral'
  | 'database'
  | 'lifeBuoy'
  | 'globe'
  | 'package'
  | 'folder'
  | 'inbox'
  | 'folderOpen'
  | 'packageOpen'
  | 'searchX'
  | 'zap'
  | 'cpu'
  | 'shield'
  | 'shieldCheck'
  | 'shieldAlert'
  | 'shield-alert'
  | 'externalLink'
  | 'pause'
  | 'play'
  | 'terminal'
  | 'download'
  | 'upload'
  | 'image'
  | 'video'
  | 'eye'
  | 'eyeOff'
  | 'layout'
  | 'edit'
  | 'layers'
  | 'messageCircle'
  | 'refreshCw'
  | 'star'
  | 'messageSquare'
  | 'ticket'
  | 'alertTriangle'
  | 'checkCircle'
  | 'info'
  | 'x'
  | 'panelTop'
  | 'panelBottom'
  | 'panelLeft'
  | 'panelRight'
  | 'panelLeftOpen'
  | 'panelLeftClose'
  | 'panelRightOpen'
  | 'panelRightClose'
  | 'truck'
  | 'award'
  | 'badgeCheck'
  | 'square'
  | 'alignLeft'
  | 'alignCenter'
  | 'alignRight'
  | 'alignJustify'

/** Index signature terbuka -- key apa pun (bawaan atau custom) resolve ke IconComponent. */
export type IconLibrary = Record<IconLibraryKey, IconComponent> & Record<string, IconComponent>

export type IconScaleSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl'

export const ICON_SCALES: Record<IconScaleSize, number> = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
}


