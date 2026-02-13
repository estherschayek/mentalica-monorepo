"use client"

import { useState, useEffect } from "react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { ParticipantTable } from "./participant-table"
import { GroupActions } from "./group-actions"
import { TrendingUp, TrendingDown, Users, Clock, Activity, Timer } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import type { SearchByType } from "./top-bar"

interface GroupListProps {
  searchQuery: string
  searchBy: SearchByType
  statusFilter: string[]
  emotionalFilter: string[]
  groupTypeFilter: string[]
  timeFilter: string[]
}

// Helper to calculate end time from now
const getEndTime = (minutesFromNow: number): Date => {
  const now = new Date()
  return new Date(now.getTime() + minutesFromNow * 60 * 1000)
}

const getStartTime = (minutesBefore: number): string => {
  const now = new Date()
  const start = new Date(now.getTime() - minutesBefore * 60 * 1000)
  return `${start.getHours().toString().padStart(2, "0")}:${start.getMinutes().toString().padStart(2, "0")}`
}

// Mock data for groups
const mockGroups = [
  {
    id: "1",
    name: { he: "קבוצת תמיכה - חרדה", en: "Support Group - Anxiety" },
    facilitator: { he: "דנה כהן", en: "Dana Cohen" },
    status: "active" as const,
    type: "anxiety" as const,
    participants: { current: 6, max: 8 },
    moodTrend: 0.5,
    tension: "low" as const,
    startTime: getStartTime(45),
    endTime: getEndTime(45),
    startedMinutesAgo: 45,
    emotionalStatus: "positive" as const,
    members: [
      {
        id: "1",
        name: { he: "יעל לוי", en: "Yael Levi" },
        engagement: "high" as const,
        insight: null,
      },
      {
        id: "2",
        name: { he: "אורי כהן", en: "Ori Cohen" },
        engagement: "medium" as const,
        insight: "highEmotion",
      },
      {
        id: "3",
        name: { he: "מיכל רוזן", en: "Michal Rosen" },
        engagement: "low" as const,
        insight: "withdrawal",
      },
      {
        id: "4",
        name: { he: "דני גולד", en: "Danny Gold" },
        engagement: "high" as const,
        insight: null,
      },
      {
        id: "5",
        name: { he: "שירה אביב", en: "Shira Aviv" },
        engagement: "medium" as const,
        insight: null,
      },
      {
        id: "6",
        name: { he: "נועם שרון", en: "Noam Sharon" },
        engagement: "high" as const,
        insight: "positiveProgress",
      },
    ],
  },
  {
    id: "2",
    name: { he: "קבוצת התמודדות - דיכאון", en: "Coping Group - Depression" },
    facilitator: { he: "יוסי לוי", en: "Yossi Levi" },
    status: "critical" as const,
    type: "support" as const,
    participants: { current: 5, max: 6 },
    moodTrend: -0.3,
    tension: "high" as const,
    startTime: getStartTime(70),
    endTime: getEndTime(8),
    startedMinutesAgo: 70,
    emotionalStatus: "negative" as const,
    members: [
      {
        id: "7",
        name: { he: "רון שפירא", en: "Ron Shapira" },
        engagement: "low" as const,
        insight: "withdrawal",
      },
      {
        id: "8",
        name: { he: "עדי ברק", en: "Adi Barak" },
        engagement: "medium" as const,
        insight: "highEmotion",
      },
      {
        id: "9",
        name: { he: "תומר גל", en: "Tomer Gal" },
        engagement: "high" as const,
        insight: null,
      },
      {
        id: "10",
        name: { he: "מאיה דוד", en: "Maya David" },
        engagement: "low" as const,
        insight: "needsAttention",
      },
      {
        id: "11",
        name: { he: "איתן פרץ", en: "Eitan Peretz" },
        engagement: "medium" as const,
        insight: null,
      },
    ],
  },
  {
    id: "3",
    name: { he: "קבוצת צמיחה אישית", en: "Personal Growth Group" },
    facilitator: { he: "מיכל רז", en: "Michal Raz" },
    status: "attention" as const,
    type: "support" as const,
    participants: { current: 7, max: 8 },
    moodTrend: 0.2,
    tension: "medium" as const,
    startTime: getStartTime(15),
    endTime: getEndTime(75),
    startedMinutesAgo: 15,
    emotionalStatus: "neutral" as const,
    members: [
      {
        id: "12",
        name: { he: "ליאור מור", en: "Lior Mor" },
        engagement: "high" as const,
        insight: null,
      },
      {
        id: "13",
        name: { he: "גיל צור", en: "Gil Tzur" },
        engagement: "high" as const,
        insight: "positiveProgress",
      },
      {
        id: "14",
        name: { he: "הילה נגר", en: "Hila Nagar" },
        engagement: "medium" as const,
        insight: null,
      },
      {
        id: "15",
        name: { he: "אמיר קדם", en: "Amir Kedem" },
        engagement: "medium" as const,
        insight: "highEmotion",
      },
      {
        id: "16",
        name: { he: "טל שמש", en: "Tal Shemesh" },
        engagement: "low" as const,
        insight: "withdrawal",
      },
      {
        id: "17",
        name: { he: "נוי אלון", en: "Noy Alon" },
        engagement: "high" as const,
        insight: null,
      },
      {
        id: "18",
        name: { he: "יונתן ברוש", en: "Yonatan Brosh" },
        engagement: "medium" as const,
        insight: null,
      },
    ],
  },
  {
    id: "4",
    name: { he: "קבוצת הורים צעירים", en: "Young Parents Group" },
    facilitator: { he: "נעמה גולן", en: "Naama Golan" },
    status: "active" as const,
    type: "support" as const,
    participants: { current: 4, max: 6 },
    moodTrend: 0.8,
    tension: "low" as const,
    startTime: getStartTime(35),
    endTime: getEndTime(55),
    startedMinutesAgo: 35,
    emotionalStatus: "positive" as const,
    members: [
      {
        id: "19",
        name: { he: "רעות הר", en: "Reut Har" },
        engagement: "high" as const,
        insight: "positiveProgress",
      },
      {
        id: "20",
        name: { he: "עומר סלע", en: "Omer Sela" },
        engagement: "high" as const,
        insight: null,
      },
      {
        id: "21",
        name: { he: "ענבר גפן", en: "Inbar Geffen" },
        engagement: "medium" as const,
        insight: null,
      },
      {
        id: "22",
        name: { he: "בנימין דרור", en: "Benjamin Dror" },
        engagement: "high" as const,
        insight: null,
      },
    ],
  },
  {
    id: "5",
    name: { he: "קבוצת טראומה", en: "Trauma Group" },
    facilitator: { he: "אבי שרון", en: "Avi Sharon" },
    status: "attention" as const,
    type: "trauma" as const,
    participants: { current: 5, max: 6 },
    moodTrend: -0.1,
    tension: "medium" as const,
    startTime: getStartTime(60),
    endTime: getEndTime(25),
    startedMinutesAgo: 60,
    emotionalStatus: "neutral" as const,
    members: [
      {
        id: "23",
        name: { he: "אילן כץ", en: "Ilan Katz" },
        engagement: "medium" as const,
        insight: "highEmotion",
      },
      {
        id: "24",
        name: { he: "רונית בן", en: "Ronit Ben" },
        engagement: "low" as const,
        insight: "withdrawal",
      },
      {
        id: "25",
        name: { he: "דורון פז", en: "Doron Paz" },
        engagement: "high" as const,
        insight: null,
      },
      {
        id: "26",
        name: { he: "שני אור", en: "Shani Or" },
        engagement: "medium" as const,
        insight: "positiveProgress",
      },
      {
        id: "27",
        name: { he: "יובל לב", en: "Yuval Lev" },
        engagement: "high" as const,
        insight: null,
      },
    ],
  },
]

