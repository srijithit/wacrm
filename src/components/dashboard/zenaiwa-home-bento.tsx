'use client'

import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  Calendar,
  Clock,
  HelpCircle,
  LayoutGrid,
  MessageSquare,
  Send,
  Users,
} from 'lucide-react'
import { useFormatter, useTranslations } from 'next-intl'

import { useAuth } from '@/hooks/use-auth'
import { formatCurrency } from '@/lib/currency'
import {
  ratio,
  setupSteps,
  type DashboardOverview,
} from '@/lib/dashboard/overview'
import { cn } from '@/lib/utils'
import { Skeleton } from './skeleton'

function ProgressRing({
  percent,
  label,
  title,
}: {
  percent: number
  label: string
  title: string
}) {
  const clamped = Math.max(0, Math.min(100, percent))
  const size = 90
  const stroke = 7
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - clamped / 100)

  return (
    <div className="relative flex size-[90px] shrink-0 items-center justify-center">
      <svg className="size-full -rotate-90" viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-border"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="text-primary transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-lg leading-none font-bold text-foreground tabular-nums">{label}</span>
        <span className="mt-1 text-[9px] font-bold tracking-[0.6px] text-primary uppercase">
          {title}
        </span>
      </div>
    </div>
  )
}

export function ZenaiwaHomeBentoTop({
  data,
  onlineCount,
  currency,
}: {
  data: DashboardOverview | null
  onlineCount: number
  currency: string
}) {
  const t = useTranslations('Dashboard.overview.hero')
  const tRoot = useTranslations('Dashboard.overview')
  const format = useFormatter()
  const { account } = useAuth()

  if (!data) {
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Skeleton className="h-[248px] rounded-[20px] lg:col-span-7" />
        <div className="flex flex-col gap-3.5 lg:col-span-5">
          <Skeleton className="h-[74px] rounded-[20px]" />
          <Skeleton className="h-[74px] rounded-[20px]" />
          <Skeleton className="h-[74px] rounded-[20px]" />
        </div>
      </div>
    )
  }

  const steps = setupSteps(data.setup)
  const completedSteps = steps.filter((s) => s.done).length
  const totalIn = data.volume.series.reduce((sum, point) => sum + point.incoming, 0)
  const aiReplies = data.replies.ai.replies
  const openDeals = data.pipeline.stages.reduce((sum, stage) => sum + stage.dealCount, 0)
  const openValue = data.pipeline.stages.reduce((sum, stage) => sum + stage.totalValue, 0)

  const wonTotal = data.pipeline.stats.reduce((sum, s) => sum + s.won, 0)
  const lostTotal = data.pipeline.stats.reduce((sum, s) => sum + s.lost, 0)
  const winRate = ratio(wonTotal, wonTotal + lostTotal)

  const showSetupRing = completedSteps < steps.length || winRate == null
  const ringPercent = showSetupRing
    ? Math.round((completedSteps / Math.max(1, steps.length)) * 100)
    : Math.round(winRate * 100)
  const ringLabel = showSetupRing
    ? `${completedSteps}/${steps.length}`
    : `${Math.round(winRate * 100)}%`
  const ringTitle = showSetupRing ? t('setupRingTitle') : t('winRateRingTitle')

  const startLabel = format.dateTime(new Date(data.periodStart), {
    day: 'numeric',
    month: 'short',
  })

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Workspace Bento Card */}
      <section className="flex flex-col justify-between rounded-[20px] border border-border bg-card p-6 shadow-xs lg:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.8px] text-primary uppercase">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden />
              <span>{t('workspaceBadge')}</span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
              <h2 className="text-[22px] leading-tight font-bold tracking-tight text-foreground">
                {account?.name ?? 'ZenAiWa'}
              </h2>
              <span
                className={cn(
                  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                  data.setup.whatsappConnected
                    ? 'border-[#bde5dd] bg-accent text-primary dark:border-primary/40'
                    : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200',
                )}
              >
                {data.setup.whatsappConnected ? t('activeBadge') : t('setupNeededBadge')}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {currency} · {data.timeZone}
            </p>
          </div>

          <Link
            href="/plans"
            className="inline-flex items-center gap-1 rounded-[12px] border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-[#bde5dd] hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <span>{t('managePlans')}</span>
            <ArrowRight className="size-3.5 text-primary" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 items-center gap-3.5 sm:grid-cols-[1fr_1fr_auto]">
          <div className="flex items-center gap-3.5 rounded-[16px] border border-[#b3d4ff]/80 bg-[#f8fbff] p-3.5 dark:border-border dark:bg-muted/35">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#e8f2ff] text-[#0179ff] dark:bg-sky-950/60 dark:text-sky-300">
              <Calendar className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-[0.7px] text-muted-foreground uppercase">
                {t('periodWindow')}
              </p>
              <p className="mt-0.5 text-sm font-bold text-foreground tabular-nums">
                {t('daysValue', { count: data.days })}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">{startLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-[16px] border border-[#b3d4ff]/80 bg-[#f8fbff] p-3.5 dark:border-border dark:bg-muted/35">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-accent text-primary">
              <Clock className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-[0.7px] text-muted-foreground uppercase">
                {t('replyTargetLabel')}
              </p>
              <p className="mt-0.5 text-sm font-bold text-foreground tabular-nums">
                {t('replyTargetMinutes', { minutes: data.replyTargetMinutes })}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {t('teammatesOnline', { count: onlineCount })}
              </p>
            </div>
          </div>

          <div className="flex justify-center sm:pl-1">
            <ProgressRing percent={ringPercent} label={ringLabel} title={ringTitle} />
          </div>
        </div>
      </section>

      {/* Stacked Live Metric Cards */}
      <div className="flex flex-col justify-between gap-3.5 lg:col-span-5">
        <Link
          href="/inbox"
          className="group flex items-center gap-4 rounded-[20px] border border-border bg-card px-5 py-4 shadow-xs transition-colors hover:border-[#bde5dd] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-accent text-primary">
            <MessageSquare className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xl leading-none font-bold text-foreground tabular-nums">
              {format.number(totalIn)}
            </p>
            <p className="mt-1 truncate text-xs font-medium text-muted-foreground">
              {t('inboundMessagesLabel', { days: data.days })}
            </p>
          </div>
          <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
        </Link>

        <Link
          href="/agents"
          className="group flex items-center gap-4 rounded-[20px] border border-border bg-card px-5 py-4 shadow-xs transition-colors hover:border-[#bde5dd] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[#eef2ff] text-[#4f46e5] dark:bg-indigo-950/60 dark:text-indigo-300">
            <Bot className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xl leading-none font-bold text-foreground tabular-nums">
              {format.number(aiReplies)}
            </p>
            <p className="mt-1 truncate text-xs font-medium text-muted-foreground">
              {t('aiRepliesLabel', { days: data.days })}
            </p>
          </div>
          <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
        </Link>

        <Link
          href="/pipelines"
          className="group flex items-center gap-4 rounded-[20px] border border-border bg-card px-5 py-4 shadow-xs transition-colors hover:border-[#bde5dd] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-accent text-primary">
            <Briefcase className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <p className="text-xl leading-none font-bold text-foreground tabular-nums">
                {format.number(openDeals)}
              </p>
              <span className="text-xs font-semibold text-primary tabular-nums">
                {formatCurrency(openValue, currency)}
              </span>
            </div>
            <p className="mt-1 truncate text-xs font-medium text-muted-foreground">
              {t('openPipelineLabel')} · {tRoot('pipeline.link')}
            </p>
          </div>
          <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
        </Link>
      </div>
    </div>
  )
}

