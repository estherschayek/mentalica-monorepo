"use client"
import React, { useRef, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Plus, Trash2, MessageSquare } from "lucide-react"

export interface Topic { id: string; title: string; explanation: string }
interface MeetingTopicsProps { t: Record<string, string>; topics: Topic[]; onTopicsChange: (t: Topic[]) => void }

function AutoExpandTextarea({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => { onChange(e.target.value); const el = e.target; el.style.height = "auto"; el.style.height = `${el.scrollHeight}px` }, [onChange])
  return <textarea ref={ref} value={value} onChange={handleChange} placeholder={placeholder} rows={2} className="m-textarea w-full min-h-[60px] resize-none overflow-hidden" />
}

export function MeetingTopics({ t, topics, onTopicsChange }: MeetingTopicsProps) {
  const addTopic = () => { if (topics.length >= 5) return; onTopicsChange([...topics, { id: crypto.randomUUID(), title: "", explanation: "" }]) }
  const updateTopic = (id: string, field: keyof Topic, value: string) => { onTopicsChange(topics.map((topic) => topic.id === id ? { ...topic, [field]: value } : topic)) }
  const removeTopic = (id: string) => { onTopicsChange(topics.filter((topic) => topic.id !== id)) }

  return (
    <section className="m-card rounded-3xl p-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-gradient-to-br from-[#4CB8C4]/15 to-[#3B82F6]/15">
            <MessageSquare className="h-4.5 w-4.5 text-[#4CB8C4]" />
          </div>
          <h2 className="text-xl font-extrabold text-foreground">{t.meetingTopics}</h2>
        </div>
        {topics.length < 5 && (
          <Button type="button" variant="outline" onClick={addTopic} className="h-9 text-sm rounded-xl bg-transparent border border-[hsl(150,10%,88%)] text-foreground px-4 font-bold hover:bg-[hsl(150,30%,95%)] hover:text-[#4CB8C4] hover:border-[#4CB8C4]/30 transition-all">
            <Plus className="h-4 w-4 ltr:mr-1 rtl:ml-1" />{t.addTopic}
          </Button>
        )}
      </div>
      <div className="flex flex-col gap-3">
        {topics.map((topic, index) => (
          <div key={topic.id} className="m-subcard rounded-xl bg-gradient-to-br from-[#4CB8C4]/[0.04] to-transparent p-4 hover:border-[#4CB8C4]/30 transition-all">
            <div className="flex items-center justify-between mb-2">
              <Label className="text-lg font-bold text-foreground">{t.topicLabel} {index + 1} / 5</Label>
              <Button type="button" size="sm" variant="ghost" onClick={() => removeTopic(topic.id)} className="h-7 text-xs text-muted-foreground hover:text-destructive px-2 rounded-lg">
                <Trash2 className="h-3.5 w-3.5 ltr:mr-1 rtl:ml-1" />{t.removeTopic}
              </Button>
            </div>
            <Input value={topic.title} onChange={(e) => updateTopic(topic.id, "title", e.target.value)} placeholder={`${t.topicLabel} ${index + 1}`} className="m-input mb-2" />
            <AutoExpandTextarea value={topic.explanation} onChange={(v) => updateTopic(topic.id, "explanation", v)} placeholder={t.explanationPlaceholder} />
          </div>
        ))}
        {topics.length === 0 && (
          <div className="text-center py-8 text-muted-foreground rounded-xl border border-dashed border-[hsl(150,10%,88%)]">
            <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-15" />
            <p className="text-sm">{"No topics added yet."}</p>
          </div>
        )}
      </div>
    </section>
  )
}
