"use client"
import React, { useRef, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Trash2, TableIcon, Clock, Hash } from "lucide-react"

export interface DiscussionTopic { id: string; code: string; name: string; role: string; timeMinutes: number; presentationText: string }
interface DiscussionTopicsTableProps { t: Record<string, string>; topics: DiscussionTopic[]; onTopicsChange: (t: DiscussionTopic[]) => void }

function AutoGrowTextarea({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => { onChange(e.target.value); const el = e.target; el.style.height = "auto"; el.style.height = `${el.scrollHeight}px` }, [onChange])
  return <textarea ref={ref} value={value} onChange={handleChange} placeholder={placeholder} rows={2} className="m-textarea w-full min-h-[60px] resize-none overflow-hidden" />
}

export function DiscussionTopicsTable({ t, topics, onTopicsChange }: DiscussionTopicsTableProps) {
  const addTopic = () => {
    const n = topics.length + 1
    onTopicsChange([...topics, { id: crypto.randomUUID(), code: `T-${String(n).padStart(3, "0")}`, name: "", role: "discussion", timeMinutes: 10, presentationText: "" }])
  }
  const updateTopic = (id: string, field: keyof DiscussionTopic, value: string | number) => { onTopicsChange(topics.map((topic) => topic.id === id ? { ...topic, [field]: value } : topic)) }
  const removeTopic = (id: string) => { onTopicsChange(topics.filter((topic) => topic.id !== id).map((topic, i) => ({ ...topic, code: `T-${String(i + 1).padStart(3, "0")}` }))) }

  const roleOptions = [{ value: "opening", labelKey: "roleOpening" }, { value: "discussion", labelKey: "roleDiscussion" }, { value: "exercise", labelKey: "roleExercise" }, { value: "closing", labelKey: "roleClosing" }]
  const roleColors: Record<string, string> = { opening: "bg-emerald-50 text-emerald-700 border-emerald-200", discussion: "bg-sky-50 text-sky-700 border-sky-200", exercise: "bg-amber-50 text-amber-700 border-amber-200", closing: "bg-violet-50 text-violet-700 border-violet-200" }
  const totalTime = topics.reduce((s, topic) => s + topic.timeMinutes, 0)

  return (
    <section className="m-card rounded-3xl p-6">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-[#3B82F6]/10">
            <TableIcon className="h-4.5 w-4.5 text-[#3B82F6]" />
          </div>
          <h2 className="text-xl font-extrabold text-foreground">{t.discussionTopicsTable}</h2>
          <Badge className="bg-gradient-to-r from-[#4CB8C4]/10 to-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20 text-xs font-bold px-2.5 py-1 rounded-full">{t.dtTableTag}</Badge>
        </div>
        <Button type="button" onClick={addTopic} className="h-9 text-sm rounded-xl m-btn-cta px-4 font-bold">
          <Plus className="h-4 w-4 ltr:mr-1 rtl:ml-1" />{t.dtAddTopic}
        </Button>
      </div>
      <p className="text-sm text-muted-foreground mb-3">{t.discussionTopicsTableDesc}</p>

      <div className="flex flex-col gap-3">
        {topics.length > 0 ? topics.map((topic, index) => (
          <div key={topic.id} className="m-subcard rounded-xl bg-gradient-to-br from-[#3B82F6]/[0.05] to-transparent p-4 hover:border-[#3B82F6]/25 transition-all group">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-[#3B82F6]/8 border border-[#3B82F6]/15">
                  <Hash className="h-3.5 w-3.5 text-[#3B82F6]" />
                  <span className="text-xs font-mono font-bold text-[#3B82F6]">{topic.code}</span>
                </div>
                <Badge variant="outline" className={`text-xs px-2.5 py-1 rounded-full font-bold border ${roleColors[topic.role] || roleColors.discussion}`}>
                  {t[roleOptions.find((r) => r.value === topic.role)?.labelKey || "roleDiscussion"]}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-xs text-muted-foreground font-bold">
                  <Clock className="h-3.5 w-3.5" /><span>{topic.timeMinutes} {t.dtMinutes}</span>
                </div>
                <Button type="button" size="sm" variant="ghost" onClick={() => removeTopic(topic.id)} className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all" aria-label={t.removeTopic}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
              <div className="flex flex-col gap-1">
                <Label className="text-base font-bold text-muted-foreground">{t.dtColName}</Label>
                <Input value={topic.name} onChange={(e) => updateTopic(topic.id, "name", e.target.value)} placeholder={t.dtNamePlaceholder} className="m-input" />
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-base font-bold text-muted-foreground">{t.dtColRole}</Label>
                <Select value={topic.role} onValueChange={(v) => updateTopic(topic.id, "role", v)}>
                  <SelectTrigger className="h-[2.75rem] text-sm rounded-[0.875rem] border border-white/50 text-foreground shadow-sm focus:border-[#4CB8C4] focus:ring-2 focus:ring-[#4CB8C4]/15" style={{ background: "rgba(255,255,255,0.5)", backdropFilter: "blur(8px)" }}><SelectValue /></SelectTrigger>
                    <SelectContent className="rounded-xl border border-white/60 shadow-xl" style={{ background: "rgba(255,255,255,0.9)", backdropFilter: "blur(20px)" }}>
                    {roleOptions.map((opt) => (<SelectItem key={opt.value} value={opt.value} className="text-sm py-2">{t[opt.labelKey]}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-base font-bold text-muted-foreground">{t.dtColTime}</Label>
                <Input type="number" min={1} max={120} value={topic.timeMinutes} onChange={(e) => updateTopic(topic.id, "timeMinutes", Number.parseInt(e.target.value) || 0)} className="m-input" />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <Label className="text-base font-bold text-muted-foreground">{t.dtColPresentation}</Label>
              <AutoGrowTextarea value={topic.presentationText} onChange={(v) => updateTopic(topic.id, "presentationText", v)} placeholder={t.dtPresentationPlaceholder} />
            </div>
          </div>
        )) : (
          <div className="text-center py-10 text-muted-foreground rounded-xl border border-dashed border-[hsl(150,10%,88%)]">
            <TableIcon className="h-8 w-8 mx-auto mb-2 opacity-15" />
            <p className="text-sm font-semibold">{t.dtEmptyState}</p>
          </div>
        )}
      </div>

      {topics.length > 0 && (
        <div className="flex items-center justify-between mt-4 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#4CB8C4]/5 to-[#3B82F6]/5 border border-[#4CB8C4]/10">
          <span className="text-sm text-muted-foreground font-bold">{t.dtTotalTopics}: <span className="text-[#4CB8C4] font-extrabold">{topics.length}</span></span>
          <span className="text-sm text-muted-foreground font-bold">{t.dtTotalTime}: <span className="text-[#4CB8C4] font-extrabold">{totalTime} {t.dtMinutes}</span></span>
        </div>
      )}
    </section>
  )
}
