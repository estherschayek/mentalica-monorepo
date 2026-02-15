"use client"

import { ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Locale } from "@/lib/i18n"
import { translations, isRtl } from "@/lib/i18n"

interface NavigationFooterProps {
  locale: Locale
}

export function NavigationFooter({ locale }: NavigationFooterProps) {
  const t = translations[locale]
  const rtl = isRtl(locale)
  const ArrowForward = rtl ? ArrowLeft : ArrowRight

  return (
    <footer className="sticky bottom-0 z-50 border-t border-border/30 bg-card/70 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:px-8">
        <Button
          variant="outline"
          size="lg"
          className="gap-2.5 rounded-full border-border/40 bg-card/80 px-8 py-6 text-foreground shadow-mentalica transition-all duration-300 hover:-translate-y-0.5 hover:border-destructive/30 hover:text-destructive hover:shadow-mentalica-lg"
        >
          <CheckCircle2 className="h-5 w-5" />
          <span className="text-base font-bold">{t.finish}</span>
        </Button>

        <Button
          size="lg"
          className="gap-2.5 rounded-full bg-gradient-mentalica-strong px-8 py-6 text-card shadow-mentalica-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
        >
          <span className="text-base font-bold">{t.continue}</span>
          <ArrowForward className="h-5 w-5" />
        </Button>
      </div>
    </footer>
  )
}
