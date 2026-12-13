'use client'

import { useState } from 'react'
import { Headphones, LifeBuoy, Send } from 'lucide-react'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/hooks/use-auth'

export function SupportAccessCard() {
  const t = useTranslations('Settings.support')
  const { profile } = useAuth()

  const [open, setOpen] = useState(false)
  const [name, setName] = useState(profile?.full_name ?? '')
  const [phone, setPhone] = useState('')
  const [query, setQuery] = useState('')

  function handleOpen() {
    if (!name && profile?.full_name) setName(profile.full_name)
    setOpen(true)
  }

  function handleSubmit() {
    if (!query.trim()) {
      toast.error(t('missingError'))
      return
    }
    toast.success(t('sentToast'))
    setOpen(false)
    setQuery('')
  }

  return (
    <div id="support" className="mt-6 rounded-[22px] border border-border bg-card p-8 text-center shadow-xs">
      <div className="mx-auto flex size-12 items-center justify-center rounded-[16px] border border-[#cfe2ff] bg-[#e8f2ff] text-[#0179ff] dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
        <LifeBuoy className="size-6" />
      </div>
      <h3 className="mt-3 text-lg font-bold tracking-tight text-foreground">
        {t('cardTitle')}
      </h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
        {t('cardDesc')}
      </p>
      <Button
        type="button"
        onClick={handleOpen}
        className="mt-4 h-10 rounded-[12px] bg-[#0179ff] px-5 text-xs font-semibold text-white hover:bg-[#0179ff]/90"
      >
        <Headphones className="mr-1.5 size-4" />
        {t('contactBtn')}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="border-border bg-card sm:max-w-[512px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-base font-bold">
              <span className="flex size-9 items-center justify-center rounded-[12px] bg-[#e8f2ff] text-[#0179ff] dark:bg-sky-950/60 dark:text-sky-300">
                <Headphones className="size-4" />
              </span>
              <span>{t('modalTitle')}</span>
            </DialogTitle>
            <DialogDescription>{t('modalDesc')}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-1">
            <div className="space-y-1.5">
              <Label htmlFor="support-name">{t('nameLabel')}</Label>
              <Input
                id="support-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('namePlaceholder')}
                className="rounded-[12px]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="support-phone">{t('phoneLabel')}</Label>
              <Input
                id="support-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t('phonePlaceholder')}
                className="rounded-[12px]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="support-query">{t('queryLabel')}</Label>
              <Textarea
                id="support-query"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('queryPlaceholder')}
                rows={4}
                className="rounded-[14px]"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-[12px]"
            >
              {t('cancelBtn')}
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              className="rounded-[12px] bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Send className="mr-1.5 size-3.5" />
              {t('submitBtn')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
