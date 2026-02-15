"use client"
import { Label } from "@/components/ui/label"
import { Bot, Settings } from "lucide-react"

interface AIAgentsProps { t: Record<string, string>; managementPrompt: string; professionalPrompt: string; onManagementPromptChange: (v: string) => void; onProfessionalPromptChange: (v: string) => void }

export function AIAgents({ t, managementPrompt, professionalPrompt, onManagementPromptChange, onProfessionalPromptChange }: AIAgentsProps) {
  return (
    <section className="m-card rounded-3xl p-6">
      <h2 className="text-xl font-extrabold text-foreground mb-3">{t.aiAgents}</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="m-subcard rounded-xl bg-gradient-to-br from-[#4CB8C4]/8 to-transparent p-4">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-[#4CB8C4]/10">
              <Settings className="h-4 w-4 text-[#4CB8C4]" />
            </div>
            <Label className="text-lg font-bold text-foreground">{t.managementAgent}</Label>
          </div>
          <p className="text-sm text-muted-foreground mb-3">{t.managementAgentDesc}</p>
          <textarea value={managementPrompt} onChange={(e) => onManagementPromptChange(e.target.value)} placeholder={t.promptPlaceholder} rows={3} className="m-textarea w-full min-h-[80px]" />
        </div>
        <div className="m-subcard rounded-xl bg-gradient-to-br from-[#3B82F6]/8 to-transparent p-4">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-[#3B82F6]/10">
              <Bot className="h-4 w-4 text-[#3B82F6]" />
            </div>
            <Label className="text-lg font-bold text-foreground">{t.professionalAgent}</Label>
          </div>
          <p className="text-sm text-muted-foreground mb-3">{t.professionalAgentDesc}</p>
          <textarea value={professionalPrompt} onChange={(e) => onProfessionalPromptChange(e.target.value)} placeholder={t.promptPlaceholder} rows={3} className="m-textarea w-full min-h-[80px]" />
        </div>
      </div>
    </section>
  )
}
