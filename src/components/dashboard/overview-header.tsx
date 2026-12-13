'use client'

import { Calendar } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { useAuth } from '@/hooks/use-auth'
import {
  OVERVIEW_RANGES,
  minutesBetween,
  needsSetup,
  type DashboardOverview,
  type OverviewRange,
} from '@/lib/dashboard/overview'
import { cn } from '@/lib/utils'
import { useFormatDuration } from './use-format-duration'
import { WhatsAppHealthChip } from './whatsapp-health-chip'

function greetingPeriod(now: number): 'morning' | 'afternoon' | 'evening' {
  const hour = new Date(now).getHours()
  if (hour < 12) return 'morning'
  if (hour < 18) return 'afternoon'
  return 'evening'
}

export function OverviewHeader({
  data,
  now,
  name,
  workspaceName,
  range,
  onRangeChange,
}: {
  data: DashboardOverview | null
  now: number
  name: string | null
  workspaceName?: string | null
  range: OverviewRange
  onRangeChange: (next: OverviewRange) => void
}) {
  const t = useTranslations('Dashboard.overview.header')
  const tHero = useTranslations('Dashboard.overview.hero')
  const { account } = useAuth()
  const formatDuration = useFormatDuration()

  const period = greetingPeriod(now)
  const cleanName = name?.trim() ?? ''
  const title = cleanName
    ? t(`greeting.${period}`, { name: cleanName })
    : t(`greetingNoName.${period}`)

  const workspace = workspaceName?.trim() || account?.name?.trim() || 'ZenAiWa'

  let liveContext: string | null = null
  if (data) {
    if (needsSetup(data.setup)) {
      liveContext = t('contextSetup')
    } else if (data.attention.waiting > 0 && data.attention.oldestWaitingSince) {
      liveContext = t('contextWaiting', {
        count: data.attention.waiting,
        wait: formatDuration(minutesBetween(data.attention.oldestWaitingSince, now)),
      })
    } else {
      liveContext = t('contextClear')
    }
  }

  return (
    <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0 space-y-1">
        <h1 className="text-[28px] leading-tight font-bold tracking-[-0.75px] text-foreground sm:text-[32px]">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground">
          {tHero('workspaceSubtitle', { workspace })}
          {liveContext ? (
            <span className="mt-0.5 block text-xs text-muted-foreground/90 sm:mt-0 sm:ml-2 sm:inline">
              · {liveContext}
            </span>
          ) : null}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <WhatsAppHealthChip />
        <div
          role="group"
          aria-label={t('rangeLabel')}
          className="inline-flex h-10 items-center gap-1 rounded-[14px] border border-border bg-card px-2 shadow-xs"
        >
          <Calendar className="ml-1 size-4 shrink-0 text-primary" aria-hidden />
          {OVERVIEW_RANGES.map((days) => {
            const active = range === days
            return (
              <button
                key={days}
                type="button"
                aria-pressed={active}
                onClick={() => onRangeChange(days)}
                className={cn(
                  'rounded-[10px] px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                  active
                    ? 'bg-accent font-semibold text-primary'
                    : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
                )}
              >
                {t(`range.${days}`)}
              </button>
            )
          })}
        </div>
      </div>
    </header>
  )
}
