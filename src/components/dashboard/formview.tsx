// @ts-nocheck
import * as React from 'react'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { ButtonIcon } from '../ui/button-icon'
import { Input } from '../ui/input'
import { Textarea } from '../ui/form'
import { SelectInput } from '../ui/form-advanced'
import { Icon } from '../../lib/icon'
import { Modal } from '../ui/modal'
import { ActionBar, type ActionBarItem, type ActionBarProps } from '../ui/action-bar'
import { DashboardHead, type DashboardHeadProps } from './dashboard-head'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../ui/card'

/**
 * ============================================================================
 * PANDUAN BAKU PENGGUNAAN FORMVIEW / DETAILVIEW (DEWEB UI KIT)
 * ============================================================================
 * 
 * 1. ATURAN POSISI TOMBOL AKSI (ACTION BAR) VS TABS:
 * ----------------------------------------------------------------------------
 * A. GLOBAL RESOURCE ACTION (Aksi untuk keseluruhan resource, misal: Buka Web, Pause, Resume, Terminate, Hapus):
 *    -> WAJIB diletakkan DI ATAS TABS (di dalam FormViewHead `bottom`).
 *    -> Tombol ini persisten dan tetap sama di semua tab.
 * 
 *    Struktur JSX:
 *    <FormViewHead
 *      title="Nama Resource"
 *      bottom={(isStuck) => (
 *        <div className="flex flex-col w-full">
 *          <ActionBar isStuck={isStuck} actions={[...globalActions]} />
 *          <Tabs ... />
 *        </div>
 *      )}
 *    />
 * 
 * B. TAB-SPECIFIC ACTION (Aksi kontekstual per-tab, misal: Edit Profil di tab Profil, Buat Backup di tab Backup):
 *    -> WAJIB diletakkan DI BAWAH TABS (dengan kondisi activeTab) atau di dalam Card tab bersangkutan.
 * 
 *    Struktur JSX:
 *    <FormViewHead
 *      title="Nama Resource"
 *      bottom={(isStuck) => (
 *        <div className="flex flex-col w-full">
 *          <Tabs ... />
 *          {activeTab === 'profile' && (
 *            <DetailViewActionBar isStuck={isStuck} onEdit={...} onSave={...} />
 *          )}
 *        </div>
 *      )}
 *    />
 * 
 * 2. ATURAN STANDARISASI CARD:
 * ----------------------------------------------------------------------------
 * - Gunakan <Card>, <CardHeader>, <CardTitle>, <CardContent> langsung.
 * - <CardHeader> otomatis memiliki padding ramping (px-5 py-3.5) & border-b.
 * - <CardContent> otomatis memiliki padding p-5 menyeluruh.
 * - JANGAN menambahkan override manual seperti `className="pb-3 border-b..."` atau `className="pt-4"`.
 * ============================================================================
 */

// ==========================================
// 1. FormView (Wrapper Utama Dokumen Tunggal)
// ==========================================
export type FormViewWidth = 'full' | 'wide' | 'narrow' | 'compact'
export type FormViewMode = 'view' | 'edit' | 'new'

export interface FormViewContextValue {
  width: FormViewWidth
  isEditing: boolean
  mode: FormViewMode
  isDirty: boolean
  requestCancel: (callback?: () => void) => void
}

const WIDTH_CLASS: Record<FormViewWidth, string> = {
  full: '',
  wide: 'max-w-6xl mx-auto w-full',
  narrow: 'max-w-3xl mx-auto w-full',
  compact: 'max-w-xl mx-auto w-full'
}

export const FormViewContext = React.createContext<FormViewContextValue>({
  width: 'full',
  isEditing: false,
  mode: 'view',
  isDirty: false,
  requestCancel: (cb) => cb?.()
})

export interface FormViewProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: FormViewWidth
  /** Mode form sedang mengedit atau membaca */
  isEditing?: boolean
  /** Mode tampilan form */
  mode?: FormViewMode
  /** Status perubahan belum tersimpan */
  isDirty?: boolean
  /** Handler saat membatalkan perubahan atau keluar dari form */
  onCancel?: () => void
  /** Judul modal konfirmasi buang perubahan */
  discardModalTitle?: React.ReactNode
  /** Pesan modal konfirmasi buang perubahan */
  discardModalMessage?: React.ReactNode
}

