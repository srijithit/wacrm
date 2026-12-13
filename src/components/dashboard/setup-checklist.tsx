'use client'

import Link from 'next/link'
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  MessageCircle,
  Sheet,
  UserPlus,
  Users,
} from 'lucide-react'
import { useTranslations } from 'next-intl'

import { setupSteps, type OverviewSetup, type SetupStep } from '@/lib/dashboard/overview'
import { cn } from '@/lib/utils'
import { Skeleton } from './skeleton'

const STEP_ICON: Record<SetupStep['id'], typeof MessageCircle> = {
  whatsapp: MessageCircle,
  contacts: Users,
  template: FileCheck2,
  teammate: UserPlus,
}

export function SetupChecklist({ setup }: { setup: OverviewSetup | null }) {
  const t = useTranslations('Dashboard.overview.setup')
  const tHero = useTranslations('Dashboard.overview.hero')

  if (!setup) {
    return <Skeleton className="h-[340px] rounded-[20px]" />
  }

  const steps = setupSteps(setup)
  const doneCount = steps.filter((s) => s.done).length

  return (
    <section className="rounded-[20px] border border-border bg-card p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-foreground">{tHero('finishSetupTitle')}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{tHero('finishSetupSubtitle')}</p>
        </div>
        <span className="inline-flex items-center rounded-full border border-[#bde5dd] bg-accent px-2.5 py-0.5 text-xs font-semibold text-primary tabular-nums dark:border-primary/40">
          {t('progress', { done: doneCount, total: steps.length })}
        </span>
      </div>

      <ul className="mt-4 space-y-2.5">
        {steps.map((step) => {
          const Icon = STEP_ICON[step.id]
          const href = step.id === 'template' ? '/templates' : step.href
          return (
            <li key={step.id}>
              <Link
                href={href}
                className={cn(
                  'group flex items-center gap-3.5 rounded-[16px] border px-4 py-3 transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                  step.done
                    ? 'border-border/70 bg-muted/25 hover:border-[#bde5dd]'
                    : 'border-border bg-card hover:border-[#bde5dd] hover:bg-accent/35',
                )}
              >
                <span
                  className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-[12px]',
                    step.done ? 'bg-accent text-primary' : 'bg-[#e8f2ff] text-[#0179ff] dark:bg-sky-950/60 dark:text-sky-300',
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {t(`steps.${step.id}.title`)}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {t(`steps.${step.id}.description`)}
                  </p>
                </div>
                {step.done ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-primary">
                    <CheckCircle2 className="size-3.5" aria-hidden />
                    {tHero('donePill')}
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
                    <span className="hidden sm:inline">{t(`steps.${step.id}.action`)}</span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                )}
              </Link>
            </li>
          )
        })}

        {/* Highlighted Google Sheets Storage Row matching Figma Tenant Home */}
        <li>
          <Link
            href="/contacts"
            className="group flex items-center gap-3.5 rounded-[16px] border border-[#0d7a6f]/65 bg-[#f3fbf9] px-4 py-3 transition-all hover:border-[#0d7a6f] hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:bg-accent/25"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#0179ff] text-white">
              <Sheet className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-semibold text-foreground">
                  {tHero('sheetsStepTitle')}
                </p>
                <span className="inline-flex items-center rounded-full border border-[#bde5dd] bg-accent px-2 py-0.5 text-[10px] font-semibold text-primary">
                  {tHero('sheetsAutoSync')}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {tHero('sheetsStepDesc')}
              </p>
            </div>
            <ArrowRight className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
          </Link>
        </li>

        {/* AI Assistant & Choose Plan shortcuts */}
        <li>
          <Link
            href="/agents"
            className="group flex items-center gap-3.5 rounded-[16px] border border-border bg-card px-4 py-3 transition-all hover:border-[#bde5dd] hover:bg-accent/35 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#eef2ff] text-[#4f46e5] dark:bg-indigo-950/60 dark:text-indigo-300">
              <Bot className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {tHero('quickActions.aiAssistants')}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {tHero('learnGuidesDesc')}
              </p>
            </div>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        </li>

        <li>
          <Link
            href="/plans"
            className="group flex items-center gap-3.5 rounded-[16px] border border-border bg-card px-4 py-3 transition-all hover:border-[#bde5dd] hover:bg-accent/35 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-accent text-primary">
              <CreditCard className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {tHero('plansStepTitle')}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {tHero('plansStepDesc')}
              </p>
            </div>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        </li>
      </ul>
    </section>
  )
}
