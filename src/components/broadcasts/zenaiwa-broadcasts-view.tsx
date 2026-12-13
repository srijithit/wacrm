'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  Eye,
  MailOpen,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Send,
} from 'lucide-react'
import { useTranslations } from 'next-intl'

import { GatedButton } from '@/components/ui/gated-button'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getBroadcastStatus } from '@/lib/broadcast-status'
import { cn } from '@/lib/utils'

export interface ZenaiwaBroadcastItem {
  id: string
  name: string
  template_name: string
  total_recipients: number
  delivered_count: number
  read_count: number
  status: string
  created_at: string
}

type StatusFilter = 'all' | 'sent' | 'sending' | 'scheduled' | 'draft'

export function ZenaiwaBroadcastsView({
  broadcasts,
  canCreate,
  gateReason,
  onCreate,
  onSelect,
}: {
  broadcasts: ZenaiwaBroadcastItem[]
  canCreate: boolean
  gateReason: string
  onCreate: () => void
  onSelect: (id: string) => void
}) {
  const t = useTranslations('Broadcasts.page')
  const tStatus = useTranslations('Broadcasts.status')
  const tZen = useTranslations('Broadcasts.zenaiwa')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const stats = useMemo(() => {
    const totalRecipients = broadcasts.reduce((sum, b) => sum + (b.total_recipients || 0), 0)
    const totalDelivered = broadcasts.reduce((sum, b) => sum + (b.delivered_count || 0), 0)
    const totalRead = broadcasts.reduce((sum, b) => sum + (b.read_count || 0), 0)
    const deliveredPct =
      totalRecipients > 0 ? Math.round((totalDelivered / totalRecipients) * 100) : 0
    const readPct =
      totalRecipients > 0 ? Math.round((totalRead / totalRecipients) * 100) : 0
    return {
      total: broadcasts.length,
      totalDelivered,
      totalRead,
      deliveredPct,
      readPct,
    }
  }, [broadcasts])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return broadcasts.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false
      if (!q) return true
      return (
        b.name.toLowerCase().includes(q) ||
        b.template_name.toLowerCase().includes(q)
      )
    })
  }, [broadcasts, search, statusFilter])

  const filterTabs: Array<{ id: StatusFilter; label: string }> = [
    { id: 'all', label: tZen('filterAll') },
    { id: 'sent', label: tStatus('sent') },
    { id: 'sending', label: tStatus('sending') },
    { id: 'scheduled', label: tStatus('scheduled') },
    { id: 'draft', label: tStatus('draft') },
  ]

  return (
    <div className="mx-auto max-w-[1360px] space-y-5">
      {/* Top 12-Col Bento Header + 3 KPI Stack */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-[20px] border border-[#cfe2ff]/80 bg-gradient-to-br from-[#f2f7ff] via-[#f8fbff] to-white p-6 shadow-xs lg:col-span-7 dark:border-border dark:from-card dark:to-card">
          <div>
            <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Link href="/dashboard" className="hover:text-foreground">
                {tZen('breadcrumbHome')}
              </Link>
              <span>›</span>
              <span className="font-medium text-foreground">
                {tZen('breadcrumbCurrent')}
              </span>
            </nav>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
              {tZen('heroTitle')}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
              {tZen('heroSubtitle')}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <GatedButton
              canAct={canCreate}
              gateReason={gateReason}
              onClick={onCreate}
              className="h-10 rounded-full bg-[#0179ff] px-5 text-xs font-semibold text-white hover:bg-[#0179ff]/90"
            >
              <Plus className="size-4" />
              {t('newBroadcast')}
            </GatedButton>
            <Button
              type="button"
              variant="outline"
              onClick={() => window.location.reload()}
              className="h-10 rounded-full border-border bg-card px-4 text-xs font-medium text-foreground"
            >
              <RefreshCw className="mr-1.5 size-3.5 text-muted-foreground" />
              {tZen('refreshBtn')}
            </Button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 lg:col-span-5">
          <div className="flex items-center justify-between rounded-[18px] border border-border bg-card px-5 py-4 shadow-xs">
            <div className="flex items-center gap-3.5">
              <span className="flex size-10 items-center justify-center rounded-[12px] bg-accent text-primary">
                <Send className="size-4" />
              </span>
              <div>
                <p className="text-[10px] font-bold tracking-[0.7px] text-muted-foreground uppercase">
                  {tZen('totalCampaigns')}
                </p>
                <p className="text-xs text-muted-foreground">{tZen('createdSuffix')}</p>
              </div>
            </div>
            <span className="text-xl font-bold text-foreground tabular-nums">
              {stats.total}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-[18px] border border-border bg-card px-5 py-4 shadow-xs">
            <div className="flex items-center gap-3.5">
              <span className="flex size-10 items-center justify-center rounded-[12px] bg-accent text-primary">
                <CheckCircle2 className="size-4" />
              </span>
              <div>
                <p className="text-[10px] font-bold tracking-[0.7px] text-muted-foreground uppercase">
                  {tZen('deliveredRate')}
                </p>
                <p className="text-xs text-muted-foreground">
                  {tZen('messagesCount', { count: stats.totalDelivered })}
                </p>
              </div>
            </div>
            <span className="text-xl font-bold text-primary tabular-nums">
              {stats.deliveredPct}%
            </span>
          </div>

          <div className="flex items-center justify-between rounded-[18px] border border-border bg-card px-5 py-4 shadow-xs">
            <div className="flex items-center gap-3.5">
              <span className="flex size-10 items-center justify-center rounded-[12px] bg-[#e8f2ff] text-[#0179ff] dark:bg-sky-950/60 dark:text-sky-300">
                <MailOpen className="size-4" />
              </span>
              <div>
                <p className="text-[10px] font-bold tracking-[0.7px] text-muted-foreground uppercase">
                  {tZen('readRate')}
                </p>
                <p className="text-xs text-muted-foreground">
                  {tZen('openedCount', { count: stats.totalRead })}
                </p>
              </div>
            </div>
            <span className="text-xl font-bold text-[#0179ff] tabular-nums dark:text-sky-300">
              {stats.readPct}%
            </span>
          </div>
        </div>
      </div>

      {/* Filter + Search Bar */}
      <div className="flex flex-col gap-3 rounded-[18px] border border-border bg-card p-3.5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tZen('searchPlaceholder')}
            className="h-9 rounded-full border-border bg-background/70 pl-9 text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-full border border-border bg-muted/40 p-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={cn(
                'rounded-full px-3.5 py-1 text-xs font-medium transition-colors',
                statusFilter === tab.id
                  ? 'bg-[#0179ff] font-semibold text-white shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State or Table */}
      {filtered.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-[20px] border border-border bg-card shadow-xs">
          <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-accent text-primary">
            <Radio className="size-6" />
          </span>
          <p className="text-sm font-semibold text-foreground">{t('noBroadcastsYet')}</p>
          <p className="mt-1 text-xs text-muted-foreground">{t('createFirst')}</p>
          <GatedButton
            canAct={canCreate}
            gateReason={gateReason}
            onClick={onCreate}
            className="mt-4 rounded-full bg-[#0179ff] px-5 text-xs font-semibold text-white hover:bg-[#0179ff]/90"
          >
            <Plus className="size-4" />
            {t('newBroadcast')}
          </GatedButton>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[18px] border border-border bg-card shadow-xs">
          <Table>
            <TableHeader>
              <TableRow className="border-border bg-[#f8fbfa] hover:bg-[#f8fbfa] dark:bg-muted/40">
                <TableHead className="text-[11px] font-bold tracking-[0.6px] text-muted-foreground uppercase">
                  {t('table.name')}
                </TableHead>
                <TableHead className="hidden text-[11px] font-bold tracking-[0.6px] text-muted-foreground uppercase md:table-cell">
                  {t('table.template')}
                </TableHead>
                <TableHead className="hidden text-right text-[11px] font-bold tracking-[0.6px] text-muted-foreground uppercase sm:table-cell">
                  {t('table.recipients')}
                </TableHead>
                <TableHead className="hidden text-[11px] font-bold tracking-[0.6px] text-muted-foreground uppercase lg:table-cell">
                  {t('table.delivery')}
                </TableHead>
                <TableHead className="hidden text-[11px] font-bold tracking-[0.6px] text-muted-foreground uppercase lg:table-cell">
                  {t('table.read')}
                </TableHead>
                <TableHead className="text-[11px] font-bold tracking-[0.6px] text-muted-foreground uppercase">
                  {t('table.status')}
                </TableHead>
                <TableHead className="hidden text-[11px] font-bold tracking-[0.6px] text-muted-foreground uppercase sm:table-cell">
                  {t('table.date')}
                </TableHead>
                <TableHead className="w-14 text-right text-[11px] font-bold tracking-[0.6px] text-muted-foreground uppercase">
                  {tZen('actionsCol')}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((broadcast) => {
                const status = getBroadcastStatus(broadcast.status)
                const delPct =
                  broadcast.total_recipients > 0
                    ? Math.round((broadcast.delivered_count / broadcast.total_recipients) * 100)
                    : 0
                const readPct =
                  broadcast.total_recipients > 0
                    ? Math.round((broadcast.read_count / broadcast.total_recipients) * 100)
                    : 0
                return (
                  <TableRow
                    key={broadcast.id}
                    className="cursor-pointer border-border/70 transition-colors hover:bg-accent/25"
                    onClick={() => onSelect(broadcast.id)}
                  >
                    <TableCell className="font-semibold text-foreground">
                      {broadcast.name}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className="inline-flex rounded-full border border-[#bde5dd] bg-accent/70 px-2.5 py-0.5 font-mono text-[11px] font-medium text-primary dark:border-primary/40">
                        {broadcast.template_name}
                      </span>
                    </TableCell>
                    <TableCell className="hidden text-right font-semibold text-foreground tabular-nums sm:table-cell">
                      {broadcast.total_recipients}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div className="w-24 space-y-1">
                        <span className="text-xs font-semibold text-primary tabular-nums">
                          {delPct}%
                        </span>
                        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${Math.min(100, delPct)}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div className="w-24 space-y-1">
                        <span className="text-xs font-semibold text-[#0179ff] tabular-nums dark:text-sky-300">
                          {readPct}%
                        </span>
                        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-[#0179ff]"
                            style={{ width: `${Math.min(100, readPct)}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                          status.classes,
                        )}
                      >
                        {status.pulse && (
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-400 opacity-75" />
                            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-yellow-400" />
                          </span>
                        )}
                        {tStatus(status.label)}
                      </span>
                    </TableCell>
                    <TableCell className="hidden text-xs text-muted-foreground sm:table-cell">
                      {new Date(broadcast.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        title={tZen('viewAction')}
                        onClick={(e) => {
                          e.stopPropagation()
                          onSelect(broadcast.id)
                        }}
                        className="rounded-lg text-muted-foreground hover:text-primary"
                      >
                        <Eye className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
