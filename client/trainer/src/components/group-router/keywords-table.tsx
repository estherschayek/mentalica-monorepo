"use client"
import React, { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { KeyRound, Plus, Trash2, GripVertical } from "lucide-react"

interface KeywordEntry { id: string; sequence: number; phrase: string }
interface KeywordsTableProps { t: Record<string, string>; keywords: string[] }

export function KeywordsTable({ t, keywords: initialKeywords }: KeywordsTableProps) {
  const [entries, setEntries] = useState<KeywordEntry[]>(initialKeywords.map((kw, i) => ({ id: `kw-${i}`, sequence: i + 1, phrase: kw })))
  const [newPhrase, setNewPhrase] = useState("")
  const addEntry = () => { const trimmed = newPhrase.trim(); if (!trimmed) return; setEntries([...entries, { id: crypto.randomUUID(), sequence: entries.length + 1, phrase: trimmed }]); setNewPhrase("") }
  const removeEntry = (id: string) => { setEntries(entries.filter((e) => e.id !== id).map((e, i) => ({ ...e, sequence: i + 1 }))) }
  const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === "Enter") { e.preventDefault(); addEntry() } }

  return (
    <section className="m-card rounded-3xl p-6">
      <div className="flex items-center gap-3 mb-3">
        <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-gradient-to-br from-[#4CB8C4]/15 to-[#3B82F6]/15">
          <KeyRound className="h-4.5 w-4.5 text-[#3B82F6]" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-foreground">{t.tableKeywords}</h2>
            <Badge className="bg-gradient-to-r from-[#4CB8C4]/10 to-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20 text-xs font-bold px-2.5 py-1 rounded-full">{t.dtTableTag?.replace("2", "4") || "Table 4"}</Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">{t.keywordsTableDesc || "Sequence of words and key phrases for session monitoring"}</p>
        </div>
      </div>

      <div className="flex gap-2 mb-3">
        <Input value={newPhrase} onChange={(e) => setNewPhrase(e.target.value)} onKeyDown={handleKeyDown} placeholder={t.keywordPlaceholder} className="m-input flex-1" />
        <Button type="button" onClick={addEntry} className="h-[2.75rem] text-sm rounded-xl m-btn-cta px-4 font-bold">
          <Plus className="h-4 w-4 ltr:mr-1 rtl:ml-1" />{t.addKeyword}
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        {entries.map((entry) => (
          <div key={entry.id} className="flex items-center gap-3 m-subcard rounded-xl bg-gradient-to-br from-[#3B82F6]/[0.05] to-transparent p-3 group hover:border-[#3B82F6]/25 transition-all">
            <div className="flex items-center gap-2 shrink-0">
              <GripVertical className="h-4 w-4 text-muted-foreground/25" />
              <div className="flex items-center justify-center h-7 w-7 rounded-lg bg-[#3B82F6]/10">
                <span className="text-xs font-bold text-[#3B82F6]">{entry.sequence}</span>
              </div>
            </div>
            <div className="flex-1">
              <Label className="sr-only">{t.colKeywordPhrase}</Label>
              <span className="text-base font-semibold text-foreground">{entry.phrase}</span>
            </div>
            <Badge variant="outline" className="bg-red-50 text-destructive border-red-200 text-xs px-2.5 py-1 rounded-full font-bold shrink-0">{t.colKeywordPhrase}</Badge>
            <Button type="button" size="sm" variant="ghost" onClick={() => removeEntry(entry.id)} className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all shrink-0" aria-label={t.removeTopic}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
        {entries.length === 0 && (
          <div className="text-center py-8 text-muted-foreground rounded-xl border border-dashed border-[hsl(150,10%,88%)]">
            <KeyRound className="h-8 w-8 mx-auto mb-2 opacity-15" />
            <p className="text-sm font-semibold">{t.noData}</p>
          </div>
        )}
      </div>

      {entries.length > 0 && (
        <div className="mt-3 px-4 py-2 rounded-xl bg-gradient-to-r from-[#4CB8C4]/5 to-[#3B82F6]/5 border border-[#4CB8C4]/10">
          <span className="text-sm text-muted-foreground font-bold">{t.colSequence}: <span className="text-[#3B82F6] font-extrabold">{entries.length}</span> {t.tableKeywords?.toLowerCase()?.split(" ")[0]}</span>
        </div>
      )}
    </section>
  )
}
