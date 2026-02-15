"use client"

import { useState, useRef, useEffect } from "react"
import { Globe, Brain, ChevronDown, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Locale } from "@/lib/i18n"
import { translations, localeNames, isRtl } from "@/lib/i18n"

interface DashboardHeaderProps {
  locale: Locale
  onChangeLocale: (locale: Locale) => void
}

const allLocales: Locale[] = ["he", "en", "de", "fr", "it", "ar"]

export function DashboardHeader({
  locale,
  onChangeLocale,
}: DashboardHeaderProps) {
  const t = translations[locale]
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  return (
    <header className="sticky top-0 z-50 border-b border-border/30 bg-card/70 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 sm:px-8">
        {/* Logo & Title */}
        <div className="flex items-center gap-4">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-mentalica-strong glow-purple">
            <Brain className="h-6 w-6 text-card" />
            <Sparkles className="absolute -top-1 -end-1 h-4 w-4 text-[#F59E0B] opacity-80" />
          </div>
          <div>
            <h1 className="text-gradient-mentalica text-balance text-xl font-extrabold leading-tight sm:text-2xl">
              {t.dashboardTitle}
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {t.dashboardSubtitle}
            </p>
          </div>
        </div>

        {/* Status + Language */}
        <div className="flex items-center gap-4">
          <Badge
            variant="outline"
            className="hidden rounded-full border-success/30 bg-success/10 px-4 py-1.5 text-xs font-semibold text-success sm:flex"
          >
            <span className="me-2 inline-block h-2 w-2 animate-pulse rounded-full bg-success" />
            {t.routerStatus}
          </Badge>

          {/* Language Dropdown */}
          <div ref={dropdownRef} className="relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setOpen(!open)}
              className="gap-2 rounded-full border-border/40 bg-card/80 px-4 py-2 text-foreground shadow-mentalica transition-all hover:bg-card hover:shadow-mentalica-lg"
            >
              <Globe className="h-4 w-4 text-[#A594F9]" />
              <span className="text-sm font-semibold">
                {localeNames[locale]}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              />
            </Button>

            {open && (
              <div
                className={`absolute top-full z-50 mt-3 min-w-[180px] overflow-hidden rounded-2xl border border-border/40 bg-card/95 shadow-mentalica-lg backdrop-blur-xl ${isRtl(locale) ? "right-0" : "left-0"}`}
              >
                {allLocales.map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => {
                      onChangeLocale(l)
                      setOpen(false)
                    }}
                    className={`flex w-full items-center gap-3 px-5 py-3 text-sm transition-all ${
                      l === locale
                        ? "bg-gradient-mentalica font-bold text-foreground"
                        : "text-foreground hover:bg-secondary/60"
                    }`}
                  >
                    {localeNames[l]}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