const FormViewRoot = React.forwardRef<HTMLDivElement, FormViewProps>(
  ({ 
    className, 
    width = 'full', 
    isEditing = false, 
    mode = 'view', 
    isDirty: isDirtyProp,
    onCancel,
    discardModalTitle = 'Perubahan Belum Disimpan',
    discardModalMessage = 'Ada perubahan pada form yang belum disimpan. Jika dibatalkan sekarang, semua perubahan tersebut akan hilang. Apakah Anda yakin ingin membatalkan?',
    children, 
    ...props 
  }, ref) => {
    const effectiveIsEditing = isEditing || mode === 'edit' || mode === 'new'
    const [autoDirty, setAutoDirty] = React.useState(false)
    const [showDiscardModal, setShowDiscardModal] = React.useState(false)
    const pendingCancelCallbackRef = React.useRef<(() => void) | null>(null)

    const isBypassingBeforeUnloadRef = React.useRef(false)

    // Reset autoDirty saat beralih dari mode edit ke view
    React.useEffect(() => {
      if (!effectiveIsEditing) {
        setAutoDirty(false)
        isBypassingBeforeUnloadRef.current = false
      }
    }, [effectiveIsEditing])

    const effectiveIsDirty = isDirtyProp !== undefined ? isDirtyProp : autoDirty

    const requestCancel = React.useCallback((callback?: () => void) => {
      const targetAction = callback || onCancel
      if (effectiveIsEditing && effectiveIsDirty) {
        pendingCancelCallbackRef.current = targetAction || null
        setShowDiscardModal(true)
      } else {
        targetAction?.()
      }
    }, [effectiveIsEditing, effectiveIsDirty, onCancel])

    const handleConfirmDiscard = () => {
      isBypassingBeforeUnloadRef.current = true
      setShowDiscardModal(false)
      setAutoDirty(false)
      const action = pendingCancelCallbackRef.current
      pendingCancelCallbackRef.current = null
      action?.()
      setTimeout(() => {
        isBypassingBeforeUnloadRef.current = false
      }, 500)
    }

    const handleCancelDiscard = () => {
      setShowDiscardModal(false)
      pendingCancelCallbackRef.current = null
    }

    // 1. Browser Tab Close / Page Refresh Interceptor
    React.useEffect(() => {
      if (!effectiveIsEditing || !effectiveIsDirty) return
      const handleBeforeUnload = (e: BeforeUnloadEvent) => {
        if (isBypassingBeforeUnloadRef.current) return
        e.preventDefault()
        e.returnValue = ''
      }
      window.addEventListener('beforeunload', handleBeforeUnload)
      return () => window.removeEventListener('beforeunload', handleBeforeUnload)
    }, [effectiveIsEditing, effectiveIsDirty])

    // 2. Global Link / Sidebar / Breadcrumb Click Interceptor
    React.useEffect(() => {
      if (!effectiveIsEditing || !effectiveIsDirty) return

      const handleClickCapture = (e: MouseEvent) => {
        const target = e.target as HTMLElement
        if (target.closest('[role="dialog"]') || target.closest('.modal-content')) return

        const anchor = target.closest('a')
        if (anchor && anchor.href && !anchor.target && !anchor.hasAttribute('download')) {
          const url = new URL(anchor.href, window.location.origin)
          if (url.pathname !== window.location.pathname || url.search !== window.location.search) {
            e.preventDefault()
            e.stopPropagation()
            requestCancel(() => {
              isBypassingBeforeUnloadRef.current = true
              const path = url.pathname + url.search + url.hash
              window.history.pushState({}, '', path)
              window.dispatchEvent(new PopStateEvent('popstate'))
            })
          }
        }
      }

      document.addEventListener('click', handleClickCapture, true)
      return () => document.removeEventListener('click', handleClickCapture, true)
    }, [effectiveIsEditing, effectiveIsDirty, requestCancel])

    const handleUserInteraction = React.useCallback((e: React.SyntheticEvent) => {
      if (effectiveIsEditing && !autoDirty) {
        const target = e.target as HTMLElement
        if (target.closest('[role="dialog"]')) return
        setAutoDirty(true)
      }
    }, [effectiveIsEditing, autoDirty])

    return (
      <FormViewContext.Provider value={{ width, isEditing: effectiveIsEditing, mode, isDirty: effectiveIsDirty, requestCancel }}>
        <div 
          ref={ref} 
          className={cn("flex flex-col w-full pb-12", className)} 
          onInputCapture={handleUserInteraction}
          onChangeCapture={handleUserInteraction}
          {...props}
        >
          {children}
        </div>

        <Modal
          isOpen={showDiscardModal}
          onClose={handleCancelDiscard}
          title={discardModalTitle}
          maxWidth="md"
          layout="header_body_footer"
          cancelButton
          cancelText="Batalkan"
          body={
            <div className="text-[13.5px] text-[color:var(--color-muted-foreground)] leading-relaxed">
              {discardModalMessage}
            </div>
          }
          footer={
            <Button
              type="button"
              variant="danger"
              onClick={handleConfirmDiscard}
            >
              Abaikan
            </Button>
          }
        />
      </FormViewContext.Provider>
    )
  }
)
FormViewRoot.displayName = 'FormView'

