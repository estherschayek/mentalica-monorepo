"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { type Language, languageNames } from "@/lib/translations"
import { Globe } from "lucide-react"

interface LanguageSwitcherProps {
  language: Language
  onLanguageChange: (lang: Language) => void
  label: string
}

export function LanguageSwitcher({ language, onLanguageChange, label }: LanguageSwitcherProps) {
  return (
    <div className="flex items-center gap-2">
      <Globe className="h-5 w-5 text-muted-foreground hidden sm:block" />
      <span className="sr-only">{label}</span>
      <Select value={language} onValueChange={(v) => onLanguageChange(v as Language)}>
        <SelectTrigger className="h-10 sm:h-11 w-[120px] sm:w-[150px] text-base sm:text-lg rounded-2xl border border-white/50 shadow-sm text-foreground font-bold transition-all focus:ring-2 focus:ring-[#4CB8C4]/20" style={{ background: "rgba(255,255,255,0.5)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="rounded-2xl border border-white/60 shadow-xl" style={{ background: "rgba(255,255,255,0.85)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}>
          {(Object.entries(languageNames) as [Language, string][]).map(([code, name]) => (
            <SelectItem key={code} value={code} className="text-base sm:text-lg py-2.5 font-semibold">{name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
