import * as React from 'react'
import { Card, CardContent } from './card'
import { Heading } from './heading'
import { Badge } from './badge'
import { Button } from './button'
import { Icon } from '../../lib/icon'
import { Modal, ModalBody, ModalFooter } from './modal'
import { Input } from './input'
import { Checkbox } from './form'
import { cn } from '../../lib/utils'

// ============================================================
// HELPER ICON & CATEGORY MAP
// ============================================================

export const SERVICE_CATEGORY_META: Record<
  string,
  { label: string; icon: string; color: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'info' }
> = {
  container: { label: 'Container Cloud', icon: 'layers', color: 'info' },
  database_pg: { label: 'PostgreSQL', icon: 'database', color: 'primary' },
  database_mysql: { label: 'MySQL', icon: 'database', color: 'warning' },
  database: { label: 'Database', icon: 'database', color: 'primary' },
  storage_s3: { label: 'Object Storage', icon: 'hard-drive', color: 'accent' },
  domain: { label: 'Domain', icon: 'globe', color: 'success' },
  email_smtp: { label: 'Mail Server', icon: 'mail', color: 'secondary' },
  hosting: { label: 'Web Hosting', icon: 'server', color: 'primary' },
  vps: { label: 'Cloud VPS', icon: 'cpu', color: 'primary' },
  ai: { label: 'AI Inference', icon: 'sparkles', color: 'accent' },
}

export function getCategoryMeta(cat: string) {
  return (
    SERVICE_CATEGORY_META[cat] || {
      label: cat.charAt(0).toUpperCase() + cat.slice(1),
      icon: 'box',
      color: 'primary',
    }
  )
}

// ============================================================
// PROJECT GROUP CARD
// ============================================================

export interface ProjectGroupCardProps {
  id: string
  name: string
  description?: string | null
  status: string
  servicesCount: number
  categories?: string[]
  totalPriceCredit: number
  createdAt?: string
  onViewDetails?: () => void
  onAssignServices?: () => void
  onDelete?: () => void
  className?: string
}

