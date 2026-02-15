"use client"

import { useState } from "react"
import { Check, Pencil, X, Loader2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Locale } from "@/lib/i18n"
import { translations } from "@/lib/i18n"

interface TherapistActionsProps {
  locale: Locale
}

type ActionStatus = "idle" | "planting" | "approved" | "edited" | "rejected"

export function TherapistActions({ locale }: TherapistActionsProps) {
  const t = translations[locale]
  const [status, setStatus] = useState<ActionStatus>("idle")

  const handleApprove = () => {
    setStatus("planting")
    setTimeout(() => setStatus("approved"), 2200)
  }

  const handleEdit = () => setStatus("edited")
  const handleReject = () => setStatus("rejected")
  const handleReset = () => setStatus("idle")

  if (status === "planting") {
    return (
      <div className="overflow-hidden rounded-3xl border border-[#A594F9]/20 bg-gradient-to-br from-[#A594F9]/[0.06] to-[#06B6D4]/[0.03] shadow-mentalica">
        <div className="flex flex-col items-center justify-center gap-6 py-16">
          <div className="relative">
            <div className="absolute inset-0 animate-ping rounded-full bg-[#A594F9]/15" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-mentalica-strong glow-purple">
              <Loader2 className="h-9 w-9 animate-spin text-card" />
            </div>
          </div>
          <div className="text-center">
            <p className="text-gradient-mentalica text-lg font-bold">
              {t.plantingResponse}
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (status !== "idle") {
    const configs = {
      approved: {
        label: t.approved,
        icon: Check,
        border: "border-success/20",
        bg: "bg-gradient-to-br from-success/[0.08] to-success/[0.02]",
        iconWrap: "bg-success/15",
        iconColor: "text-success",
        textColor: "text-success",
      },
      edited: {
        label: t.edited,
        icon: Pencil,
        border: "border-[#F59E0B]/20",
        bg: "bg-gradient-to-br from-[#F59E0B]/[0.08] to-[#F59E0B]/[0.02]",
        iconWrap: "bg-[#F59E0B]/15",
        iconColor: "text-[#F59E0B]",
        textColor: "text-[#F59E0B]",
      },
      rejected: {
        label: t.rejected,
        icon: X,
        border: "border-destructive/20",
        bg: "bg-gradient-to-br from-destructive/[0.08] to-destructive/[0.02]",
        iconWrap: "bg-destructive/15",
        iconColor: "text-destructive",
        textColor: "text-destructive",
      },
    }

    const cfg = configs[status]
    const StatusIcon = cfg.icon

    return (
      <div
        className={`overflow-hidden rounded-3xl border ${cfg.border} ${cfg.bg} shadow-mentalica`}
      >
        <div className="flex flex-col items-center justify-center gap-5 py-16">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-full ${cfg.iconWrap}`}
          >
            <StatusIcon className={`h-9 w-9 ${cfg.iconColor}`} />
          </div>
          <p className={`text-lg font-bold ${cfg.textColor}`}>{cfg.label}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="mt-2 rounded-full border-border/40 bg-card px-6 text-foreground shadow-mentalica transition-all hover:shadow-mentalica-lg"
          >
            {t.goBack}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-border/30 bg-card shadow-mentalica">
      {/* Header */}
      <div className="border-b border-border/20 bg-gradient-mentalica px-7 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <Sparkles className="h-5 w-5 text-[#A594F9]" />
          <h2 className="text-gradient-mentalica text-xl font-extrabold">
            {t.therapistActions}
          </h2>
        </div>
      </div>

      {/* Buttons */}
      <div className="p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row">
          <Button
            onClick={handleApprove}
            className="flex-1 gap-3 rounded-2xl bg-success py-7 text-lg font-bold text-success-foreground shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-success/90 hover:shadow-xl"
            title={t.approveTooltip}
          >
            <Check className="h-6 w-6" />
            {t.approve}
          </Button>

          <Button
            onClick={handleEdit}
            className="flex-1 gap-3 rounded-2xl bg-[#F59E0B] py-7 text-lg font-bold text-card shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#F59E0B]/90 hover:shadow-xl"
            title={t.editTooltip}
          >
            <Pencil className="h-6 w-6" />
            {t.edit}
          </Button>

          <Button
            onClick={handleReject}
            className="flex-1 gap-3 rounded-2xl bg-destructive py-7 text-lg font-bold text-destructive-foreground shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-destructive/90 hover:shadow-xl"
            title={t.rejectTooltip}
          >
            <X className="h-6 w-6" />
            {t.reject}
          </Button>
        </div>
      </div>
    </div>
  )
}