// ==========================================
// 2. FormViewHead (Header Standar Dokumen)
// ==========================================
export interface FormViewHeadProps extends Omit<DashboardHeadProps, 'center'> {
  /** Bypass proteksi unsaved changes modal */
  bypassDirtyCheck?: boolean
}

export const FormViewHead = React.forwardRef<HTMLDivElement, FormViewHeadProps>(
  ({ className, containerClassName, onBack, bypassDirtyCheck = false, sticky = true, ...props }, ref) => {
    const { width, requestCancel } = React.useContext(FormViewContext)

    const handleBack = onBack
      ? (e: any) => {
          if (bypassDirtyCheck) {
            onBack(e)
          } else {
            requestCancel(() => onBack(e))
          }
        }
      : undefined

    return (
      <DashboardHead 
        ref={ref} 
        bordered
        sticky={sticky}
        className={className} 
        containerClassName={cn(WIDTH_CLASS[width], containerClassName)}
        onBack={handleBack}
        {...props} 
      />
    )
  }
)
FormViewHead.displayName = 'FormViewHead'

// ==========================================
// 3. FormViewActionBar (Aksi Otomatis View & Edit Mode)
// ==========================================
export interface FormViewActionBarProps extends Omit<ActionBarProps, 'actions'> {
  /** Mode edit aktif atau tidak */
  isEditing?: boolean
  /** Callback saat tombol Edit diklik */
  onEdit?: () => void
  /** Callback saat tombol Simpan diklik */
  onSave?: () => void
  /** Callback saat tombol Batal diklik */
  onCancel?: () => void
  /** Status loading saat proses simpan */
  isSaving?: boolean
  /** Label kustom untuk tombol Edit (default: 'Edit') */
  editLabel?: string
  /** Label kustom untuk tombol Simpan (default: 'Simpan') */
  saveLabel?: string
  /** Label kustom untuk tombol Batal (default: 'Batal') */
  cancelLabel?: string
  /** Variant kustom untuk tombol Batal (default: 'ghost') */
  cancelVariant?: 'outline' | 'ghost' | 'secondary' | 'subtle'
  /** Aksi tambahan sebelum tombol simpan/edit */
  actions?: ActionBarItem[]
  /** Aksi tambahan setelah tombol */
  extraActions?: ActionBarItem[]
  /** Sembunyikan tombol edit/save (misal read-only) */
  hideEdit?: boolean
}

