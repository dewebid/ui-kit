import type { ColSpan } from './useDashboardDnd'

/**
 * Placeholder dashed "Lepas di sini" -- persis Design/CMS Dashboard.dc.html
 * baris ~359-363 (data-drop-slot, repeating-linear-gradient background).
 */
export function DashboardDropSlot({ span, height, label }: { span: ColSpan; height: number; label: string }) {
  return (
    <div
      data-drop-slot="true"
      style={{
        gridColumn: `span ${span}`,
        minHeight: height,
        backgroundImage: 'repeating-linear-gradient(135deg, #fafafa, #fafafa 10px, #f4f4f5 10px, #f4f4f5 20px)',
      }}
      className="flex items-center justify-center rounded-xl border-2 border-dashed border-zinc-300"
    >
      <span className="text-[12px] font-semibold text-[color:var(--color-text-color)]">{label}</span>
    </div>
  )
}
