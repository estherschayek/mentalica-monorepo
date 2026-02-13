"use client"

import React, { createContext, useContext, useState, useCallback } from "react"

type Language = "he" | "en"
type Direction = "rtl" | "ltr"

interface LanguageContextType {
  language: Language
  direction: Direction
  toggleLanguage: () => void
  t: (key: string) => string
}

// Translation strings - easily replaceable with t('key') pattern
const translations: Record<Language, Record<string, string>> = {
  he: {
    // Top Bar
    "topBar.title": "מרכז שליטה למנחה",
    "topBar.search": "חיפוש קבוצות ומשתתפים...",
    "topBar.online": "מחובר/ת",
    "topBar.busy": "עסוק/ה",
    "topBar.away": "לא זמין/ה",
    "topBar.notifications": "התראות",
    "topBar.settings": "הגדרות",

    // Status Strip
    "status.activeNow": "פעיל עכשיו",
    "status.highRisk": "סיכון גבוה",
    "status.endingSoon": "מסתיים בקרוב",

    // Alerts
    "alerts.title": "התראות אחרונות",
    "alerts.priority.high": "גבוה",
    "alerts.priority.medium": "בינוני",
    "alerts.priority.low": "נמוך",
    "alerts.participantDistress": "מצוקה של משתתף",
    "alerts.withdrawalDetected": "זוהה נסיגה",
    "alerts.highEmotion": "רגש גבוה",
    "alerts.sessionEnding": "מפגש מסתיים",

    // Filter Sidebar
    "filter.title": "סינון",
    "filter.groupStatus": "סטטוס קבוצה",
    "filter.emotionalStatus": "סטטוס רגשי",
    "filter.groupType": "סוג קבוצה",
    "filter.active": "פעיל",
    "filter.attention": "דורש תשומת לב",
    "filter.critical": "קריטי",
    "filter.positive": "חיובי",
    "filter.neutral": "נייטרלי",
    "filter.negative": "שלילי",
    "filter.trauma": "טראומה",
    "filter.anxiety": "חרדה",
    "filter.support": "תמיכה",
    "filter.couples": "זוגות",
    "filter.youth": "נוער",

    // Group List
    "groups.title": "קבוצות פעילות",
    "groups.noResults": "לא נמצאו קבוצות התואמות את החיפוש",
    "groups.participants": "משתתפים",
    "groups.tension": "מתח",
    "groups.tensionLow": "נמוך",
    "groups.tensionMedium": "בינוני",
    "groups.tensionHigh": "גבוה",

    // Participant Table
    "participant.name": "שם",
    "participant.engagement": "רמת מעורבות",
    "participant.insights": "תובנות רגשיות",
    "participant.highEngagement": "מעורבות גבוהה",
    "participant.mediumEngagement": "מעורבות בינונית",
    "participant.lowEngagement": "דיבור מועט",
    "participant.noInsight": "—",

    // AI Insights
    "insights.aiInsights": "תובנות AI",
    "insights.withdrawal": "זוהה נסיגה",
    "insights.positiveProgress": "התקדמות חיובית",
    "insights.highEmotion": "רגש גבוה",
    "insights.needsAttention": "דורש תשומת לב",

    // Group Actions
    "actions.listen": "האזנה",
    "actions.join": "הצטרפות",
    "actions.transcript": "צפייה בתמליל",

    // Mobile
    "mobile.openFilters": "פתח סינון",
    "mobile.closeFilters": "סגור סינון",
    "mobile.applyFilters": "החל סינון",

    // Search
    "search.searchBy": "חיפוש לפי",
    "search.groupName": "שם קבוצה",
    "search.facilitator": "מנחה",
    "search.participant": "משתתף",

    // Time Filters
    "filter.timeRange": "טווח זמן",
    "filter.startedLastHour": "התחילו בשעה האחרונה",
    "filter.endingNext30": "מסתיימים ב-30 דק' הקרובות",

    // Group Time Info
    "groups.startTime": "התחלה",
    "groups.endTime": "סיום",
    "groups.timeLeft": "נותר",
    "groups.minutesShort": "דק'",
  },
  en: {
    // Top Bar
    "topBar.title": "Facilitator Control Center",
    "topBar.search": "Search groups and participants...",
    "topBar.online": "Online",
    "topBar.busy": "Busy",
    "topBar.away": "Away",
    "topBar.notifications": "Notifications",
    "topBar.settings": "Settings",

    // Status Strip
    "status.activeNow": "Active Now",
    "status.highRisk": "High Risk",
    "status.endingSoon": "Ending Soon",

    // Alerts
    "alerts.title": "Recent Alerts",
    "alerts.priority.high": "High",
    "alerts.priority.medium": "Medium",
    "alerts.priority.low": "Low",
    "alerts.participantDistress": "Participant distress",
    "alerts.withdrawalDetected": "Withdrawal detected",
    "alerts.highEmotion": "High emotion",
    "alerts.sessionEnding": "Session ending",

    // Filter Sidebar
    "filter.title": "Filters",
    "filter.groupStatus": "Group Status",
    "filter.emotionalStatus": "Emotional Status",
    "filter.groupType": "Group Type",
    "filter.active": "Active",
    "filter.attention": "Needs Attention",
    "filter.critical": "Critical",
    "filter.positive": "Positive",
    "filter.neutral": "Neutral",
    "filter.negative": "Negative",
    "filter.trauma": "Trauma",
    "filter.anxiety": "Anxiety",
    "filter.support": "Support",
    "filter.couples": "Couples",
    "filter.youth": "Youth",

    // Group List
    "groups.title": "Active Groups",
    "groups.noResults": "No groups match your search",
    "groups.participants": "participants",
    "groups.tension": "Tension",
    "groups.tensionLow": "Low",
    "groups.tensionMedium": "Medium",
    "groups.tensionHigh": "High",

    // Participant Table
    "participant.name": "Name",
    "participant.engagement": "Engagement Level",
    "participant.insights": "Emotional Insights",
    "participant.highEngagement": "High Engagement",
    "participant.mediumEngagement": "Medium Engagement",
    "participant.lowEngagement": "Low Speaking",
    "participant.noInsight": "—",

    // AI Insights
    "insights.aiInsights": "AI Insights",
    "insights.withdrawal": "Withdrawal detected",
    "insights.positiveProgress": "Positive Progress",
    "insights.highEmotion": "High Emotion",
    "insights.needsAttention": "Needs attention",

    // Group Actions
    "actions.listen": "Listen",
    "actions.join": "Join",
    "actions.transcript": "View Transcript",

    // Mobile
    "mobile.openFilters": "Open Filters",
    "mobile.closeFilters": "Close Filters",
    "mobile.applyFilters": "Apply Filters",

    // Search
    "search.searchBy": "Search by",
    "search.groupName": "Group Name",
    "search.facilitator": "Facilitator",
    "search.participant": "Participant",

    // Time Filters
    "filter.timeRange": "Time Range",
    "filter.startedLastHour": "Started last hour",
    "filter.endingNext30": "Ending next 30 min",

    // Group Time Info
    "groups.startTime": "Start",
    "groups.endTime": "End",
    "groups.timeLeft": "left",
    "groups.minutesShort": "min",
  },
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("he")

  const direction: Direction = language === "he" ? "rtl" : "ltr"

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === "he" ? "en" : "he"))
  }, [])

  const t = useCallback(
    (key: string): string => {
      return translations[language][key] || key
    },
    [language]
  )

  return (
    <LanguageContext.Provider
      value={{ language, direction, toggleLanguage, t }}
    >
      <div dir={direction} className={direction === "rtl" ? "text-right" : "text-left"}>
        {children}
      </div>
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