export const FormViewActionBar = React.forwardRef<HTMLDivElement, FormViewActionBarProps>(
  ({ 
    isEditing: isEditingProp, 
    onEdit, 
    onSave, 
    onCancel, 
    isSaving = false, 
    editLabel = 'Edit', 
    saveLabel = 'Simpan', 
    cancelLabel = 'Batal', 
    cancelVariant = 'ghost',
    actions = [], 
    extraActions = [], 
    hideEdit = false, 
    align = 'left', 
    className, 
    ...props 
  }, ref) => {
    const context = React.useContext(FormViewContext)
    const isEditing = isEditingProp !== undefined ? isEditingProp : context.isEditing

    const handleCancel = onCancel
      ? () => context.requestCancel(onCancel)
      : undefined

    const combinedActions: ActionBarItem[] = [...actions]

    if (!hideEdit) {
      if (!isEditing) {
        if (onEdit) {
          combinedActions.push({
            id: 'btn-edit',
            node: (
              <Button variant="primary" icon="pencil" onClick={onEdit}>
                {editLabel}
              </Button>
            ),
            dropdownLabel: editLabel,
            dropdownIcon: 'pencil',
            onClick: onEdit,
          })
        }
      } else {
        combinedActions.push({
          id: 'btn-edit-group',
          node: (
            <div className="flex items-center gap-2">
              {handleCancel && (
                <Button
                  variant={cancelVariant}
                  onClick={handleCancel}
                  disabled={isSaving}
                >
                  {cancelLabel}
                </Button>
              )}
              {onSave && (
                <Button
                  variant="primary"
                  icon="check"
                  isLoading={isSaving}
                  onClick={onSave}
                  disabled={isSaving}
                >
                  {saveLabel}
                </Button>
              )}
            </div>
          ),
          dropdownLabel: saveLabel,
          dropdownIcon: 'check',
          onClick: onSave,
        })
      }
    }

    combinedActions.push(...extraActions)

    return (
      <ActionBar
        ref={ref}
        align={align}
        actions={combinedActions}
        className={className}
        {...props}
      />
    )
  }
)
FormViewActionBar.displayName = 'FormViewActionBar'

// ==========================================
// 4. FormViewMetrics (Baris Info Cepat di Bawah Head)
// ==========================================
export interface FormViewMetricsProps extends React.HTMLAttributes<HTMLDivElement> {}

export const FormViewMetrics = React.forwardRef<HTMLDivElement, FormViewMetricsProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div ref={ref} className={cn("grid grid-cols-2 md:grid-cols-4 gap-4 w-full", className)} {...props}>
        {children}
      </div>
    )
  }
)
FormViewMetrics.displayName = 'FormViewMetrics'

// ==========================================
// 5. FormViewLayout (Untuk split Main & Sidebar)
// ==========================================
export interface FormViewLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  sidebar?: React.ReactNode
}

export const FormViewMain = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn("flex-1 flex flex-col gap-6 min-w-0", className)} {...props}>
      {children}
    </div>
  )
)
FormViewMain.displayName = 'FormViewMain'

export const FormViewSidebar = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn("w-full lg:w-80 shrink-0 flex flex-col gap-6", className)} {...props}>
      {children}
    </div>
  )
)
FormViewSidebar.displayName = 'FormViewSidebar'

export const FormViewLayoutRoot = React.forwardRef<HTMLDivElement, FormViewLayoutProps>(
  ({ sidebar, className, children, ...props }, ref) => {
    const { width } = React.useContext(FormViewContext)

    if (!sidebar) {
      return (
        <div ref={ref} className={cn("w-full px-6 md:px-8 flex flex-col gap-6 mt-5", WIDTH_CLASS[width], className)} {...props}>
          {children}
        </div>
      )
    }

    return (
      <div ref={ref} className={cn("w-full px-6 md:px-8 flex flex-col lg:flex-row gap-8 mt-5", WIDTH_CLASS[width], className)} {...props}>
        <div className="flex-1 flex flex-col gap-6 min-w-0">
          {children}
        </div>
        <div className="w-full lg:w-80 shrink-0 flex flex-col gap-6">
          {sidebar}
        </div>
      </div>
    )
  }
)
FormViewLayoutRoot.displayName = 'FormViewLayout'

