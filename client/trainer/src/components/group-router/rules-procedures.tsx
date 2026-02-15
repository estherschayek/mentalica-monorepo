"use client"
import { Label } from "@/components/ui/label"
import { BookOpen, MessageSquareText, ThumbsUp, Users } from "lucide-react"

interface RulesProceduresProps { t: Record<string, string>; expressionRules: string; responseRules: string; behaviorRules: string; onExpressionRulesChange: (v: string) => void; onResponseRulesChange: (v: string) => void; onBehaviorRulesChange: (v: string) => void }

export function RulesProcedures({ t, expressionRules, responseRules, behaviorRules, onExpressionRulesChange, onResponseRulesChange, onBehaviorRulesChange }: RulesProceduresProps) {
  const rules = [
    { id: "expression", icon: MessageSquareText, title: t.rulesExpression, desc: t.rulesExpressionDesc, placeholder: t.rulesExpressionPlaceholder, value: expressionRules, onChange: onExpressionRulesChange, grad: "from-[#4CB8C4]/5 to-transparent", iconBg: "bg-[#4CB8C4]/10", iconColor: "text-[#4CB8C4]" },
    { id: "response", icon: ThumbsUp, title: t.rulesResponse, desc: t.rulesResponseDesc, placeholder: t.rulesResponsePlaceholder, value: responseRules, onChange: onResponseRulesChange, grad: "from-[#3B82F6]/5 to-transparent", iconBg: "bg-[#3B82F6]/10", iconColor: "text-[#3B82F6]" },
    { id: "behavior", icon: Users, title: t.rulesBehavior, desc: t.rulesBehaviorDesc, placeholder: t.rulesBehaviorPlaceholder, value: behaviorRules, onChange: onBehaviorRulesChange, grad: "from-[#4CB8C4]/5 to-[#3B82F6]/5", iconBg: "bg-gradient-to-br from-[#4CB8C4]/10 to-[#3B82F6]/10", iconColor: "text-[#4CB8C4]" },
  ]

  return (
    <section className="m-card rounded-3xl p-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-gradient-to-br from-[#4CB8C4]/15 to-[#3B82F6]/15">
          <BookOpen className="h-4.5 w-4.5 text-[#3B82F6]" />
        </div>
        <h2 className="text-xl font-extrabold text-foreground">{t.rulesProcedures}</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-3">{t.rulesProceduresDesc}</p>

      <div className="flex flex-col gap-3">
        {rules.map((rule) => {
          const Icon = rule.icon
          return (
            <div key={rule.id} className={`m-subcard rounded-xl bg-gradient-to-br ${rule.grad} p-4`}>
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className={`flex items-center justify-center h-8 w-8 rounded-lg ${rule.iconBg}`}>
                  <Icon className={`h-4 w-4 ${rule.iconColor}`} />
                </div>
                <Label className="text-lg font-bold text-foreground">{rule.title}</Label>
              </div>
              <p className="text-sm text-muted-foreground mb-2">{rule.desc}</p>
              <textarea value={rule.value} onChange={(e) => rule.onChange(e.target.value)} placeholder={rule.placeholder} rows={3} className="m-textarea w-full min-h-[70px]" />
            </div>
          )
        })}
      </div>
    </section>
  )
}
