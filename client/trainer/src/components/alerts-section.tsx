import { AlertTriangle, Clock } from "lucide-react"
import { useLanguage } from "@/lib/language-context"

interface Alert {
  id: string
  priority: "high" | "medium" | "low"
  reason: string
  groupName: { he: string; en: string }
  timeAgo: { he: string; en: string }
}

const mockAlerts: Alert[] = [
  {
    id: "1",
    priority: "high",
    reason: "participantDistress",
    groupName: { he: "קבוצת התמודדות - דיכאון", en: "Coping Group - Depression" },
    timeAgo: { he: "לפני 2 דק'", en: "2m ago" },
  },
  {
    id: "2",
    priority: "medium",
    reason: "withdrawalDetected",
    groupName: { he: "קבוצת צמיחה אישית", en: "Personal Growth Group" },
    timeAgo: { he: "לפני 5 דק'", en: "5m ago" },
  },
  {
    id: "3",
    priority: "low",
    reason: "sessionEnding",
    groupName: { he: "קבוצת תמיכה - חרדה", en: "Support Group - Anxiety" },
    timeAgo: { he: "לפני 10 דק'", en: "10m ago" },
  },
]

export function AlertsSection() {
  const { t, language, direction } = useLanguage()

  const priorityColors = {
    high: "bg-status-red",
    medium: "bg-status-yellow",
    low: "bg-primary",
  }

  const priorityLabels = {
    high: t("alerts.priority.high"),
    medium: t("alerts.priority.medium"),
    low: t("alerts.priority.low"),
  }

  const reasonLabels: Record<string, string> = {
    participantDistress: t("alerts.participantDistress"),
    withdrawalDetected: t("alerts.withdrawalDetected"),
    highEmotion: t("alerts.highEmotion"),
    sessionEnding: t("alerts.sessionEnding"),
  }

  return (
    <div className="rounded-2xl border border-white/40 bg-white/40 p-3 backdrop-blur-xl sm:p-4">
      <div className="mb-3 flex items-center gap-2 sm:mb-4">
        <AlertTriangle className="h-5 w-5 text-status-red" />
        <h2 className="text-base font-semibold text-foreground sm:text-lg">
          {t("alerts.title")}
        </h2>
      </div>

      <div className="space-y-2">
        {mockAlerts.map((alert) => (
          <div
            key={alert.id}
            className={`relative flex h-[72px] items-center gap-3 overflow-hidden rounded-xl border border-white/40 bg-white/50 px-3 transition-all hover:bg-white/60 sm:gap-4 sm:px-4 ${
              direction === "rtl" ? "pr-4" : "pl-4"
            }`}
          >
            {/* 4px Color Bar */}
            <div
              className={`absolute top-0 h-full w-1 ${priorityColors[alert.priority]} ${
                direction === "rtl" ? "right-0" : "left-0"
              }`}
            />

            {/* Content */}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-center gap-2">
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white sm:text-xs ${priorityColors[alert.priority]}`}
                >
                  {priorityLabels[alert.priority]}
                </span>
                <span className="truncate text-xs text-muted-foreground sm:text-sm">
                  {reasonLabels[alert.reason]}
                </span>
              </div>
              <span className="truncate text-sm font-medium text-foreground">
                {alert.groupName[language]}
              </span>
            </div>

            {/* Time */}
            <div className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground sm:text-sm">
              <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              <span>{alert.timeAgo[language]}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
