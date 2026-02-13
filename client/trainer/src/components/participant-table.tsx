import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/lib/language-context"

interface Participant {
  id: string
  name: { he: string; en: string }
  engagement: "high" | "medium" | "low"
  insight: string | null
}

interface ParticipantTableProps {
  participants: Participant[]
  language: "he" | "en"
}

export function ParticipantTable({
  participants,
  language,
}: ParticipantTableProps) {
  const { t } = useLanguage()

  const engagementLabels = {
    high: t("participant.highEngagement"),
    medium: t("participant.mediumEngagement"),
    low: t("participant.lowEngagement"),
  }

  const engagementColors = {
    high: "bg-status-green/20 text-status-green border-status-green/30",
    medium: "bg-status-yellow/20 text-status-yellow border-status-yellow/30",
    low: "bg-status-red/20 text-status-red border-status-red/30",
  }

  // Collect all insights for mobile carousel
  const allInsights = participants
    .filter((p) => p.insight)
    .map((p) => ({ name: p.name, insight: p.insight! }))

  return (
    <div className="overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/30">
              <th className="pb-2 text-sm font-medium text-muted-foreground ltr:text-left rtl:text-right">
                {t("participant.name")}
              </th>
              <th className="pb-2 text-sm font-medium text-muted-foreground ltr:text-left rtl:text-right">
                {t("participant.engagement")}
              </th>
              <th className="pb-2 text-sm font-medium text-muted-foreground ltr:text-left rtl:text-right">
                {t("participant.insights")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/20">
            {participants.map((participant) => (
              <tr key={participant.id}>
                <td className="py-3 text-sm text-foreground">
                  {participant.name[language]}
                </td>
                <td className="py-3">
                  <Badge
                    variant="outline"
                    className={`${engagementColors[participant.engagement]} border`}
                  >
                    {engagementLabels[participant.engagement]}
                  </Badge>
                </td>
                <td className="py-3">
                  {participant.insight ? (
                    <InsightPill insight={participant.insight} />
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      {t("participant.noInsight")}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-2 sm:hidden">
        {participants.map((participant) => (
          <div
            key={participant.id}
            className="rounded-lg border border-white/20 bg-white/20 p-3"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">
                {participant.name[language]}
              </span>
              <Badge
                variant="outline"
                className={`${engagementColors[participant.engagement]} border text-xs`}
              >
                {engagementLabels[participant.engagement]}
              </Badge>
            </div>
            {participant.insight && (
              <InsightPill insight={participant.insight} />
            )}
          </div>
        ))}

        {/* Mobile AI Insight Carousel */}
        {allInsights.length > 0 && (
          <div className="mt-4 pt-3 border-t border-white/30">
            <AIInsightCarousel insights={allInsights} language={language} />
          </div>
        )}
      </div>
    </div>
  )
}

interface InsightCarouselProps {
  insights: { name: { he: string; en: string }; insight: string }[]
  language: "he" | "en"
}

function AIInsightCarousel({ insights, language }: InsightCarouselProps) {
  const { t } = useLanguage()

  return (
    <div>
      <h4 className="mb-2 text-xs font-medium text-muted-foreground">
        {t("insights.aiInsights")}
      </h4>
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {insights.map((item, idx) => (
          <div
            key={idx}
            className="flex shrink-0 flex-col gap-1 rounded-lg border border-white/30 bg-white/40 p-2"
          >
            <span className="text-xs font-medium text-foreground">
              {item.name[language]}
            </span>
            <InsightPill insight={item.insight} />
          </div>
        ))}
      </div>
    </div>
  )
}

function InsightPill({ insight }: { insight: string }) {
  const { t } = useLanguage()

  const insightLabels: Record<string, string> = {
    withdrawal: t("insights.withdrawal"),
    positiveProgress: t("insights.positiveProgress"),
    highEmotion: t("insights.highEmotion"),
    needsAttention: t("insights.needsAttention"),
  }

  const isWarning = insight === "withdrawal" || insight === "needsAttention"
  const isPositive = insight === "positiveProgress"
  const isEmotion = insight === "highEmotion"

  let colorClass = "bg-muted text-muted-foreground"
  if (isWarning) {
    colorClass = "bg-status-red/20 text-status-red"
  } else if (isPositive) {
    colorClass = "bg-status-green/20 text-status-green"
  } else if (isEmotion) {
    colorClass = "bg-status-yellow/20 text-status-yellow"
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium sm:px-2.5 sm:py-1 ${colorClass}`}
    >
      {isWarning && <span className="ltr:mr-1 rtl:ml-1">!</span>}
      {insightLabels[insight] || insight}
    </span>
  )
}
