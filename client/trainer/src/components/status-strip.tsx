"use client"

import React from "react"
import { Activity, AlertTriangle, Clock } from "lucide-react"
import { useLanguage } from "@/lib/language-context"

export function StatusStrip() {
  const { t } = useLanguage()

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
      <StatusChip
        icon={<Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
        label={t("status.activeNow")}
        value={6}
        color="green"
      />
      <StatusChip
        icon={<AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
        label={t("status.highRisk")}
        value={1}
        color="red"
      />
      <StatusChip
        icon={<Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
        label={t("status.endingSoon")}
        value={2}
        color="yellow"
      />
    </div>
  )
}

interface StatusChipProps {
  icon: React.ReactNode
  label: string
  value: number
  color: "green" | "yellow" | "red"
}

function StatusChip({ icon, label, value, color }: StatusChipProps) {
  const colorClasses = {
    green: "text-status-green border-status-green/30 bg-status-green/10",
    yellow: "text-status-yellow border-status-yellow/30 bg-status-yellow/10",
    red: "text-status-red border-status-red/30 bg-status-red/10",
  }

  return (
    <div
      className={`flex items-center gap-1.5 rounded-full border bg-white/40 px-3 py-1.5 backdrop-blur-sm sm:gap-2 sm:px-4 sm:py-2 ${colorClasses[color]}`}
    >
      {icon}
      <span className="text-xs font-medium text-foreground sm:text-sm">
        {label}:
      </span>
      <span
        className={`text-sm font-bold sm:text-base ${colorClasses[color].split(" ")[0]}`}
      >
        {value}
      </span>
    </div>
  )
}