export function ZenaiwaQuickActions() {
  const t = useTranslations('Dashboard.overview.hero')

  const items = [
    {
      href: '/broadcasts',
      label: t('quickActions.newCampaign'),
      icon: Send,
      ringClass: 'border-[#b3d4ff] text-[#0179ff] hover:bg-[#e8f2ff]/60 dark:border-sky-800 dark:text-sky-300',
    },
    {
      href: '/contacts',
      label: t('quickActions.contacts'),
      icon: Users,
      ringClass: 'border-[#b3d4ff] text-[#0179ff] hover:bg-[#e8f2ff]/60 dark:border-sky-800 dark:text-sky-300',
    },
    {
      href: '/templates',
      label: t('quickActions.templates'),
      icon: LayoutGrid,
      ringClass: 'border-[#b3d4ff] text-[#0179ff] hover:bg-[#e8f2ff]/60 dark:border-sky-800 dark:text-sky-300',
    },
    {
      href: '/agents',
      label: t('quickActions.aiAssistants'),
      icon: Bot,
      ringClass: 'border-[#b3d4ff] text-[#0179ff] hover:bg-[#e8f2ff]/60 dark:border-sky-800 dark:text-sky-300',
    },
    {
      href: '/inbox',
      label: t('quickActions.inbox'),
      icon: MessageSquare,
      ringClass: 'border-[#bde5dd] text-primary hover:bg-accent/70',
    },
  ]

  return (
    <section className="rounded-[20px] border border-border/70 bg-card/65 px-6 py-5 shadow-xs">
      <div className="mb-4">
        <h2 className="text-sm font-bold text-foreground">{t('quickActionsTitle')}</h2>
        <p className="text-xs text-muted-foreground">{t('quickActionsSubtitle')}</p>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex flex-col items-center gap-2.5 rounded-[16px] py-2 text-center transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <span
                className={cn(
                  'flex size-12 items-center justify-center rounded-full border-2 bg-card shadow-xs transition-colors',
                  item.ringClass,
                )}
              >
                <Icon className="size-5" />
              </span>
              <span className="text-xs font-medium text-foreground group-hover:text-primary">
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export function ZenaiwaLearnCard() {
  const t = useTranslations('Dashboard.overview.hero')

  return (
    <section className="flex h-full flex-col justify-between rounded-[20px] border border-border bg-card p-6 shadow-xs">
      <div>
        <h2 className="text-base font-bold text-foreground">{t('learnTitle')}</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">{t('learnSubtitle')}</p>

        <div className="mt-4 space-y-3">
          <Link
            href="/settings?tab=whatsapp"
            className="flex items-center gap-3.5 rounded-[16px] border border-border/80 bg-[#f6fbfa] p-4 transition-colors hover:border-[#bde5dd] hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:bg-muted/30"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-accent text-primary">
              <BookOpen className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">{t('learnGuidesTitle')}</p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{t('learnGuidesDesc')}</p>
            </div>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
          </Link>

          <Link
            href="/settings?tab=overview"
            className="flex items-center gap-3.5 rounded-[16px] border border-border/80 bg-[#f6f9ff] p-4 transition-colors hover:border-[#b3d4ff] hover:bg-[#e8f2ff]/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:bg-muted/30"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#e8f2ff] text-[#0179ff] dark:bg-sky-950/60 dark:text-sky-300">
              <HelpCircle className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">{t('learnSupportTitle')}</p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{t('learnSupportDesc')}</p>
            </div>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        </div>
      </div>
    </section>
  )
}
