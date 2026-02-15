"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Plus, Trash2, GripVertical, ListOrdered } from "lucide-react"

interface TreatmentStep {
  id: string
  order: number
  description: string
  descriptionHe: string
}

interface TreatmentStepsProps {
  isRTL: boolean
  language: string
  distressType: string
  steps: TreatmentStep[]
  onStepsChange: (steps: TreatmentStep[]) => void
}

const translations: Record<string, { title: string; placeholder: string; description: string; actions: string; empty: string }> = {
  he: { title: "שלבי טיפול", placeholder: "תאר שלב טיפול חדש...", description: "תיאור", actions: "פעולות", empty: "אין שלבי טיפול עדיין. הוסף שלב חדש למעלה." },
  en: { title: "Treatment Steps", placeholder: "Describe a new treatment step...", description: "Description", actions: "Actions", empty: "No treatment steps yet. Add a new step above." },
  ar: { title: "خطوات العلاج", placeholder: "صف خطوة علاج جديدة...", description: "الوصف", actions: "الإجراءات", empty: "لا توجد خطوات علاج بعد. أضف خطوة جديدة أعلاه." },
  de: { title: "Behandlungsschritte", placeholder: "Beschreiben Sie einen neuen Behandlungsschritt...", description: "Beschreibung", actions: "Aktionen", empty: "Noch keine Behandlungsschritte. Fügen Sie oben einen neuen Schritt hinzu." },
  fr: { title: "Étapes de traitement", placeholder: "Décrivez une nouvelle étape de traitement...", description: "Description", actions: "Actions", empty: "Pas encore d'étapes de traitement. Ajoutez une nouvelle étape ci-dessus." },
  it: { title: "Fasi del trattamento", placeholder: "Descrivi una nuova fase di trattamento...", description: "Descrizione", actions: "Azioni", empty: "Nessuna fase di trattamento ancora. Aggiungi una nuova fase sopra." },
}

const distressLabels: Record<string, Record<string, string>> = {
  anxiety: { en: "Anxiety", he: "חרדה", ar: "قلق", de: "Angst", fr: "Anxiété", it: "Ansia" },
  sadness: { en: "Sadness", he: "עצב", ar: "حزن", de: "Traurigkeit", fr: "Tristesse", it: "Tristezza" },
  anger: { en: "Anger", he: "כעס", ar: "غضب", de: "Wut", fr: "Colère", it: "Rabbia" },
}

export function TreatmentSteps({
  isRTL,
  language,
  distressType,
  steps,
  onStepsChange,
}: TreatmentStepsProps) {
  const [newStep, setNewStep] = useState("")
  const t = translations[language] || translations.en

  const addStep = () => {
    if (!newStep.trim()) return
    const newTreatmentStep: TreatmentStep = {
      id: crypto.randomUUID(),
      order: steps.length + 1,
      description: newStep,
      descriptionHe: newStep,
    }
    onStepsChange([...steps, newTreatmentStep])
    setNewStep("")
  }

  const removeStep = (id: string) => {
    const updatedSteps = steps
      .filter((step) => step.id !== id)
      .map((step, index) => ({ ...step, order: index + 1 }))
    onStepsChange(updatedSteps)
  }

  const getDistressLabel = () => {
    const labels = distressLabels[distressType] || { en: "Distress", he: "מצוקה" }
    return labels[language] || labels.en
  }

  return (
    <Card className="border-0 bg-white shadow-md rounded-2xl overflow-hidden">
      <CardHeader className="py-3 px-4 bg-gradient-to-r from-[#F0E6FA] to-white border-b border-gray-50">
        <CardTitle className="text-xl font-bold flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#9B8ADE] to-[#B8A5E8] flex items-center justify-center shadow-lg">
            <ListOrdered className="w-6 h-6 text-white" />
          </div>
          <span className="text-[#9B8ADE]">
            {t.title} - {getDistressLabel()}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-4">
        <div className="flex gap-2">
          <Input
            placeholder={t.placeholder}
            value={newStep}
            onChange={(e) => setNewStep(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addStep()}
            className="flex-1 bg-white border-gray-200 rounded-xl h-14 text-lg font-medium focus-visible:ring-[#9B8ADE]/30 shadow-sm"
          />
          <Button 
            onClick={addStep} 
            size="icon" 
            className="shrink-0 h-14 w-14 rounded-xl bg-gradient-to-r from-[#2DA3A8] to-[#5BB8B8] hover:from-[#2DA3A8]/90 hover:to-[#5BB8B8]/90 shadow-lg"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>

        {steps.length > 0 ? (
          <div className="border-0 rounded-xl overflow-hidden shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 hover:bg-gray-50 border-b border-gray-100">
                  <TableHead className="w-14 text-center font-bold text-gray-700 text-lg py-3">#</TableHead>
                  <TableHead className="font-bold text-gray-700 text-lg py-3">{t.description}</TableHead>
                  <TableHead className="w-20 text-center font-bold text-gray-700 text-lg py-3">{t.actions}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {steps.map((step) => (
                  <TableRow 
                    key={step.id} 
                    className="group hover:bg-[#E8F5F3]/50 border-b border-gray-50 last:border-0"
                  >
                    <TableCell className="text-center py-3">
                      <div className="flex items-center justify-center gap-1">
                        <GripVertical className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab" />
                        <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#E8F5F3] to-[#D0EBE8] flex items-center justify-center text-lg font-bold text-[#2DA3A8]">
                          {step.order}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold text-gray-700 text-lg py-3">
                      {isRTL ? step.descriptionHe : step.description}
                    </TableCell>
                    <TableCell className="text-center py-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-10 w-10 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50"
                        onClick={() => removeStep(step.id)}
                      >
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 border border-dashed border-gray-200 rounded-xl bg-gray-50/30">
            <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-gradient-to-br from-[#E8F5F3] to-[#D0EBE8] flex items-center justify-center">
              <ListOrdered className="w-8 h-8 text-[#2DA3A8]/60" />
            </div>
            <p className="text-lg font-medium">{t.empty}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