export function GroupList({
  searchQuery,
  searchBy,
  statusFilter,
  emotionalFilter,
  groupTypeFilter,
  timeFilter,
}: GroupListProps) {
  const [expandedGroups, setExpandedGroups] = useState<string[]>([])
  const { t, language, direction } = useLanguage()

  // Filter groups based on search and filters
  const filteredGroups = mockGroups.filter((group) => {
    // Search filter - based on searchBy type
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase()

      if (searchBy === "groupName") {
        const matchesHe = group.name.he.toLowerCase().includes(searchLower)
        const matchesEn = group.name.en.toLowerCase().includes(searchLower)
        if (!matchesHe && !matchesEn) return false
      } else if (searchBy === "facilitator") {
        const matchesHe = group.facilitator.he
          .toLowerCase()
          .includes(searchLower)
        const matchesEn = group.facilitator.en
          .toLowerCase()
          .includes(searchLower)
        if (!matchesHe && !matchesEn) return false
      } else if (searchBy === "participant") {
        const matchesAny = group.members.some(
          (member) =>
            member.name.he.toLowerCase().includes(searchLower) ||
            member.name.en.toLowerCase().includes(searchLower)
        )
        if (!matchesAny) return false
      }
    }

    // Status filter
    if (statusFilter.length > 0 && !statusFilter.includes(group.status)) {
      return false
    }

    // Emotional filter
    if (
      emotionalFilter.length > 0 &&
      !emotionalFilter.includes(group.emotionalStatus)
    ) {
      return false
    }

    // Group type filter
    if (groupTypeFilter.length > 0 && !groupTypeFilter.includes(group.type)) {
      return false
    }

    // Time filter
    if (timeFilter.length > 0) {
      const minutesRemaining = Math.floor(
        (group.endTime.getTime() - Date.now()) / 60000
      )

      if (
        timeFilter.includes("startedLastHour") &&
        group.startedMinutesAgo > 60
      ) {
        return false
      }
      if (
        timeFilter.includes("endingNext30") &&
        (minutesRemaining > 30 || minutesRemaining < 0)
      ) {
        return false
      }
    }

    return true
  })

  return (
    <div className="rounded-2xl border border-white/40 bg-white/40 p-3 backdrop-blur-xl sm:p-4">
      <h2 className="mb-3 text-base font-semibold text-foreground sm:mb-4 sm:text-lg">
        {t("groups.title")}
      </h2>

      {filteredGroups.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">
          {t("groups.noResults")}
        </div>
      ) : (
        <Accordion
          type="multiple"
          value={expandedGroups}
          onValueChange={setExpandedGroups}
          className="space-y-2 sm:space-y-3"
        >
          {filteredGroups.map((group) => (
            <GroupCard key={group.id} group={group} language={language} />
          ))}
        </Accordion>
      )}
    </div>
  )
}

