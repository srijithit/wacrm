'use client'

import { useMemo, useState } from 'react'
import {
  AlertCircle,
  Eye,
  FileText,
  ImageOff,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Video,
} from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { templateStatusConfig } from '@/lib/template-status'
import { cn } from '@/lib/utils'
import { extractVariableIndices } from '@/lib/whatsapp/template-validators'
import type { MessageTemplate } from '@/types'

type StatusFilter = 'all' | 'approved' | 'pending' | 'issues'
type CategoryFilter = 'all' | 'Marketing' | 'Utility' | 'Authentication'

const CATEGORY_BADGE_CLASS: Record<string, string> = {
  Marketing: 'border-[#cfe2ff] bg-[#e8f2ff] text-[#0179ff] dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  Utility: 'border-[#bde5dd] bg-accent text-primary dark:border-primary/40',
  Authentication: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200',
}

function HeaderMediaPreview({
  template,
  noMediaLabel,
}: {
  template: MessageTemplate
  noMediaLabel: string
}) {
  if (template.header_type === 'image' && template.header_media_url) {
    return (
      <div className="h-32 w-full overflow-hidden rounded-[12px] border border-border bg-muted/30">
        <img
          src={template.header_media_url}
          alt={template.name}
          className="h-full w-full object-cover"
        />
      </div>
    )
  }

  if (template.header_type === 'video' || template.header_type === 'document') {
    const Icon = template.header_type === 'video' ? Video : FileText
    return (
      <div className="flex h-32 w-full flex-col items-center justify-center gap-1.5 rounded-[12px] border border-border bg-[#f6fbfa] text-primary dark:bg-muted/30">
        <Icon className="size-6" />
        <span className="text-[11px] font-semibold uppercase">{template.header_type}</span>
      </div>
    )
  }

  return (
    <div className="flex h-32 w-full flex-col items-center justify-center gap-1.5 rounded-[12px] border border-dashed border-border bg-[#fbfdfd] text-muted-foreground dark:bg-muted/20">
      <ImageOff className="size-5 opacity-60" />
      <span className="text-[11px] font-medium">{noMediaLabel}</span>
    </div>
  )
}

export function ZenaiwaTemplatesGrid({
  templates,
  syncing,
  deletingId,
  categoryLabel,
  onSyncFromMeta,
  onRefresh,
  onCreate,
  onEdit,
  onDelete,
}: {
  templates: MessageTemplate[]
  syncing: boolean
  deletingId: string | null
  categoryLabel: (category: string) => string
  onSyncFromMeta: () => void
  onRefresh: () => void
  onCreate: () => void
  onEdit: (template: MessageTemplate) => void
  onDelete: (template: MessageTemplate) => void
}) {
  const t = useTranslations('Settings.templates')
  const tZen = useTranslations('Settings.templates.zenaiwa')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all')
  const [previewTemplate, setPreviewTemplate] = useState<MessageTemplate | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return templates.filter((tpl) => {
      const status = (tpl.status || 'DRAFT').toUpperCase()
      if (statusFilter === 'approved' && status !== 'APPROVED') return false
      if (statusFilter === 'pending' && status !== 'PENDING' && status !== 'IN_APPEAL') return false
      if (statusFilter === 'issues' && status !== 'REJECTED' && status !== 'PAUSED' && status !== 'DISABLED') return false
      if (categoryFilter !== 'all' && tpl.category !== categoryFilter) return false
      if (!q) return true
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.body_text.toLowerCase().includes(q) ||
        (tpl.language?.toLowerCase().includes(q) ?? false)
      )
    })
  }, [templates, search, statusFilter, categoryFilter])

  const statusTabs: Array<{ id: StatusFilter; label: string }> = [
    { id: 'all', label: tZen('statusAll') },
    { id: 'approved', label: tZen('statusApproved') },
    { id: 'pending', label: tZen('statusInReview') },
    { id: 'issues', label: tZen('statusIssues') },
  ]

  const categoryChips: Array<{ id: CategoryFilter; label: string }> = [
    { id: 'all', label: tZen('catAll') },
    { id: 'Marketing', label: categoryLabel('Marketing') },
    { id: 'Utility', label: categoryLabel('Utility') },
    { id: 'Authentication', label: categoryLabel('Authentication') },
  ]

  return (
    <div className="space-y-4">
      {/* Top Hero Banner */}
      <div className="rounded-[20px] border border-[#cfe2ff]/80 bg-gradient-to-br from-[#f2f7ff] via-[#f8fbff] to-white p-6 shadow-xs dark:border-border dark:from-card dark:to-card">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bde5dd] bg-accent px-3 py-1 text-[11px] font-semibold text-primary dark:border-primary/40">
          <span className="size-1.5 rounded-full bg-primary" />
          {tZen('countBadge', { count: templates.length })}
        </span>
        <h2 className="mt-2.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          {tZen('heroTitle')}
        </h2>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          {tZen('heroDesc')}
        </p>
      </div>

      {/* Template Actions Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-border bg-card px-5 py-3.5 shadow-xs">
        <span className="text-sm font-bold text-foreground">{tZen('actionsLabel')}</span>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSyncFromMeta}
            disabled={syncing}
            title={t('syncTitle')}
            className="h-9 rounded-[12px] border-[#cfe2ff] bg-[#f4f8ff] px-3.5 text-xs font-semibold text-[#0179ff] hover:bg-[#e8f2ff] dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300"
          >
            <RefreshCw className={cn('mr-1.5 size-3.5', syncing && 'animate-spin')} />
            {syncing ? t('syncing') : tZen('syncMetaBtn')}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            className="h-9 rounded-[12px] border-border px-3.5 text-xs font-medium"
          >
            <RefreshCw className="mr-1.5 size-3.5 text-muted-foreground" />
            {tZen('refreshBtn')}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onCreate}
            className="h-9 rounded-[12px] bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="mr-1.5 size-3.5" />
            {tZen('createBtn')}
          </Button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3 rounded-[18px] border border-border bg-card p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex items-center flex-1">
            <Search className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tZen('searchPlaceholder')}
              className="h-9 rounded-full border-border bg-background/70 pr-24 pl-9 text-sm"
            />
            <span className="pointer-events-none absolute right-3 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
              {tZen('shownCount', { count: filtered.length })}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-full border border-border bg-muted/40 p-1">
            {statusTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-medium transition-colors',
                  statusFilter === tab.id
                    ? 'bg-primary font-semibold text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categoryChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setCategoryFilter(chip.id)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                categoryFilter === chip.id
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background/70 text-muted-foreground hover:text-foreground',
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-[20px] border border-border bg-card py-14 text-center shadow-xs">
          <p className="text-sm font-semibold text-foreground">{t('noTemplates')}</p>
          <p className="mt-1 text-xs text-muted-foreground">{t('createFirst')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((template) => {
            const statusKey = template.status || 'DRAFT'
            const status = templateStatusConfig[statusKey]
            const varCount = extractVariableIndices(template.body_text).length
            return (
              <article
                key={template.id}
                className="flex flex-col justify-between gap-3.5 rounded-[18px] border border-border bg-card p-5 shadow-xs transition-colors hover:border-[#bde5dd]"
              >
                <div className="space-y-3">
                  <HeaderMediaPreview template={template} noMediaLabel={tZen('noMedia')} />

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      className={cn(
                        'rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase',
                        CATEGORY_BADGE_CLASS[template.category] ?? 'border-border bg-muted text-muted-foreground',
                      )}
                    >
                      {categoryLabel(template.category)}
                    </Badge>
                    {varCount > 0 && (
                      <span className="inline-flex items-center rounded-full border border-[#bde5dd] bg-accent/60 px-2 py-0.5 text-[10px] font-bold text-primary">
                        {tZen('varsBadge', { count: varCount })}
                      </span>
                    )}
                    <Badge className={cn('ml-auto rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase', status.classes)}>
                      {status.label}
                    </Badge>
                  </div>

                  <div>
                    <h3 className="truncate text-base font-bold text-foreground">
                      {template.name}
                    </h3>
                    <p className="truncate font-mono text-xs text-muted-foreground">
                      {tZen('keyPrefix')} {template.name}
                      {template.language ? ` · ${template.language}` : ''}
                    </p>
                  </div>

                  <div className="rounded-[14px] border border-[#dce8e6] bg-[#edf6f4] p-3.5 text-xs leading-relaxed text-foreground dark:border-border dark:bg-accent/25">
                    {template.header_type === 'text' && template.header_content && (
                      <p className="mb-1 font-bold text-foreground">{template.header_content}</p>
                    )}
                    <p className="line-clamp-4 whitespace-pre-wrap">{template.body_text}</p>
                    {template.footer_text && (
                      <p className="mt-1.5 text-[11px] text-muted-foreground">{template.footer_text}</p>
                    )}
                  </div>

                  {template.buttons && template.buttons.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {template.buttons.slice(0, 3).map((btn, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center rounded-full border border-[#bde5dd] bg-accent/60 px-2.5 py-0.5 text-[11px] font-medium text-primary"
                        >
                          {btn.text}
                        </span>
                      ))}
                    </div>
                  )}

                  {(template.rejection_reason || template.submission_error) && (
                    <div className="flex items-start gap-1.5 rounded-[12px] border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                      <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                      <span>{template.rejection_reason || template.submission_error}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setPreviewTemplate(template)}
                    className="h-8 rounded-[10px] bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    <Eye className="mr-1.5 size-3.5" />
                    {tZen('viewBtn')}
                  </Button>

                  <div className="flex items-center gap-1">
                    {statusKey === 'APPROVED' && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onEdit(template)}
                        title={t('editTitle')}
                        aria-label={t('editLabel')}
                        className="rounded-lg text-muted-foreground hover:bg-accent hover:text-primary"
                      >
                        <Pencil className="size-4" />
                      </Button>
                    )}
                    {(statusKey === 'REJECTED' || statusKey === 'PAUSED') && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onEdit(template)}
                        title={t('resubmitTitle')}
                        aria-label={t('resubmitLabel')}
                        className="rounded-lg text-muted-foreground hover:bg-accent hover:text-primary"
                      >
                        <RotateCcw className="size-4" />
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(template)}
                      disabled={deletingId === template.id}
                      aria-label={
                        template.meta_template_id
                          ? t('deleteMetaLocallyAria')
                          : t('deleteLocallyAria')
                      }
                      title={
                        template.meta_template_id
                          ? t('deleteMetaLocallyTitle')
                          : t('deleteLocallyTitle')
                      }
                      className="rounded-lg text-destructive hover:bg-destructive/10"
                    >
                      {deletingId === template.id ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Trash2 className="size-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Template Quick Preview Modal */}
      <Dialog
        open={previewTemplate !== null}
        onOpenChange={(open) => {
          if (!open) setPreviewTemplate(null)
        }}
      >
        <DialogContent className="border-border bg-card sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{tZen('previewTitle')}</DialogTitle>
          </DialogHeader>
          {previewTemplate && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-base font-bold text-foreground">{previewTemplate.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {categoryLabel(previewTemplate.category)} · {previewTemplate.language || 'en_US'}
                  </p>
                </div>
                <Badge className={cn('border text-xs uppercase', templateStatusConfig[previewTemplate.status || 'DRAFT'].classes)}>
                  {templateStatusConfig[previewTemplate.status || 'DRAFT'].label}
                </Badge>
              </div>
              <HeaderMediaPreview template={previewTemplate} noMediaLabel={tZen('noMedia')} />
              <div className="rounded-[16px] border border-[#dce8e6] bg-[#edf6f4] p-4 text-sm leading-relaxed text-foreground dark:border-border dark:bg-accent/25">
                {previewTemplate.header_type === 'text' && previewTemplate.header_content && (
                  <p className="mb-1.5 font-bold">{previewTemplate.header_content}</p>
                )}
                <p className="whitespace-pre-wrap">{previewTemplate.body_text}</p>
                {previewTemplate.footer_text && (
                  <p className="mt-2 text-xs text-muted-foreground">{previewTemplate.footer_text}</p>
                )}
              </div>
              {previewTemplate.buttons && previewTemplate.buttons.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {previewTemplate.buttons.map((b, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center rounded-full border border-[#bde5dd] bg-accent px-3 py-1 text-xs font-semibold text-primary"
                    >
                      {b.text}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewTemplate(null)} className="rounded-[12px]">
              {tZen('closeBtn')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
