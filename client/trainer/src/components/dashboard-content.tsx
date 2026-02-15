"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { DistressSelector } from "./distress-selector"
import { TreatmentSteps } from "./treatment-steps"
import { ConversationTree } from "./conversation-tree"
import { Settings2, Menu, Sparkles, Globe, Check } from "lucide-react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Sidebar } from "./sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface TreatmentStep {
  id: string
  order: number
  description: string
  descriptionHe: string
}

const defaultSteps: Record<string, TreatmentStep[]> = {
  anxiety: [
    { id: "1", order: 1, description: "Identify anxiety triggers", descriptionHe: "זהה גורמי חרדה" },
    { id: "2", order: 2, description: "Practice deep breathing exercises", descriptionHe: "תרגל תרגילי נשימה עמוקה" },
    { id: "3", order: 3, description: "Challenge negative thoughts", descriptionHe: "התמודד עם מחשבות שליליות" },
    { id: "4", order: 4, description: "Develop coping strategies", descriptionHe: "פתח אסטרטגיות התמודדות" },
  ],
  sadness: [
    { id: "1", order: 1, description: "Acknowledge and validate feelings", descriptionHe: "הכר ואמת את הרגשות" },
    { id: "2", order: 2, description: "Identify sources of sadness", descriptionHe: "זהה מקורות לעצב" },
    { id: "3", order: 3, description: "Engage in positive activities", descriptionHe: "עסוק בפעילויות חיוביות" },
  ],
  anger: [
    { id: "1", order: 1, description: "Recognize anger signals", descriptionHe: "זהה סימני כעס" },
    { id: "2", order: 2, description: "Take a timeout to cool down", descriptionHe: "קח הפסקה להירגע" },
    { id: "3", order: 3, description: "Express feelings constructively", descriptionHe: "בטא רגשות בצורה בונה" },
  ],
}

type Language = "he" | "en" | "ar" | "de" | "fr" | "it"

const languages: { code: Language; label: string; rtl: boolean }[] = [
  { code: "he", label: "עברית", rtl: true },
  { code: "en", label: "English", rtl: false },
  { code: "ar", label: "العربية", rtl: true },
  { code: "de", label: "Deutsch", rtl: false },
  { code: "fr", label: "Français", rtl: false },
  { code: "it", label: "Italiano", rtl: false },
]

const translations: Record<Language, { title: string; subtitle: string; badge: string }> = {
  he: { title: "טקסט 1", subtitle: "טקסט 2", badge: "הפלטפורמה המתקדמת בישראל" },
  en: { title: "Text 1", subtitle: "Text 2", badge: "Advanced Platform in Israel" },
  ar: { title: "نص 1", subtitle: "نص 2", badge: "المنصة المتقدمة في إسرائيل" },
  de: { title: "Text 1", subtitle: "Text 2", badge: "Die fortschrittliche Plattform in Israel" },
  fr: { title: "Texte 1", subtitle: "Texte 2", badge: "La plateforme avancée en Israël" },
  it: { title: "Testo 1", subtitle: "Testo 2", badge: "La piattaforma avanzata in Israele" },
}

export function DashboardContent() {
  const [language, setLanguage] = useState<Language>("he")
  const [selectedDistress, setSelectedDistress] = useState("anxiety")
  const [treatmentSteps, setTreatmentSteps] = useState<Record<string, TreatmentStep[]>>(defaultSteps)

  const isRTL = languages.find(l => l.code === language)?.rtl ?? false
  const t = translations[language]

  useEffect(() => {
    document.documentElement.dir = isRTL ? "rtl" : "ltr"
    document.documentElement.lang = language
  }, [isRTL, language])

  const handleDistressChange = (value: string) => {
    setSelectedDistress(value)
  }

  const handleStepsChange = (steps: TreatmentStep[]) => {
    setTreatmentSteps((prev) => ({
      ...prev,
      [selectedDistress]: steps,
    }))
  }

  const currentSteps = treatmentSteps[selectedDistress] || []

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Clean Mentalica-style background - pure white with subtle warmth */}
      <div className="fixed inset-0 bg-white -z-10" />

      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar isRTL={isRTL} language={language} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header - Premium Mentalica style */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile Menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden rounded-xl h-10 w-10">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side={isRTL ? "right" : "left"} className="p-0 w-72 border-0">
                <Sidebar isRTL={isRTL} language={language} />
              </SheetContent>
            </Sheet>

            <div>
              <h1 className="text-3xl font-extrabold bg-gradient-to-r from-[#2DA3A8] via-[#9B8ADE] to-[#E879A9] bg-clip-text text-transparent">
                {t.title}
              </h1>
              <p className="text-lg text-gray-500 hidden sm:block font-medium">
                {t.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="default"
                  className="gap-2 rounded-xl border-gray-200 bg-white hover:bg-gray-50 h-10 px-4 text-base font-medium"
                >
                  <Globe className="w-5 h-5 text-[#2DA3A8]" />
                  <span>{languages.find(l => l.code === language)?.label}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-xl min-w-[160px] p-1">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className="flex items-center justify-between rounded-lg cursor-pointer text-base py-2.5 px-3"
                  >
                    <span>{lang.label}</span>
                    {language === lang.code && <Check className="w-5 h-5 text-[#2DA3A8]" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10">
              <Settings2 className="w-5 h-5 text-muted-foreground" />
            </Button>
          </div>
        </header>

        {/* Content Area - Compact Mentalica spacing */}
        <main className="flex-1 overflow-auto p-3 lg:p-4">
          <div className="max-w-6xl mx-auto space-y-3">
            {/* Badge - Mentalica style */}
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#E8F5F3] border border-[#2DA3A8]/15 shadow-sm">
                <Sparkles className="w-5 h-5 text-[#2DA3A8]" />
                <span className="text-lg font-semibold text-[#2DA3A8]">{t.badge}</span>
              </div>
            </div>

            {/* Top Section - Distress Selector */}
            <DistressSelector
              isRTL={isRTL}
              language={language}
              selectedDistress={selectedDistress}
              onDistressChange={handleDistressChange}
            />

            {/* Two Column Layout for Treatment Steps and Conversation Tree */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
              <TreatmentSteps
                isRTL={isRTL}
                language={language}
                distressType={selectedDistress}
                steps={currentSteps}
                onStepsChange={handleStepsChange}
              />

              <ConversationTree
                isRTL={isRTL}
                language={language}
                distressType={selectedDistress}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
