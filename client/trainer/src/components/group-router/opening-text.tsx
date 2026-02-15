"use client"
import { Label } from "@/components/ui/label"
import { MessageCircle } from "lucide-react"

interface OpeningTextProps { t: Record<string, string>; value: string; onChange: (v: string) => void }

export function OpeningText({ t, value, onChange }: OpeningTextProps) {
  return (
    <section className="m-card rounded-3xl p-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-[#3B82F6]/10">
          <MessageCircle className="h-4.5 w-4.5 text-[#3B82F6]" />
        </div>
        <h2 className="text-xl font-extrabold text-foreground">{t.openingText}</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-3">{t.openingTextDesc}</p>
      <Label htmlFor="opening-text" className="sr-only">{t.openingText}</Label>
      <textarea id="opening-text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={t.openingTextPlaceholder} rows={3} className="m-textarea w-full min-h-[80px]" />
    </section>
  )
}
