"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Save, Check, Sparkles } from "lucide-react"
import { type Language, rtlLanguages, translations } from "@/lib/translations"
import { HeaderInfo } from "./header-info"
import { OpeningText } from "./opening-text"
import { AIAgents } from "./ai-agents"
import { SafetyKeywords } from "./safety-keywords"
import { MeetingTopics, type Topic } from "./meeting-topics"
import { DiscussionTopicsTable, type DiscussionTopic } from "./discussion-topics-table"
import { RulesProcedures } from "./rules-procedures"
import { DataTables } from "./data-tables"
import { LinksTable } from "./links-table"
import { KeywordsTable } from "./keywords-table"
import { LanguageSwitcher } from "./language-switcher"
import { BackgroundBlobs } from "@/components/background-blobs"

export function GroupRouterPage() {
  const [language, setLanguage] = useState<Language>("he")
  const [saved, setSaved] = useState(false)
  const [routerId, setRouterId] = useState("GR-2026-0042")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [therapistName] = useState("Dr. Sarah Cohen")
  const [routerSubject, setRouterSubject] = useState("")
  const [riskLevel, setRiskLevel] = useState(2)
  const [openingText, setOpeningText] = useState("")
  const [managementPrompt, setManagementPrompt] = useState("")
  const [professionalPrompt, setProfessionalPrompt] = useState("")
  const [keywords, setKeywords] = useState<string[]>(["suicide", "self-harm", "danger"])
  const [topics, setTopics] = useState<Topic[]>([
    { id: "1", title: "", explanation: "" },
    { id: "2", title: "", explanation: "" },
    { id: "3", title: "", explanation: "" },
  ])
  const [discussionTopics, setDiscussionTopics] = useState<DiscussionTopic[]>([
    { id: "dt-1", code: "T-001", name: "", role: "opening", timeMinutes: 10, presentationText: "" },
    { id: "dt-2", code: "T-002", name: "", role: "discussion", timeMinutes: 15, presentationText: "" },
    { id: "dt-3", code: "T-003", name: "", role: "closing", timeMinutes: 10, presentationText: "" },
  ])
  const [expressionRules, setExpressionRules] = useState("")
  const [responseRules, setResponseRules] = useState("")
  const [behaviorRules, setBehaviorRules] = useState("")

  const t = translations[language]
  const isRTL = rtlLanguages.includes(language)
  const handleSave = useCallback(() => { setSaved(true); setTimeout(() => setSaved(false), 2000) }, [])

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="min-h-screen">
      <BackgroundBlobs />

      {/* Navbar -- glassmorphism */}
      <nav className="sticky top-0 z-50" style={{ background: "rgba(255,255,255,0.55)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderBottom: "1px solid rgba(255,255,255,0.6)", boxShadow: "0 4px 24px rgba(76,184,196,0.06), inset 0 -1px 0 rgba(255,255,255,0.4)" }}>
        <div className="mx-auto max-w-[1400px] flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-2.5">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-gradient-to-br from-[#4CB8C4] to-[#3B82F6] shadow-lg shadow-[#4CB8C4]/25">
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-lg sm:text-xl font-extrabold bg-gradient-to-r from-[#4CB8C4] to-[#3B82F6] bg-clip-text text-transparent">Mentalica</span>
              <span className="text-[10px] sm:text-xs text-muted-foreground font-medium hidden sm:block">Group Router</span>
            </div>
          </div>
          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <LanguageSwitcher language={language} onLanguageChange={setLanguage} label={t.language} />
            <Button onClick={handleSave} className="h-10 sm:h-11 px-5 sm:px-6 rounded-full m-btn-cta text-base sm:text-lg font-bold whitespace-nowrap" disabled={saved}>
              {saved ? <><Check className="h-4 w-4 sm:h-5 sm:w-5 ltr:mr-2 rtl:ml-2" /><span>{t.saved}</span></> : <><Save className="h-4 w-4 sm:h-5 sm:w-5 ltr:mr-2 rtl:ml-2" /><span>{t.saveConfig}</span></>}
            </Button>
          </div>
        </div>
      </nav>

      {/* Page Title */}
      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 pt-6 pb-2 text-center">
        <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">{t.pageTitle}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t.pageSubtitle}</p>
      </div>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-8 py-5">
        <div className="flex flex-col gap-5">
          <HeaderInfo t={t} routerId={routerId} date={date} therapistName={therapistName} routerSubject={routerSubject} riskLevel={riskLevel} onRouterIdChange={setRouterId} onDateChange={setDate} onRouterSubjectChange={setRouterSubject} onRiskLevelChange={setRiskLevel} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <OpeningText t={t} value={openingText} onChange={setOpeningText} />
            <SafetyKeywords t={t} keywords={keywords} onKeywordsChange={setKeywords} />
          </div>

          <AIAgents t={t} managementPrompt={managementPrompt} professionalPrompt={professionalPrompt} onManagementPromptChange={setManagementPrompt} onProfessionalPromptChange={setProfessionalPrompt} />
          <MeetingTopics t={t} topics={topics} onTopicsChange={setTopics} />
          <DiscussionTopicsTable t={t} topics={discussionTopics} onTopicsChange={setDiscussionTopics} />
          <RulesProcedures t={t} expressionRules={expressionRules} responseRules={responseRules} behaviorRules={behaviorRules} onExpressionRulesChange={setExpressionRules} onResponseRulesChange={setResponseRules} onBehaviorRulesChange={setBehaviorRules} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <LinksTable t={t} routerId={routerId} />
            <KeywordsTable t={t} keywords={keywords} />
          </div>

          <DataTables t={t} routerId={routerId} date={date} therapistName={therapistName} riskLevel={riskLevel} topics={topics} keywords={keywords} />
        </div>
      </main>

      {/* Footer -- glass */}
      <footer className="relative z-10 mt-6" style={{ background: "rgba(255,255,255,0.45)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderTop: "1px solid rgba(255,255,255,0.5)" }}>
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-[#4CB8C4]" />
            <span className="text-sm font-extrabold bg-gradient-to-r from-[#4CB8C4] to-[#3B82F6] bg-clip-text text-transparent">Mentalica</span>
            <span className="text-xs text-muted-foreground">Group Router</span>
          </div>
          <span className="text-xs text-muted-foreground">{t.pageSubtitle}</span>
        </div>
      </footer>
    </div>
  )
}