export const FormViewLayout = Object.assign(FormViewLayoutRoot, {
  Main: FormViewMain,
  Sidebar: FormViewSidebar,
})

// ==========================================
// 6. FormViewSection (Untuk Group Data / Form)
// ==========================================
export interface FormViewSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: React.ReactNode
  description?: React.ReactNode
}

export const FormViewSection = React.forwardRef<HTMLDivElement, FormViewSectionProps>(
  ({ title, description, className, children, ...props }, ref) => {
    return (
      <div ref={ref} className={cn("flex flex-col gap-6", className)} {...props}>
        {(title || description) && (
          <div className="flex flex-col">
            {title && <h2 className="text-[14px] font-bold text-[color:var(--color-foreground)]">{title}</h2>}
            {description && <p className="text-[12px] text-[color:var(--color-muted-foreground)] mt-1">{description}</p>}
          </div>
        )}
        <div className="flex flex-col gap-4">
          {children}
        </div>
      </div>
    )
  }
)
FormViewSection.displayName = 'FormViewSection'

// ==========================================
// 7. FormViewField (Item Data / Input Otomatis Dual Mode)
// ==========================================
export interface FormViewFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode
  value?: React.ReactNode
  isEditing?: boolean
  input?: React.ReactNode
  type?: 'text' | 'number' | 'email' | 'password' | 'textarea' | 'select'
  options?: { value: any; name: string }[]
  placeholder?: string
  onChange?: (val: any) => void
  readOnly?: boolean
  renderValue?: (value: any) => React.ReactNode
  /** Mode Inline Edit mandiri untuk 1 field (tanpa butuh mode edit seluruh form) */
  inlineEditable?: boolean
  /** Handler saat inline edit disimpan */
  onSaveInline?: (newValue: any) => Promise<void> | void
  /** Tooltip/title tombol inline edit */
  editTitle?: string
}

export const FormViewField = React.forwardRef<HTMLDivElement, FormViewFieldProps>(
  ({ 
    label, 
    value, 
    isEditing: isEditingProp, 
    input, 
    type = 'text', 
    options = [], 
    placeholder, 
    onChange, 
    readOnly = false, 
    renderValue,
    inlineEditable = false,
    onSaveInline,
    editTitle = 'Ubah',
    className, 
    ...props 
  }, ref) => {
    const context = React.useContext(FormViewContext)
    const isEditing = isEditingProp !== undefined ? isEditingProp : (context.isEditing && !readOnly)

    const [isInlineActive, setIsInlineActive] = React.useState(false)
    const [inlineVal, setInlineVal] = React.useState<any>(value)
    const [isSavingInline, setIsSavingInline] = React.useState(false)

    React.useEffect(() => {
      setInlineVal(value)
    }, [value])

    const handleSaveInline = async () => {
      if (!onSaveInline) {
        setIsInlineActive(false)
        return
      }
      try {
        setIsSavingInline(true)
        await onSaveInline(inlineVal)
        setIsInlineActive(false)
      } finally {
        setIsSavingInline(false)
      }
    }

    let editControl = input
    if (!editControl && isEditing) {
      if (type === 'textarea') {
        editControl = (
          <Textarea
            value={value as string || ''}
            onChange={(e: any) => onChange?.(e.target.value)}
            placeholder={placeholder}
            rows={3}
          />
        )
      } else if (type === 'select') {
        editControl = (
          <SelectInput
            value={value}
            onChange={onChange}
            options={options}
            className="w-full"
          />
        )
      } else {
        editControl = (
          <Input
            type={type}
            value={value as string || ''}
            onChange={(e: any) => onChange?.(e.target.value)}
            placeholder={placeholder}
            className="w-full"
          />
        )
      }
    }

    return (
      <div ref={ref} className={cn("flex flex-col", className)} {...props}>
        {label && (
          <span className="text-[11.5px] text-[color:var(--color-text-color)] block mb-0.5">
            {label}
          </span>
        )}
        {isEditing ? (
          editControl
        ) : inlineEditable ? (
          isInlineActive ? (
            <div className="flex items-center mt-0.5 w-full">
              <Input
                size="sm"
                type={type}
                value={inlineVal || ''}
                onChange={(e: any) => setInlineVal(e.target.value)}
                onKeyDown={(e: any) => {
                  if (e.key === 'Enter') handleSaveInline()
                  if (e.key === 'Escape') {
                    setInlineVal(value)
                    setIsInlineActive(false)
                  }
                }}
                placeholder={placeholder}
                autoFocus
                className="w-full"
                buttonInside={
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="xs"
                      icon="save"
                      isLoading={isSavingInline}
                      onClick={handleSaveInline}
                    >
                      Simpan
                    </Button>
                    <ButtonIcon
                      variant="ghost"
                      size="xs"
                      icon="close"
                      disabled={isSavingInline}
                      onClick={() => {
                        setInlineVal(value)
                        setIsInlineActive(false)
                      }}
                      aria-label="Batal"
                    />
                  </div>
                }
              />
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="font-medium text-[13px] text-[color:var(--color-foreground)] leading-normal">
                {renderValue ? renderValue(value) : (value || '—')}
              </span>
              <Button
                variant="soft-muted"
                size="xs"
                onClick={() => setIsInlineActive(true)}
              >
                Edit
              </Button>
            </div>
          )
        ) : (
          <span className="font-medium text-[13px] text-[color:var(--color-foreground)] leading-normal">
            {renderValue ? renderValue(value) : (value || '—')}
          </span>
        )}
      </div>
    )
  }
)
FormViewField.displayName = 'FormViewField'