interface GroupCardProps {
  group: (typeof mockGroups)[0]
  language: "he" | "en"
}

function GroupCard({ group, language }: GroupCardProps) {
  const { t, direction } = useLanguage()
  const [timeLeft, setTimeLeft] = useState<string>("")
  const [minutesLeft, setMinutesLeft] = useState<number>(0)

  // Live countdown timer
  useEffect(() => {
    const updateTimer = () => {
      const now = Date.now()
      const end = group.endTime.getTime()
      const diff = end - now

      if (diff <= 0) {
        setTimeLeft("00:00")
        setMinutesLeft(0)
        return
      }

      const minutes = Math.floor(diff / 60000)
      const seconds = Math.floor((diff % 60000) / 1000)
      setTimeLeft(
        `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
      )
      setMinutesLeft(minutes)
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [group.endTime])

  const statusColors = {
    active: "bg-status-green",
    attention: "bg-status-yellow",
    critical: "bg-status-red",
  }

  const tensionColors = {
    low: "bg-status-green/20 text-status-green",
    medium: "bg-status-yellow/20 text-status-yellow",
    high: "bg-status-red/20 text-status-red",
  }

  const tensionLabels = {
    low: t("groups.tensionLow"),
    medium: t("groups.tensionMedium"),
    high: t("groups.tensionHigh"),
  }

  // Format end time for display
  const endTimeFormatted = `${group.endTime.getHours().toString().padStart(2, "0")}:${group.endTime.getMinutes().toString().padStart(2, "0")}`

  return (
    <AccordionItem
      value={group.id}
      className="relative overflow-hidden rounded-xl border border-white/40 bg-white/50 backdrop-blur-sm transition-all duration-200"
    >
      <div
        className={`absolute top-0 h-full w-1 ${statusColors[group.status]} ${
          direction === "rtl" ? "right-0" : "left-0"
        }`}
      />
      <AccordionTrigger className="px-3 py-3 hover:no-underline sm:px-4 sm:py-4 [&[data-state=open]>div]:pb-0">
        <div className="relative flex w-full items-center gap-2 sm:gap-4">
          {/* Content with padding for the bar */}
          <div
            className={`flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
              direction === "rtl" ? "pr-4" : "pl-4"
            }`}
          >
            <div className="min-w-0">
              <h3 className="truncate text-sm font-medium text-foreground sm:text-base">
                {group.name[language]}
              </h3>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:gap-4 sm:text-sm">
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  {group.participants.current}/{group.participants.max}{" "}
                  {t("groups.participants")}
                </span>
                {/* Start/End time - hidden on mobile, shown in expanded */}
                <span className="hidden items-center gap-1 sm:flex">
                  <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  {group.startTime} - {endTimeFormatted}
                </span>
                {/* Live Countdown Timer */}
                <span
                  className={`flex items-center gap-1 rounded-full px-2 py-0.5 font-mono font-medium ${
                    minutesLeft < 10
                      ? "animate-pulse bg-status-red/20 text-status-red"
                      : "bg-primary/10 text-primary"
                  }`}
                >
                  <Timer className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  {timeLeft} {t("groups.timeLeft")}
                </span>
              </div>
            </div>

            {/* Tension Level + Mood Trend */}
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {/* Tension Level */}
              <div
                className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs sm:px-3 sm:py-1 sm:text-sm ${tensionColors[group.tension]}`}
              >
                <Activity className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="font-medium">
                  {t("groups.tension")}: {tensionLabels[group.tension]}
                </span>
              </div>

              {/* Mood Trend */}
              <div
                className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs sm:px-3 sm:py-1 sm:text-sm ${
                  group.moodTrend >= 0
                    ? "bg-status-green/10 text-status-green"
                    : "bg-status-red/10 text-status-red"
                }`}
              >
                {group.moodTrend >= 0 ? (
                  <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4" />
                ) : (
                  <TrendingDown className="h-3 w-3 sm:h-4 sm:w-4" />
                )}
                <span className="font-medium">
                  {group.moodTrend >= 0 ? "+" : ""}
                  {group.moodTrend.toFixed(1)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </AccordionTrigger>

      <AccordionContent className="px-3 pb-3 sm:px-4 sm:pb-4">
        <div
          className={`mt-2 overflow-hidden rounded-xl border border-white/30 bg-white/30 p-3 sm:p-4 ${
            direction === "rtl" ? "mr-3" : "ml-3"
          }`}
        >
          {/* Mobile-only time info */}
          <div className="mb-3 flex items-center gap-3 border-b border-white/30 pb-3 text-sm text-muted-foreground sm:hidden">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {t("groups.startTime")}: {group.startTime}
            </span>
            <span className="flex items-center gap-1">
              {t("groups.endTime")}: {endTimeFormatted}
            </span>
          </div>
          <ParticipantTable participants={group.members} language={language} />
          <GroupActions groupId={group.id} />
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}
