// @ts-nocheck
import * as React from 'react'
import { LineChart, Line, ResponsiveContainer, YAxis, Tooltip } from 'recharts'
import { cn } from '../../lib/utils'

export interface UsageChartPoint {
  /** Unix timestamp (detik) atau label sumbu-X apa pun -- cuma dipakai
   * internal buat urutan titik, TIDAK dirender sebagai label sumbu (chart
   * ini sengaja minimalis, tanpa axis/grid -- lihat NodeUsageSparkline). */
  t: number
  /** Nilai metric (0-100, persen) -- `null` SAH (belum ada data), BUKAN 0. */
  value: number | null
}

const METRIC_LABEL: Record<'cpu' | 'ram' | 'disk', string> = { cpu: 'CPU', ram: 'RAM', disk: 'DISK' }

/** Warna berdasar LEVEL beban (bukan jenis metric) -- hijau aman, oranye mendekati penuh,
 * merah kritis/full-load. Threshold sama untuk CPU/RAM/Disk (semuanya persen 0-100), dipisah
 * jadi fungsi supaya konsisten dipakai baik untuk warna garis chart maupun angka value.
 * Revisi 2026-08-17 (feedback desain): versi sebelumnya warna FIXED per jenis metric (CPU
 * selalu biru, RAM selalu hijau, dst) -- SALAH KONSEP, karena tujuan warna di sini adalah
 * menunjukkan SEBERAPA BERBAHAYA levelnya saat ini, bukan membedakan jenis metric (label teks
 * "CPU"/"RAM"/"DISK" sudah cukup untuk itu). */
function levelColor(value: number | null): string {
  if (value === null) return 'var(--color-text-color)'
  if (value >= 85) return 'var(--color-danger)'
  if (value >= 60) return 'var(--color-warning)'
  return 'var(--color-success)'
}

export interface NodeUsageSparklineProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Histori titik data, urut waktu (lama -> baru). Minimal 2 titik untuk
   * garis kelihatan -- kurang dari itu, komponen render placeholder. */
  data: UsageChartPoint[]
  /** Warna garis + aksen kartu mengikuti jenis metric -- token Color Engine,
   * BUKAN hex hardcode (auto-adapt light/dark, lihat PORTAL_UI_UX.md §
   * Adaptive Auto-Color). Default 'cpu' kalau tidak diisi. */
  metric?: 'cpu' | 'ram' | 'disk'
  /** Tinggi AREA CHART dalam px (belum termasuk label header) -- default 40
   * (mini sparkline di kartu list). Naikkan untuk konteks detail (mis. 120
   * di halaman detail node). */
  height?: number
  /** Tampilkan tooltip hover -- default false (kartu list sudah cukup padat
   * dengan value di header). Aktifkan di halaman detail yang punya ruang lebih. */
  showTooltip?: boolean
  /** Placeholder teks kalau data < 2 titik (misal "Belum ada data usage"). */
  emptyLabel?: string
}

/**
 * NodeUsageSparkline -- kartu NETRAL (border/background standar seperti
 * kartu biasa, BUKAN tinted per metric) berisi 1 metric (CPU/RAM/Disk):
 * label + value TERKINI di header, area chart ber-BORDER SOLID di bawahnya.
 * Dipakai di kartu Grid daftar Node (`deweb-portal-admin` OrchestraNodesPage)
 * dan bisa dipakai ulang di halaman lain yang butuh tren metric ringkas
 * serupa (bukan app-specific, karena itu masuk ui-kit, bukan tinggal di
 * modules/orchestra).
 *
 * Revisi 2026-08-17 (2 putaran feedback desain dari mockup coretan tangan):
 * (1) chart awal polos tanpa frame -- ditambah border+BG, value pindah ke
 * header dalam kartu. (2) SALAH ARAH -- seluruh kartu jadi tinted warna
 * metric (bg+border+teks biru/hijau/kuning), terlalu ramai. FINAL: kartu
 * luar netral, cuma AREA CHART yang dapat border solid tegas (kotak hitam
 * di mockup), dan warna dipakai HANYA untuk garis + value -- itu pun bukan
 * warna tetap per metric, tapi warna LEVEL (hijau aman/oranye warning/merah
 * danger, lihat levelColor()) karena tujuannya nunjukkin seberapa parah
 * levelnya, bukan membedakan jenis metric (itu cukup dari label teks).
 *
 * SATU metric per chart (bukan multi-line CPU+RAM+Disk digabung) -- 3
 * instance terpisah kalau butuh ketiganya sekaligus, lihat NodeUsageChartGroup.
 * Keputusan desain: gabung 3 metric beda skala (CPU/RAM % vs Disk %) dalam
 * SATU sparkline kecil bikin garis saling tumpang tindih dan susah dibaca --
 * terpisah lebih jelas walau makan ruang vertikal sedikit lebih banyak.
 */
