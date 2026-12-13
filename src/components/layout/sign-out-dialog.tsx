"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LogOut, Loader2 } from "lucide-react";

interface SignOutConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void> | void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
}

export function SignOutConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
}: SignOutConfirmDialogProps) {
  const [signingOut, setSigningOut] = useState(false);

  const handleConfirm = async () => {
    try {
      setSigningOut(true);
      await onConfirm();
    } catch {
      setSigningOut(false);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !signingOut && onOpenChange(val)}>
      <DialogContent className="rounded-[20px] border border-border bg-card p-8 shadow-[0_24px_56px_-12px_rgba(24,28,35,0.24)] sm:max-w-[440px]">
        <DialogHeader className="items-center text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-[12px] border border-[#ffdad6] bg-[#ffdad6]/50 text-[#ba1a1a] dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-400">
            <LogOut className="size-5" />
          </div>
          <DialogTitle className="text-center text-[20px] font-bold tracking-[-0.2px] text-foreground">
            {title}
          </DialogTitle>
          <DialogDescription className="text-center text-sm text-muted-foreground">
            {description}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-2">
          <Button
            type="button"
            variant="outline"
            disabled={signingOut}
            onClick={() => onOpenChange(false)}
            className="h-11 rounded-[12px] border-border bg-card text-sm font-semibold text-foreground hover:bg-muted"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={signingOut}
            onClick={handleConfirm}
            className="h-11 rounded-[12px] bg-[#ba1a1a] text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#991b1b] focus-visible:ring-2 focus-visible:ring-[#ba1a1a]/30"
          >
            {signingOut ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                <span>{confirmLabel}</span>
              </>
            ) : (
              confirmLabel
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
