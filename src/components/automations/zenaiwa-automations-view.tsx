'use client'

import { useMemo, useState, type ComponentType, type ReactNode } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  MessageSquare,
  Plus,
  Search,
  Send,
  Sparkles,
  Tag,
  Zap,
} from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export interface ZenaiwaAutomationSummary {
  id: string
  name: string
  description?: string | null
  trigger_type: string
  is_active: boolean
  execution_count: number
}

export interface ZenaiwaBlueprintCard {
  slug: string
  name: string
  description: string
  icon: ComponentType<{ className?: string }>
}

type StatusFilter = 'all' | 'active' | 'paused'

export function ZenaiwaAutomationsView({
  automations,
  blueprints,
  showTemplates,
  onCreateNew,
  onStartTemplate,
  renderAutomationCard,
}: {
  automations: ZenaiwaAutomationSummary[]
  blueprints: ZenaiwaBlueprintCard[]
  showTemplates: boolean
  onCreateNew: () => void
  onStartTemplate: (slug: string) => void
  renderAutomationCard: (id: string) => ReactNode
}) {
  const t = useTranslations('Automations.list')
  const tZen = useTranslations('Automations.zenaiwa')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const stats = useMemo(() => {
    const executions = automations.reduce((sum, a) => sum + (a.execution_count || 0), 0)
    const active = automations.filter((a) => a.is_active).length
    const paused = automations.length - active
    return {
      total: automations.length,
      active,
      paused,
      executions,
    }
  }, [automations])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return automations.filter((a) => {
      if (statusFilter === 'active' && !a.is_active) return false
      if (statusFilter === 'paused' && a.is_active) return false
      if (!q) return true
      return (
        a.name.toLowerCase().includes(q) ||
        (a.description?.toLowerCase().includes(q) ?? false) ||
        a.trigger_type.toLowerCase().includes(q)
      )
    })
  }, [automations, search, statusFilter])

  return (
    <div className="space-y-5">
      {/* 3-Metric Summary Strip */}
      <div className="overflow-hidden rounded-[20px] border border-border bg-card shadow-xs">
        <div className="grid grid-cols-1 divide-y divide-border bg-[#fbfdfd] sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:bg-muted/20">
          <div className="flex items-center gap-3.5 px-6 py-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e8f2ff] text-[#0179ff] dark:bg-sky-950/60 dark:text-sky-300">
              <Zap className="size-4" />
            </span>
            <div>
              <p className="text-lg leading-none font-bold text-foreground tabular-nums">
                {stats.executions}
              </p>
              <p className="mt-1 text-[10px] font-bold tracking-[0.7px] text-muted-foreground uppercase">
                {tZen('totalExecutions')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 px-6 py-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
              <CheckCircle2 className="size-4" />
            </span>
            <div>
              <p className="text-lg leading-none font-bold text-foreground tabular-nums">
                {stats.active}
              </p>
              <p className="mt-1 text-[10px] font-bold tracking-[0.7px] text-muted-foreground uppercase">
                {tZen('activeWorkflows')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 px-6 py-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e8f2ff] text-[#0179ff] dark:bg-sky-950/60 dark:text-sky-300">
              <Tag className="size-4" />
            </span>
            <div>
              <p className="text-lg leading-none font-bold text-foreground tabular-nums">
                {blueprints.length}
              </p>
              <p className="mt-1 text-[10px] font-bold tracking-[0.7px] text-muted-foreground uppercase">
                {tZen('blueprintsMetric')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main 12-Col Split: Workflows (7) + Quick-Start Blueprints (5) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className={cn('space-y-4', showTemplates ? 'lg:col-span-7' : 'lg:col-span-12')}>
          <div className="flex flex-col gap-3 rounded-[18px] border border-border bg-card p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tZen('searchPlaceholder')}
                className="h-9 rounded-full border-border bg-background/70 pl-9 text-sm"
              />
            </div>

            <div className="inline-flex items-center self-start rounded-full border border-border bg-muted/40 p-0.5 sm:self-center">
              {(
                [
                  { id: 'all', label: tZen('filterAll', { count: stats.total }) },
                  { id: 'active', label: tZen('filterActive', { count: stats.active }) },
                  { id: 'paused', label: tZen('filterPaused', { count: stats.paused }) },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-medium transition-colors',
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

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[20px] border border-border bg-card px-6 py-14 text-center shadow-xs">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-[12px] border border-border bg-muted/40 text-muted-foreground">
                  <MessageSquare className="size-4" />
                </span>
                <span className="h-px w-5 bg-border" />
                <span className="flex size-12 items-center justify-center rounded-[14px] border border-[#cfe2ff] bg-[#e8f2ff] text-[#0179ff] dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                  <Zap className="size-5" />
                </span>
                <span className="h-px w-5 bg-border" />
                <span className="flex size-10 items-center justify-center rounded-[12px] border border-[#bde5dd] bg-accent text-primary">
                  <Send className="size-4" />
                </span>
              </div>
              <p className="mt-4 text-sm font-bold text-foreground">{t('emptyTitle')}</p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                {t('emptyDesc')}
              </p>
              <Button
                type="button"
                onClick={onCreateNew}
                className="mt-5 h-10 rounded-full bg-[#0179ff] px-5 text-xs font-semibold text-white hover:bg-[#0179ff]/90"
              >
                <Plus className="mr-1.5 size-4" />
                {t('create')}
              </Button>
            </div>
          ) : (
            <ul className="space-y-3">
              {filtered.map((a) => renderAutomationCard(a.id))}
            </ul>
          )}
        </div>

        {showTemplates && (
          <aside className="rounded-[20px] border border-border bg-card p-5 shadow-xs lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
                <Sparkles className="size-4 text-[#0179ff]" />
                {tZen('blueprintsTitle')}
              </h2>
              <span className="inline-flex items-center rounded-full border border-[#cfe2ff] bg-[#e8f2ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#0179ff] dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                {tZen('oneClickBadge')}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {blueprints.map((bp) => {
                const Icon = bp.icon
                return (
                  <button
                    key={bp.slug}
                    type="button"
                    onClick={() => onStartTemplate(bp.slug)}
                    className="group w-full rounded-[16px] border border-border bg-[#fbfdfd] p-4 text-left transition-all hover:border-[#0179ff]/50 hover:bg-[#f4f8ff] dark:bg-muted/25 dark:hover:bg-muted/45"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe2ff] bg-[#e8f2ff] px-2.5 py-0.5 text-[10px] font-semibold text-[#0179ff] dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                        <Icon className="size-3" />
                        {tZen('readyBadge')}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-foreground">
                      {bp.name}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {bp.description}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0179ff]">
                      {tZen('deployLink')}
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </button>
                )
              })}
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}