export const ProjectGroupCard: React.FC<ProjectGroupCardProps> = ({
  id,
  name,
  description,
  status,
  servicesCount,
  categories = [],
  totalPriceCredit,
  createdAt,
  onViewDetails,
  onAssignServices,
  onDelete,
  className,
}) => {
  return (
    <Card
      data-project-id={id}
      className={cn(
        'group flex flex-col justify-between transition-all duration-200 border-border hover:border-primary/50 hover:shadow-md',
        className,
      )}
    >
      <CardContent className="p-5 flex flex-col h-full justify-between gap-4">
        {/* Top Header */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary border border-primary/20 shrink-0">
                <Icon name="layers" size="md" />
              </div>
              <div className="flex flex-col min-w-0">
                <Heading
                  level="h3"
                  className="font-bold truncate text-foreground group-hover:text-primary transition-colors cursor-pointer text-base"
                  onClick={onViewDetails}
                >
                  {name}
                </Heading>
                {createdAt && (
                  <span className="text-xs text-muted-foreground">
                    Dibuat {new Date(createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                )}
              </div>
            </div>

            <Badge color={status === 'active' ? 'success' : 'muted'} variant="soft" size="sm">
              {status === 'active' ? 'Aktif' : 'Arsip'}
            </Badge>
          </div>

          {description && (
            <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* Stack Composition Badges */}
        <div className="flex flex-col gap-2 pt-2 border-t border-border/50">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
              Komposisi Stack
            </span>
            <span className="text-xs font-semibold text-foreground">
              {servicesCount} Layanan
            </span>
          </div>
          {categories.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => {
                const meta = getCategoryMeta(cat)
                return (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium bg-muted text-foreground border border-border"
                  >
                    <Icon name={meta.icon} size="xs" className="text-primary" />
                    <span>{meta.label}</span>
                  </span>
                )
              })}
            </div>
          ) : (
            <p className="text-xs italic text-muted-foreground/80">
              Belum ada layanan yang ditugaskan ke proyek ini.
            </p>
          )}
        </div>

        {/* Bottom Metrik & Actions */}
        <div className="pt-3 border-t border-border/50 flex items-center justify-between gap-2 mt-auto">
          <div className="flex flex-col">
            <span className="text-[11px] text-muted-foreground">Total Burn / Siklus</span>
            <span className="text-sm font-bold text-foreground">
              {totalPriceCredit.toLocaleString('id-ID')} <span className="text-xs font-normal text-muted-foreground">Credits</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onAssignServices && (
              <Button
                variant="outline"
                size="sm"
                icon="plus"
                onClick={onAssignServices}
                title="Kelola layanan di proyek ini"
              >
                Kelola
              </Button>
            )}
            {onViewDetails && (
              <Button
                variant="primary"
                size="sm"
                onClick={onViewDetails}
              >
                Buka Stack
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                icon="trash"
                className="text-danger hover:bg-danger/10 hover:text-danger"
                onClick={onDelete}
                title="Hapus proyek ini"
              />
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ============================================================
// ASSIGN SERVICES MODAL
// ============================================================

export interface AssignableServiceItem {
  id: string
  name: string
  category: string
  price_credit: number
  status: string
  isAssigned: boolean
}

export interface AssignProjectModalProps {
  isOpen: boolean
  onClose: () => void
  projectName: string
  availableServices: AssignableServiceItem[]
  onSave: (selectedServiceIds: string[]) => Promise<void> | void
  isLoading?: boolean
}

export const AssignProjectModal: React.FC<AssignProjectModalProps> = ({
  isOpen,
  onClose,
  projectName,
  availableServices,
  onSave,
  isLoading = false,
}) => {
  const [selectedIds, setSelectedIds] = React.useState<string[]>([])
  const [search, setSearch] = React.useState('')

  React.useEffect(() => {
    if (isOpen) {
      // Inisialisasi dengan subscription yang memang sudah ter-assign
      setSelectedIds(availableServices.filter((s) => s.isAssigned).map((s) => s.id))
      setSearch('')
    }
  }, [isOpen, availableServices])

  const filteredServices = React.useMemo(() => {
    if (!search.trim()) return availableServices
    const q = search.toLowerCase()
    return availableServices.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q),
    )
  }, [availableServices, search])

  const handleToggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleSelectAll = () => {
    setSelectedIds(filteredServices.map((s) => s.id))
  }

  const handleClearAll = () => {
    setSelectedIds([])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSave(selectedIds)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <Icon name="layers" size="sm" className="text-primary" />
          <span>Kelola Layanan: {projectName}</span>
        </div>
      }
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit}>
        <ModalBody className="flex flex-col gap-4 py-3">
          <p className="text-xs text-muted-foreground leading-relaxed">
            Pilih layanan apa saja yang tergabung dalam grup proyek ini. Layanan yang dipilih akan diagregasikan konsumsi token dan status keseluruhannya.
          </p>

          {/* Search bar */}
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <Input
                placeholder="Cari nama layanan atau kategori..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                icon="search"
                size="sm"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSelectAll}
            >
              Pilih Semua
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClearAll}
            >
              Reset
            </Button>
          </div>

          {/* Services Checklist */}
          <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
            {filteredServices.length > 0 ? (
              filteredServices.map((service) => {
                const isChecked = selectedIds.includes(service.id)
                const meta = getCategoryMeta(service.category)
                return (
                  <div
                    key={service.id}
                    onClick={() => handleToggle(service.id)}
                    className={cn(
                      'flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer',
                      isChecked
                        ? 'border-primary/50 bg-primary/5'
                        : 'border-border bg-card hover:border-border/80',
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Checkbox
                        checked={isChecked}
                        onChange={() => {}} // handled by parent onClick
                      />
                      <div className="flex items-center justify-center w-8 h-8 rounded-md bg-muted text-primary shrink-0">
                        <Icon name={meta.icon} size="sm" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-semibold text-foreground truncate">
                          {service.name}
                        </span>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{meta.label}</span>
                          <span>•</span>
                          <span className="font-mono text-[11px]">{service.id.slice(0, 8)}...</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-semibold text-foreground">
                        {service.price_credit.toLocaleString('id-ID')} Credits
                      </span>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                <Icon name="inbox" size="lg" className="mb-2 opacity-50" />
                <p className="text-sm">Tidak ada layanan yang ditemukan.</p>
              </div>
            )}
          </div>
        </ModalBody>

        <ModalFooter className="flex items-center justify-between gap-3 pt-3 border-t border-border">
          <span className="text-xs text-muted-foreground">
            {selectedIds.length} layanan terpilih
          </span>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={isLoading}>
              Batal
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isLoading}>
              Simpan Perubahan
            </Button>
          </div>
        </ModalFooter>
      </form>
    </Modal>
  )
}
