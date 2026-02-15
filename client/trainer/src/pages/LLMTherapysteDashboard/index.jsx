import { useState, useEffect } from "react"
import { isRtl, sampleData } from "@/lib/i18n"
import { DashboardHeader } from "@/components/dashboard-header"
import { InteractionCard } from "@/components/interaction-card"
import { TherapistActions } from "@/components/therapist-actions"
import { NavigationFooter } from "@/components/navigation-footer"

const LLMTherapysteDashboard = () => {
  const [locale, setLocale] = useState("he")
  const rtl = isRtl(locale)

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = rtl ? "rtl" : "ltr"
  }, [locale, rtl])

  const data = sampleData[locale]
  const [editedAiResponse, setEditedAiResponse] = useState(data.aiResponse)

  useEffect(() => {
    setEditedAiResponse(data.aiResponse)
  }, [data.aiResponse])

  return (
    <div className="bg-gradient-ethereal flex min-h-screen flex-col bg-background">
      <DashboardHeader locale={locale} onChangeLocale={setLocale} />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8 sm:gap-8 sm:px-8 sm:py-10">
        <InteractionCard
          locale={locale}
          questionText={data.question}
          userResponseText={data.userResponse}
          aiResponseText={editedAiResponse}
          onAiResponseChange={setEditedAiResponse}
        />

        <TherapistActions locale={locale} />
      </main>

      <NavigationFooter locale={locale} />
    </div>
  )
}

export default LLMTherapysteDashboard;