export function NodeUsageSparkline({
  data,
  metric = 'cpu',
  height = 40,
  showTooltip = false,
  emptyLabel = 'Belum ada data',
  className,
  ...props
}: NodeUsageSparklineProps) {
  const validPoints = data.filter((d) => d.value !== null)
  const latestValue = validPoints.length > 0 ? validPoints[validPoints.length - 1].value : null
  const color = levelColor(latestValue)

  return (
    <div
      className={cn('flex flex-col gap-1.5 rounded-md p-2', className)}
      style={{ border: '1px solid color-mix(in srgb, var(--color-border) 60%, transparent)' }}
      {...props}
    >
      <div className="flex items-center justify-between px-0.5">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-[color:var(--color-text-color)] opacity-70">
          {METRIC_LABEL[metric]}
        </span>
        {latestValue !== null && (
          <span className="text-[12px] font-bold" style={{ color }}>
            {Math.round(latestValue)}%
          </span>
        )}
      </div>

      {validPoints.length < 2 ? (
        <div
          className="flex items-center justify-center rounded-md text-[11px] italic text-[color:var(--color-text-color)] opacity-60"
          style={{ height, backgroundColor: 'color-mix(in srgb, var(--color-text-color) 6%, transparent)' }}
        >
          {emptyLabel}
        </div>
      ) : (
        <div
          className="w-full rounded-md overflow-hidden"
          style={{ height, backgroundColor: 'color-mix(in srgb, var(--color-text-color) 6%, transparent)' }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={validPoints} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
              <YAxis hide domain={[0, 100]} />
              {showTooltip && (
                <Tooltip
                  cursor={{ stroke: color, strokeWidth: 1, strokeDasharray: '3 3' }}
                  contentStyle={{
                    backgroundColor: 'var(--color-card)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    padding: '4px 8px',
                  }}
                  labelFormatter={() => ''}
                  formatter={(value: number) => [`${Math.round(value)}%`, METRIC_LABEL[metric]]}
                />
              )}
              <Line
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={1.5}
                dot={false}
                activeDot={showTooltip ? { r: 4, fill: color, stroke: 'var(--color-card)', strokeWidth: 1.5 } : false}
                isAnimationActive={false}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export interface NodeUsageChartGroupProps {
  /** Histori CPU, urut waktu. */
  cpu: UsageChartPoint[]
  /** Histori RAM, urut waktu. */
  ram: UsageChartPoint[]
  /** Histori Disk, urut waktu -- boleh semua `value: null` kalau node belum
   * pernah kirim metric disk (lihat Monitor/agent.py 2026-08-17). */
  disk: UsageChartPoint[]
  /** Tinggi AREA CHART tiap kartu (belum termasuk header label+value) --
   * default 40. */
  height?: number
  showTooltip?: boolean
}

/**
 * NodeUsageChartGroup -- 3 NodeUsageSparkline (CPU/RAM/Disk) berdampingan,
 * SATU per metric (bukan digabung) sesuai keputusan desain di
 * NodeUsageSparkline -- label+value TERKINI sudah jadi bagian dari tiap
 * kartu (header internal), tidak perlu badge/label tambahan di luar.
 * Convenience wrapper -- pakai NodeUsageSparkline langsung kalau butuh
 * layout custom (mis. cuma 1-2 metric, atau bukan grid 3-kolom).
 */
export function NodeUsageChartGroup({ cpu, ram, disk, height = 40, showTooltip = false }: NodeUsageChartGroupProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <NodeUsageSparkline data={cpu} metric="cpu" height={height} showTooltip={showTooltip} />
      <NodeUsageSparkline data={ram} metric="ram" height={height} showTooltip={showTooltip} />
      <NodeUsageSparkline data={disk} metric="disk" height={height} showTooltip={showTooltip} emptyLabel="Belum ada data" />
    </div>
  )
}

