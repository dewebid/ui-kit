import { Checkbox, Input, InputColor, Select } from "../../index"
import type { WidgetFieldSchema } from "../../index"

interface WidgetFieldsFormProps {
  fields: Record<string, WidgetFieldSchema>
  /** Nilai override PER-INSTANCE saat ini (LayoutItem.settings) -- field yg belum
   * di-override tampil pakai fields[key].default sbg placeholder value form. */
  values: Record<string, unknown>
  onChange: (key: string, value: unknown) => void
}

/** "Kosong" utk keperluan validasi required -- string kosong/whitespace ATAU
 * null/undefined. Angka 0 dan boolean false SENGAJA tidak dianggap kosong (nilai valid). */
function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  return false
}

/** Auto-generate form edit props dari WidgetFieldSchema -- 1 komponen ini yg dipakai
 * baik oleh GridRow (popover per-instance di Layout Builder) maupun BlocksPage (kalau
 * nanti mau preview form di Block Manager). Pola sama seperti Puck/Builder.io: skema
 * field dideklarasikan SEKALI saat registrasi (setBlockComponents), form-nya auto-generate
 * di semua tempat yang butuh, tidak perlu bikin form manual tiap Widget baru. */
export function WidgetFieldsForm({ fields, values, onChange }: WidgetFieldsFormProps) {
  const entries = Object.entries(fields)
  if (entries.length === 0) return null

  return (
    <div className="flex flex-col gap-3">
      {entries.map(([key, field]) => {
        const currentValue = values[key] ?? field.default
        const showRequiredError = field.required && isEmptyValue(currentValue)

        if (field.type === 'checkbox') {
          return (
            <label key={key} className="flex items-center gap-2 text-xs text-foreground cursor-pointer select-none">
              <Checkbox
                checked={Boolean(currentValue)}
                onChange={(e) => onChange(key, e.target.checked)}
              />
              <span className="font-medium">{field.label}</span>
            </label>
          )
        }

        if (field.type === 'select') {
          return (
            <div key={key} className="flex flex-col gap-1.5 text-xs text-foreground">
              <span className="font-medium text-muted-foreground">{field.label}</span>
              <Select
                size="sm"
                className="w-full"
                value={String(currentValue ?? '')}
                onChange={(val) => onChange(key, val)}
                options={(field.options ?? []).map((opt) => ({
                  value: opt.value,
                  name: opt.label,
                }))}
              />
            </div>
          )
        }

        if (field.type === 'color') {
          return (
            <div key={key} className="flex flex-col gap-1.5 text-xs text-foreground">
              <span className="font-medium text-muted-foreground">{field.label}</span>
              <InputColor
                value={String(currentValue ?? '#000000')}
                onChange={(hex) => onChange(key, hex)}
                size="sm"
              />
              {showRequiredError && <FieldRequiredError />}
            </div>
          )
        }

        if (field.type === 'image') {
          const urlValue = String(currentValue ?? '')
          return (
            <div key={key} className="flex flex-col gap-1.5 text-xs text-foreground">
              <span className="font-medium text-muted-foreground">{field.label}</span>
              <Input
                inputSize="sm"
                type="text"
                placeholder="https://... URL gambar"
                value={urlValue}
                onChange={(e) => onChange(key, e.target.value)}
              />
              {urlValue && (
                <img
                  src={urlValue}
                  alt=""
                  className="h-16 w-full rounded-lg border border-border object-cover"
                  onError={(e) => { e.currentTarget.style.display = 'none' }}
                  onLoad={(e) => { e.currentTarget.style.display = 'block' }}
                />
              )}
              {showRequiredError && <FieldRequiredError />}
            </div>
          )
        }

        return (
          <div key={key} className="flex flex-col gap-1.5 text-xs text-foreground">
            <span className="font-medium text-muted-foreground">{field.label}</span>
            <Input
              inputSize="sm"
              type={field.type === 'number' ? 'number' : 'text'}
              value={String(currentValue ?? '')}
              onChange={(e) => onChange(key, field.type === 'number' ? Number(e.target.value) : e.target.value)}
              className={showRequiredError ? 'border-destructive' : ''}
            />
            {showRequiredError && <FieldRequiredError />}
          </div>
        )
      })}
    </div>
  )
}

/** Pesan error inline "wajib diisi" -- style disamakan pola InputErrorText di
 * components/ui/form.tsx (border+teks merah kecil + icon). */
function FieldRequiredError() {
  return <p className="text-[11px] font-medium text-destructive">Wajib diisi.</p>
}