// ==========================================
// 8. FormList (Daftar Baris Item Dinamis Dual Mode)
// ==========================================
export interface FormListProps<T = any> {
  value?: T[]
  onChange?: (items: T[]) => void
  onAdd?: () => T
  addLabel?: string
  isEditing?: boolean
  renderItem: (item: T, index: number) => React.ReactNode
  renderEditItem: (item: T, updateItem: (patch: Partial<T>) => void, index: number) => React.ReactNode
  summary?: React.ReactNode
  className?: string
  emptyText?: string
}

export function FormList<T extends { key?: string; id?: string }>({
  value = [],
  onChange,
  onAdd,
  addLabel = 'Tambah Item',
  isEditing: isEditingProp,
  renderItem,
  renderEditItem,
  summary,
  className,
  emptyText = 'Belum ada item ditambahkan.'
}: FormListProps<T>) {
  const context = React.useContext(FormViewContext)
  const isEditing = isEditingProp !== undefined ? isEditingProp : context.isEditing

  const handleUpdate = (index: number, patch: Partial<T>) => {
    const updated = [...value]
    updated[index] = { ...updated[index], ...patch }
    onChange?.(updated)
  }

  const handleRemove = (index: number) => {
    const updated = value.filter((_, idx) => idx !== index)
    onChange?.(updated)
  }

  const handleAdd = () => {
    if (!onAdd) return
    const newItem = onAdd()
    onChange?.([...value, newItem])
  }

  if (!isEditing) {
    if (value.length === 0) {
      return <div className="py-6 text-center text-[13px] text-[color:var(--color-text-color)]">{emptyText}</div>
    }
    return (
      <div className={cn("flex flex-col", className)}>
        <div className="flex flex-col divide-y divide-[color:var(--color-border)]">
          {value.map((item, idx) => (
            <div key={item.key || item.id || idx}>
              {renderItem(item, idx)}
            </div>
          ))}
        </div>
        {summary}
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {onAdd && (
        <div className="flex justify-end">
          <Button type="button" variant="outline" icon="plus" onClick={handleAdd}>
            {addLabel}
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {value.map((item, idx) => (
          <div key={item.key || item.id || idx} className="flex items-center gap-3 rounded-lg border border-[color:var(--color-border)] p-3 bg-[var(--color-card)] shadow-xs">
            <div className="flex-1 min-w-0">
              {renderEditItem(item, (patch) => handleUpdate(idx, patch), idx)}
            </div>
            {value.length > 1 && (
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="text-[color:var(--color-text-color)] hover:text-[color:var(--color-destructive)] transition-colors p-1.5 shrink-0"
              >
                <Icon name="trash" size={16} />
              </button>
            )}
          </div>
        ))}
      </div>

      {summary}
    </div>
  )
}

// ==========================================
// 9. FormTable (Tabel Baris Item Dinamis Dual Mode - Clean & Polos)
// ==========================================
export interface FormTableColumn<T = any> {
  key: string
  title: string
  width?: string
  align?: 'left' | 'center' | 'right'
  className?: string
  render?: (value: any, row: T, index: number) => React.ReactNode
  renderEdit?: (value: any, row: T, updateRow: (patch: Partial<T>) => void, index: number) => React.ReactNode
}

export interface FormTableProps<T = any> {
  /** Judul / Label Seksi di sebelah kiri header (sejajar dengan tombol Tambah) */
  title?: React.ReactNode
  columns: FormTableColumn<T>[]
  value?: T[]
  onChange?: (items: T[]) => void
  onAdd?: () => T
  addLabel?: string
  isEditing?: boolean
  summary?: React.ReactNode
  className?: string
  emptyText?: string
  headerAction?: React.ReactNode
}

export function FormTable<T extends { key?: string; id?: string }>({
  title,
  columns = [],
  value = [],
  onChange,
  onAdd,
  addLabel = 'Tambah Item',
  isEditing: isEditingProp,
  summary,
  className,
  emptyText = 'Belum ada item ditambahkan.',
  headerAction,
}: FormTableProps<T>) {
  const context = React.useContext(FormViewContext)
  const isEditing = isEditingProp !== undefined ? isEditingProp : context.isEditing

  const handleUpdate = (index: number, patch: Partial<T>) => {
    const updated = [...value]
    updated[index] = { ...updated[index], ...patch }
    onChange?.(updated)
  }

  const handleRemove = (index: number) => {
    const updated = value.filter((_, idx) => idx !== index)
    onChange?.(updated)
  }

  const handleAdd = () => {
    if (!onAdd) return
    const newItem = onAdd()
    onChange?.([...value, newItem])
  }

  return (
    <div className={cn("flex flex-col w-full", className)}>
      {/* 1. Header Bar: Label di Kiri & Tombol Tambah Item di Kanan (Sejajar) */}
      {(title || (isEditing && onAdd) || headerAction) && (
        <div className="flex items-center justify-between mb-1.5 min-h-[32px]">
          {typeof title === 'string' ? (
            <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[color:var(--color-text-color)]">
              {title}
            </span>
          ) : (
            title || <div />
          )}

          <div className="flex items-center gap-2">
            {headerAction}
            {isEditing && onAdd && (
              <Button 
                type="button" 
                variant="ghost" 
                size="xs" 
                icon="plus" 
                onClick={handleAdd}
              >
                {addLabel}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* 2. Clean Table: Polos dengan padding horizontal pas */}
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead>
            <tr className="border-b border-[color:var(--color-border)] text-[11px] font-semibold uppercase tracking-wider text-[color:var(--color-text-color)]">
              {columns.map((col) => (
                <th 
                  key={col.key} 
                  style={{ width: col.width }} 
                  className={cn(
                    "py-2 px-3",
                    col.align === 'right' && 'text-right',
                    col.align === 'center' && 'text-center',
                    col.className
                  )}
                >
                  {col.title}
                </th>
              ))}
              {isEditing && <th className="py-2 px-2 w-12 text-center" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-[color:var(--color-border)]/60">
            {value.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (isEditing ? 1 : 0)} className="py-5 px-3 text-center text-[13px] text-[color:var(--color-text-color)]">
                  {emptyText}
                </td>
              </tr>
            ) : (
              value.map((row, idx) => (
                <tr key={row.key || row.id || idx} className="hover:bg-[color:var(--color-muted)]/30 transition-colors">
                  {columns.map((col) => {
                    const cellVal = (row as any)[col.key]
                    return (
                      <td 
                        key={col.key} 
                        className={cn(
                          "py-2 px-3 align-middle",
                          col.align === 'right' && 'text-right',
                          col.align === 'center' && 'text-center',
                          col.className
                        )}
                      >
                        {isEditing && col.renderEdit
                          ? col.renderEdit(cellVal, row, (patch) => handleUpdate(idx, patch), idx)
                          : col.render
                          ? col.render(cellVal, row, idx)
                          : cellVal || '—'}
                      </td>
                    )
                  })}
                  {isEditing && (
                    <td className="py-2 px-2 text-center align-middle w-12">
                      {value.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRemove(idx)
                          }}
                          title="Hapus Item"
                        >
                          <Icon name="trash" size={13} />
                        </Button>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {summary && (
        <div className="flex justify-end pt-3 px-3">
          {summary}
        </div>
      )}
    </div>
  )
}

// ==========================================
// 10. FormViewFooter (Action Bar / Footer Dokumen)
// ==========================================
export interface FormViewFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  saveText?: string
  cancelText?: string
  onSave?: () => void
  onCancel?: () => void
  isSaving?: boolean
  left?: React.ReactNode
  sticky?: boolean
}

export const FormViewFooter = React.forwardRef<HTMLDivElement, FormViewFooterProps>(
  ({ 
    saveText = 'Simpan', 
    cancelText = 'Batal', 
    onSave, 
    onCancel, 
    isSaving = false, 
    left, 
    sticky = false,
    className, 
    children, 
    ...props 
  }, ref) => {
    const { width, requestCancel } = React.useContext(FormViewContext)

    const handleCancel = onCancel
      ? () => requestCancel(onCancel)
      : () => requestCancel(() => window.history.back())

    return (
      <div 
        ref={ref} 
        className={cn(
          "w-full bg-[color:var(--color-card)] border-t border-[color:var(--color-border)] px-6 py-4 flex items-center justify-between gap-4 z-10",
          sticky ? "sticky bottom-0 shadow-lg" : "",
          WIDTH_CLASS[width],
          className
        )} 
        {...props}
      >
        {children ? (
          <div className="flex items-center justify-end gap-3 w-full">
            {left && <div className="mr-auto">{left}</div>}
            {children}
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3">
              {left}
            </div>
            <div className="flex items-center gap-3 ml-auto">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={handleCancel}
                disabled={isSaving}
              >
                {cancelText}
              </Button>
              {onSave ? (
                <Button 
                  type="button" 
                  color="primary" 
                  onClick={onSave}
                  disabled={isSaving}
                  isLoading={isSaving}
                >
                  {isSaving ? 'Menyimpan...' : saveText}
                </Button>
              ) : (
                <Button 
                  type="submit" 
                  color="primary"
                  disabled={isSaving}
                  isLoading={isSaving}
                >
                  {isSaving ? 'Menyimpan...' : saveText}
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    )
  }
)
FormViewFooter.displayName = 'FormViewFooter'

export const FormView = Object.assign(FormViewRoot, {
  Head: FormViewHead,
  ActionBar: FormViewActionBar,
  Layout: FormViewLayout,
  Main: FormViewMain,
  Sidebar: FormViewSidebar,
  Section: FormViewSection,
  Field: FormViewField,
  Metrics: FormViewMetrics,
  List: FormList,
  Footer: FormViewFooter,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
})

// ==========================================
// 11. Backward Compatibility Aliases (DetailView -> FormView)
// ==========================================
export const DetailView = Object.assign(FormViewRoot, {
  Head: FormViewHead,
  ActionBar: FormViewActionBar,
  Layout: FormViewLayout,
  Main: FormViewMain,
  Sidebar: FormViewSidebar,
  Section: FormViewSection,
  Field: FormViewField,
  Metrics: FormViewMetrics,
  List: FormList,
  Footer: FormViewFooter,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
})
export const DetailViewHead = FormViewHead
export const DetailViewActionBar = FormViewActionBar
export const DetailViewMetrics = FormViewMetrics
export const DetailViewLayout = FormViewLayout
export const DetailViewSection = FormViewSection
export const DetailViewField = FormViewField
export const DetailViewFooter = FormViewFooter

