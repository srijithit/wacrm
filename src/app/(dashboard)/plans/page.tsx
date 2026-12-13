'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Check, History, Sparkles, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/hooks/use-auth'
import { cn } from '@/lib/utils'

type TierId = 'growth' | 'pro' | 'business'

export default function PlansPage() {
  const t = useTranslations('Plans')
  const { account } = useAuth()

  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [selectedTier, setSelectedTier] = useState<{
    id: TierId
    name: string
    price: string
  } | null>(null)

  const workspace = account?.name?.trim() || 'ZenAiWa'
  const periodLabel =
    billing === 'monthly' ? t('perMonth') : t('perMonthBilledYearly')

  const tiers: Array<{
    id: TierId
    popular?: boolean
    current?: boolean
    features: string[]
  }> = [
    {
      id: 'growth',
      features: t.raw('tiers.growth.features') as string[],
    },
    {
      id: 'pro',
      popular: true,
      features: t.raw('tiers.pro.features') as string[],
    },
    {
      id: 'business',
      current: true,
      features: t.raw('tiers.business.features') as string[],
    },
  ]

  return (
    <div className="mx-auto max-w-[1160px]">
      <div className="relative rounded-[24px] border border-border bg-card/90 p-6 shadow-xs sm:p-10">
        <Link
          href="/dashboard"
          aria-label="Close"
          className="absolute top-5 right-5 flex size-9 items-center justify-center rounded-full border border-border bg-background/80 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="size-4" />
        </Link>

        {/* Top Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe2ff] bg-[#e8f2ff] px-3.5 py-1 text-xs font-semibold text-[#0179ff] dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
            <Sparkles className="size-3.5" />
            {t('partnerBadge')}
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t('heroTitle')}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('heroDesc')}
          </p>
        </div>

        {/* Billing Toggle + Subscription History */}
        <div className="mt-6 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <div className="inline-flex items-center rounded-full border border-border bg-muted/40 p-1">
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={cn(
                'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
                billing === 'monthly'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {t('monthlyLabel')}
            </button>
            <button
              type="button"
              onClick={() => setBilling('yearly')}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
                billing === 'yearly'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <span>{t('yearlyLabel')}</span>
              <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-primary">
                {t('saveBadge')}
              </span>
            </button>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => setHistoryOpen(true)}
            className="h-9 rounded-full border-border bg-card px-4 text-xs font-semibold"
          >
            <History className="mr-1.5 size-3.5 text-[#0179ff]" />
            {t('historyBtn')}
          </Button>
        </div>

        {/* 3 Plan Cards */}
        <div className="mt-9 grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          {tiers.map((tier) => {
            const name = t(`tiers.${tier.id}.name`)
            const desc = t(`tiers.${tier.id}.desc`)
            const price =
              billing === 'monthly'
                ? t(`tiers.${tier.id}.priceMonthly`)
                : t(`tiers.${tier.id}.priceYearly`)

            return (
              <article
                key={tier.id}
                className={cn(
                  'relative flex flex-col justify-between gap-6 rounded-[18px] border bg-card p-6 transition-all',
                  tier.popular
                    ? 'border-2 border-[#0179ff] shadow-md'
                    : 'border-border shadow-xs',
                )}
              >
                {tier.popular && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#0179ff] px-3.5 py-1 text-[11px] font-bold tracking-[0.6px] text-white uppercase shadow-xs">
                    {t('popularBadge')}
                  </span>
                )}

                <div>
                  <h2 className="text-lg font-bold tracking-tight text-foreground">
                    {name}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {desc}
                  </p>

                  <div className="mt-4 flex items-baseline gap-1.5 border-b border-border pb-4">
                    <span
                      className={cn(
                        'text-3xl font-extrabold tracking-tight tabular-nums',
                        tier.popular ? 'text-[#0179ff]' : 'text-foreground',
                      )}
                    >
                      {price}
                    </span>
                    <span className="text-xs text-muted-foreground">{periodLabel}</span>
                  </div>

                  <ul className="mt-4 space-y-2.5">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-xs leading-relaxed text-foreground">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  type="button"
                  onClick={() => setSelectedTier({ id: tier.id, name, price })}
                  className={cn(
                    'h-11 w-full rounded-[12px] text-xs font-semibold',
                    tier.popular
                      ? 'bg-[#0179ff] text-white hover:bg-[#0179ff]/90'
                      : 'border border-border bg-[#eef6f4] text-foreground hover:bg-accent dark:bg-muted dark:hover:bg-accent/50',
                  )}
                >
                  <span>
                    {tier.current
                      ? t('currentPlanBtn')
                      : t('upgradeToBtn', { plan: name })}
                  </span>
                  <ArrowRight className="ml-1.5 size-3.5" />
                </Button>
              </article>
            )
          })}
        </div>
      </div>

      {/* Subscription History Modal */}
      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="border-border bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('historyTitle')}</DialogTitle>
            <DialogDescription>
              {t('historyDesc', { workspace })}
            </DialogDescription>
          </DialogHeader>
          <p className="rounded-[14px] border border-border bg-muted/30 p-4 text-xs leading-relaxed text-muted-foreground">
            {t('historyEmpty')}
          </p>
          <DialogFooter>
            <Button onClick={() => setHistoryOpen(false)} className="rounded-[12px]">
              {t('currentPlanBtn')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upgrade Request Modal */}
      <Dialog
        open={selectedTier !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedTier(null)
        }}
      >
        <DialogContent className="border-border bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('upgradeTitle')}</DialogTitle>
            <DialogDescription>
              {selectedTier
                ? t('upgradeDesc', {
                    plan: selectedTier.name,
                    price: selectedTier.price,
                    period: periodLabel,
                  })
                : ''}
            </DialogDescription>
          </DialogHeader>
          <p className="rounded-[14px] border border-border bg-muted/30 p-4 text-xs leading-relaxed text-muted-foreground">
            {t('upgradeNote')}
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSelectedTier(null)}
              className="rounded-[12px]"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedTier) {
                  toast.success(t('upgradeToast', { plan: selectedTier.name }))
                }
                setSelectedTier(null)
              }}
              className="rounded-[12px] bg-[#0179ff] font-semibold text-white hover:bg-[#0179ff]/90"
            >
              {t('confirmUpgradeBtn')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
