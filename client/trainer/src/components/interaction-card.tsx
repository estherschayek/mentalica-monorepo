"use client"

import React, { useState, useRef, useEffect } from "react"
import { MessageSquare, User, Sparkles, Pencil } from "lucide-react"
import type { Locale } from "@/lib/i18n"
import { translations } from "@/lib/i18n"

interface InteractionCardProps {
  locale: Locale
  questionText: string
  userResponseText: string
  aiResponseText: string
  onAiResponseChange?: (newText: string) => void
}

function ContentBlock({
  icon: Icon,
  label,
  content,
  variant,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  content: string
  variant: "question" | "user" | "ai"
}) {
  const styles = {
    question: {
      wrapper:
        "border-[#A594F9]/20 bg-gradient-to-br from-[#A594F9]/[0.06] to-[#3B82F6]/[0.03]",
      iconWrap: "bg-[#A594F9]/15 glow-purple",
      iconColor: "text-[#A594F9]",
      labelColor: "text-[#A594F9]",
    },
    user: {
      wrapper:
        "border-border/40 bg-gradient-to-br from-secondary/60 to-secondary/30",
      iconWrap: "bg-muted",
      iconColor: "text-muted-foreground",
      labelColor: "text-muted-foreground",
    },
    ai: {
      wrapper:
        "border-[#06B6D4]/20 bg-gradient-to-br from-[#06B6D4]/[0.06] to-[#06B6D4]/[0.02]",
      iconWrap: "bg-[#06B6D4]/15 glow-cyan",
      iconColor: "text-[#06B6D4]",
      labelColor: "text-[#06B6D4]",
    },
  }

  const s = styles[variant]

  return (
    <div
      className={`group rounded-3xl border ${s.wrapper} p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-mentalica-lg`}
    >
      <div className="mb-4 flex items-center gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-2xl ${s.iconWrap} transition-transform duration-300 group-hover:scale-110`}
        >
          <Icon className={`h-5 w-5 ${s.iconColor}`} />
        </div>
        <span className={`text-sm font-bold ${s.labelColor}`}>{label}</span>
      </div>
      <p className="text-sm leading-7 text-foreground/75">{content}</p>
    </div>
  )
}

function EditableAiBlock({
  label,
  content,
  onContentChange,
  clickToEditLabel,
  editingLabel,
}: {
  label: string
  content: string
  onContentChange?: (newText: string) => void
  clickToEditLabel: string
  editingLabel: string
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(content)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setEditValue(content)
  }, [content])

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus()
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [isEditing])

  const handleClick = () => {
    if (!isEditing) {
      setIsEditing(true)
    }
  }

  const handleBlur = () => {
    setIsEditing(false)
    if (editValue.trim() !== content) {
      onContentChange?.(editValue.trim())
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setEditValue(content)
      setIsEditing(false)
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditValue(e.target.value)
    e.target.style.height = "auto"
    e.target.style.height = `${e.target.scrollHeight}px`
  }

  return (
    <div
      className={`group relative cursor-pointer rounded-3xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-mentalica-lg ${
        isEditing
          ? "border-[#06B6D4]/50 bg-gradient-to-br from-[#06B6D4]/[0.1] to-[#06B6D4]/[0.04] ring-2 ring-[#06B6D4]/30"
          : "border-[#06B6D4]/20 bg-gradient-to-br from-[#06B6D4]/[0.06] to-[#06B6D4]/[0.02]"
      } p-6`}
      onClick={handleClick}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#06B6D4]/15 glow-cyan transition-transform duration-300 group-hover:scale-110">
            <Sparkles className="h-5 w-5 text-[#06B6D4]" />
          </div>
          <span className="text-sm font-bold text-[#06B6D4]">{label}</span>
        </div>

        <div
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all duration-300 ${
            isEditing
              ? "bg-[#06B6D4]/20 text-[#06B6D4]"
              : "bg-[#06B6D4]/10 text-[#06B6D4]/70 opacity-0 group-hover:opacity-100"
          }`}
        >
          <Pencil className="h-3 w-3" />
          <span>{isEditing ? editingLabel : clickToEditLabel}</span>
        </div>
      </div>

      {isEditing ? (
        <textarea
          ref={textareaRef}
          value={editValue}
          onChange={handleInput}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="w-full resize-none rounded-2xl border border-[#06B6D4]/20 bg-card/80 p-4 text-sm leading-7 text-foreground/90 outline-none backdrop-blur-sm transition-colors focus:border-[#06B6D4]/40 focus:bg-card"
          rows={3}
        />
      ) : (
        <p className="text-sm leading-7 text-foreground/75 transition-colors group-hover:text-foreground/90">
          {editValue}
        </p>
      )}
    </div>
  )
}

export function InteractionCard({
  locale,
  questionText,
  userResponseText,
  aiResponseText,
  onAiResponseChange,
}: InteractionCardProps) {
  const t = translations[locale]

  return (
    <div className="overflow-hidden rounded-3xl border border-border/30 bg-card shadow-mentalica">
      {/* Header */}
      <div className="border-b border-border/20 bg-gradient-mentalica px-7 py-5 sm:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-gradient-mentalica text-xl font-extrabold text-foreground">
              {t.interactionTitle}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t.interactionSubtitle}
            </p>
          </div>
          <div className="hidden items-center gap-3 sm:flex">
            <span className="rounded-full bg-gradient-mentalica-strong px-4 py-1.5 text-xs font-bold text-card shadow-mentalica">
              {t.questionNumber} #4
            </span>
            <span className="rounded-full border border-border/30 bg-secondary/60 px-4 py-1.5 text-xs font-semibold text-muted-foreground">
              {t.sessionLabel} #12
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 sm:p-8">
        <div className="grid gap-5 lg:grid-cols-3">
          <ContentBlock
            icon={MessageSquare}
            label={t.questionLabel}
            content={questionText}
            variant="question"
          />
          <ContentBlock
            icon={User}
            label={t.userResponseLabel}
            content={userResponseText}
            variant="user"
          />
          <EditableAiBlock
            label={t.aiResponseLabel}
            content={aiResponseText}
            onContentChange={onAiResponseChange}
            clickToEditLabel={t.clickToEdit}
            editingLabel={t.editing}
          />
        </div>
      </div>
    </div>
  )
}
