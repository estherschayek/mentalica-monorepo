"use client"
import React, { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { ShieldAlert, X, Plus } from "lucide-react"

interface SafetyKeywordsProps { t: Record<string, string>; keywords: string[]; onKeywordsChange: (k: string[]) => void }

export function SafetyKeywords({ t, keywords, onKeywordsChange }: SafetyKeywordsProps) {
  const [newKeyword, setNewKeyword] = useState("")
  const addKeyword = () => { const trimmed = newKeyword.trim(); if (trimmed && !keywords.includes(trimmed)) { onKeywordsChange([...keywords, trimmed]); setNewKeyword("") } }
  const removeKeyword = (kw: string) => { onKeywordsChange(keywords.filter((k) => k !== kw)) }
  const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === "Enter") { e.preventDefault(); addKeyword() } }

  return (
    <section className="m-card rounded-3xl p-6 border-red-100">
      <div className="flex items-center gap-3 mb-2">
        <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-red-50">
          <ShieldAlert className="h-4.5 w-4.5 text-destructive" />
        </div>
        <h2 className="text-xl font-extrabold text-foreground">{t.safetyFeatures}</h2>
      </div>
      <Label className="text-lg font-bold text-muted-foreground">{t.securityKeywords}</Label>
      <p className="text-sm text-muted-foreground mb-3">{t.securityKeywordsDesc}</p>
      <div className="flex gap-2 mb-3">
        <Input value={newKeyword} onChange={(e) => setNewKeyword(e.target.value)} onKeyDown={handleKeyDown} placeholder={t.keywordPlaceholder} className="m-input flex-1" />
        <Button type="button" variant="outline" onClick={addKeyword} className="h-[2.75rem] text-sm rounded-xl bg-transparent border border-[hsl(150,10%,88%)] text-foreground px-4 font-bold hover:bg-red-50 hover:text-destructive hover:border-red-200 transition-all">
          <Plus className="h-4 w-4 ltr:mr-1 rtl:ml-1" />{t.addKeyword}
        </Button>
      </div>
      {keywords.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {keywords.map((keyword) => (
            <Badge key={keyword} variant="outline" className="bg-red-50 text-destructive border-red-200 text-xs px-3 py-1.5 rounded-full font-bold">
              {keyword}
              <button type="button" onClick={() => removeKeyword(keyword)} className="ltr:ml-2 rtl:mr-2 hover:text-red-800 transition-colors" aria-label={`Remove ${keyword}`}><X className="h-3.5 w-3.5" /></button>
            </Badge>
          ))}
        </div>
      )}
    </section>
  )
}
