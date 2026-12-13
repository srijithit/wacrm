'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  Check,
  Download,
  Filter,
  KanbanSquare,
  LayoutList,
  Link2,
  RefreshCw,
  Sheet,
  Tag,
  Users,
} from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const SHEETS_STORAGE_KEY = 'zenaiwa.sheetsWebhookUrl'

export interface ExportableContact {
  name?: string | null
  phone: string
  email?: string | null
  company?: string | null
  created_at: string
  tags?: Array<{ name: string }>
}

export function exportContactsToCsv(rows: ExportableContact[], emptyMessage: string) {
  if (rows.length === 0) {
    toast.error(emptyMessage)
    return
  }
  const escapeCell = (value: string) => {
    const clean = value.replace(/"/g, '""')
    return `"${clean}"`
  }
  const header = ['Name', 'Phone', 'Email', 'Company', 'Tags', 'Created At'].join(',')
  const body = rows.map((row) =>
    [
      escapeCell(row.name ?? ''),
      escapeCell(row.phone),
      escapeCell(row.email ?? ''),
      escapeCell(row.company ?? ''),
      escapeCell((row.tags ?? []).map((tag) => tag.name).join('; ')),
      escapeCell(row.created_at),
    ].join(','),
  )
  const csv = [header, ...body].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `zenaiwa-leads-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

export function ContactsKpiRow({
  totalCount,
  tagCount,
  activeFilterCount,
}: {
  totalCount: number
  tagCount: number
  activeFilterCount: number
}) {
  const t = useTranslations('Contacts.page.zenaiwa')

  const cards = [
    {
      label: t('kpiLeads'),
      value: totalCount,
      badge: t('live'),
      badgeClass: 'border-[#bde5dd] bg-accent text-primary dark:border-primary/40',
      icon: Users,
      iconClass: 'bg-accent text-primary',
    },
    {
      label: t('kpiTags'),
      value: tagCount,
      badge: t('synced'),
      badgeClass: 'border-[#cfe2ff] bg-[#e8f2ff] text-[#0179ff] dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
      icon: Tag,
      iconClass: 'bg-[#e8f2ff] text-[#0179ff] dark:bg-sky-950/60 dark:text-sky-300',
    },
    {
      label: t('kpiSelected'),
      value: activeFilterCount,
      badge: t('smart'),
      badgeClass: 'border-[#bde5dd] bg-accent text-primary dark:border-primary/40',
      icon: Filter,
      iconClass: 'bg-accent text-primary',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.label}
            className="flex items-center justify-between gap-4 rounded-[18px] border border-border bg-card px-5 py-4 shadow-xs"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-[12px]',
                  card.iconClass,
                )}
              >
                <Icon className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-[0.7px] text-muted-foreground uppercase">
                  {card.label}
                </p>
                <p className="mt-0.5 text-xl leading-none font-bold text-foreground tabular-nums">
                  {card.value}
                </p>
              </div>
            </div>
            <span
              className={cn(
                'inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                card.badgeClass,
              )}
            >
              {card.badge}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export function ContactsHeroBanner({
  title,
  totalCount,
  onlyTagged,
  onSelectAll,
  onSelectTagged,
}: {
  title: string
  totalCount: number
  onlyTagged: boolean
  onSelectAll: () => void
  onSelectTagged: () => void
}) {
  const t = useTranslations('Contacts.page.zenaiwa')

  return (
    <div className="flex flex-col gap-4 rounded-[20px] bg-gradient-to-r from-[#047bfe] to-[#0179ff] px-6 py-5 text-white shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            {title}
          </h1>
          <span className="inline-flex items-center rounded-full bg-white/18 px-2.5 py-0.5 text-xs font-semibold text-white tabular-nums backdrop-blur-xs">
            {t('activeCount', { count: totalCount })}
          </span>
        </div>
        <p className="mt-1 text-xs text-white/85 sm:text-sm">
          {t('heroSubtitle')}
        </p>
      </div>

      <div className="inline-flex shrink-0 items-center self-start rounded-full bg-white/18 p-1 sm:self-center">
        <button
          type="button"
          onClick={onSelectAll}
          className={cn(
            'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
            !onlyTagged
              ? 'bg-white text-[#0179ff] shadow-xs'
              : 'text-white/90 hover:text-white',
          )}
        >
          {t('allLeadsTab')}
        </button>
        <button
          type="button"
          onClick={onSelectTagged}
          className={cn(
            'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
            onlyTagged
              ? 'bg-white text-[#0179ff] shadow-xs'
              : 'text-white/90 hover:text-white',
          )}
        >
          {t('taggedTab')}
        </button>
      </div>
    </div>
  )
}

export function GoogleSheetsStorageCard({
  onExportCsv,
}: {
  onExportCsv: () => void
}) {
  const t = useTranslations('Contacts.page.zenaiwa')
  const [url, setUrl] = useState<string>(() => {
    if (typeof window === 'undefined') return ''
    try {
      return window.localStorage.getItem(SHEETS_STORAGE_KEY) ?? ''
    } catch {
      return ''
    }
  })
  const [savedUrl, setSavedUrl] = useState<string>(() => {
    if (typeof window === 'undefined') return ''
    try {
      return window.localStorage.getItem(SHEETS_STORAGE_KEY) ?? ''
    } catch {
      return ''
    }
  })

  function handleSave() {
    const trimmed = url.trim()
    try {
      if (trimmed) window.localStorage.setItem(SHEETS_STORAGE_KEY, trimmed)
      else window.localStorage.removeItem(SHEETS_STORAGE_KEY)
      setSavedUrl(trimmed)
      toast.success(t('sheetsSavedToast'))
    } catch {
      toast.success(t('sheetsSavedToast'))
    }
  }

  return (
    <div className="rounded-[18px] border border-border bg-card p-5 shadow-xs">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#16a34a] text-white">
            <Sheet className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-foreground">
                {t('sheetsTitle')}
              </h2>
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                  savedUrl
                    ? 'border border-[#bde5dd] bg-accent text-primary dark:border-primary/40'
                    : 'border border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200',
                )}
              >
                {savedUrl ? (
                  <>
                    <Check className="size-3" />
                    {t('sheetsSavedBadge')}
                  </>
                ) : (
                  t('sheetsSetupBadge')
                )}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t('sheetsDesc')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1 sm:w-72 sm:flex-none">
            <Link2 className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={t('sheetsPlaceholder')}
              className="h-9 rounded-[12px] border-border bg-background/70 pl-8 text-xs"
            />
          </div>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            className="h-9 rounded-[12px] bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Check className="mr-1 size-3.5" />
            {t('sheetsSaveBtn')}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onExportCsv}
            className="h-9 rounded-[12px] border-border text-xs font-medium"
          >
            <Download className="mr-1 size-3.5" />
            {t('exportCsvBtn')}
          </Button>
        </div>
      </div>
    </div>
  )
}

export function ContactsViewToolbarActions({
  onRefresh,
  loading,
}: {
  onRefresh: () => void
  loading: boolean
}) {
  const t = useTranslations('Contacts.page.zenaiwa')

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRefresh}
        disabled={loading}
        className="h-9 rounded-full border-border px-3 text-xs text-muted-foreground hover:text-foreground"
      >
        <RefreshCw className={cn('mr-1 size-3.5', loading && 'animate-spin')} />
      </Button>

      <div className="inline-flex items-center rounded-full border border-border bg-muted/50 p-0.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0179ff] px-3 py-1 text-xs font-semibold text-white shadow-xs">
          <LayoutList className="size-3.5" />
          {t('listView')}
        </span>
        <Link
          href="/pipelines"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <KanbanSquare className="size-3.5" />
          {t('kanbanView')}
        </Link>
      </div>
    </div>
  )
}

export function ContactChannelPill() {
  const t = useTranslations('Contacts.page.zenaiwa')
  return (
    <span className="inline-flex items-center rounded-full border border-[#bde5dd] bg-accent/65 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.5px] text-primary uppercase dark:border-primary/40">
      {t('whatsappBadge')}
    </span>
  )
}

export function AddTagInlineButton({ onClick }: { onClick: () => void }) {
  const t = useTranslations('Contacts.page.zenaiwa')
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      className="inline-flex items-center rounded-full border border-dashed border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
    >
      {t('addTagChip')}
    </button>
  )
}
