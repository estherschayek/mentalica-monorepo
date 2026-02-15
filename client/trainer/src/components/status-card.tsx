"use client"

import { Activity, Hash, Phone, Target } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import type { Locale } from "@/lib/i18n"
import { translations } from "@/lib/i18n"

interface StatusCardProps {
  locale: Locale
}

export function StatusCard({ locale }: StatusCardProps) {
  const t = translations[locale]

  const stats = [
    {
      icon: Hash,
      label: t.routerId,
      value: "RTR-2847",
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      icon: Activity,
      label: t.routerStatus,
      value: t.routerStatus,
      color: "text-success",
      bg: "bg-success/10",
    },
    {
      icon: Phone,
      label: t.routerCalls,
      value: "142",
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      icon: Target,
      label: t.routerAccuracy,
      value: "94.2%",
      color: "text-success",
      bg: "bg-success/10",
    },
  ]

  return (
    <Card className="overflow-hidden border-border/40 bg-card shadow-sm">
      <CardContent className="p-0">
        <div className="border-b border-border/40 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 px-5 py-3 sm:px-6">
          <h2 className="text-sm font-semibold text-foreground">{t.statusLabel}</h2>
        </div>
        <div className="grid grid-cols-2 gap-px bg-border/30 sm:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-2 bg-card px-4 py-4 sm:py-5"
            >
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.bg}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
